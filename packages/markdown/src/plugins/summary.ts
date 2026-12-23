import type { Element, ElementContent, Root, RootContent } from 'hast';
import { headingRank } from 'hast-util-heading-rank';

const LINE_LENGTH = 120;
const MAX_LINES = 6;
const MIN_LENGTH = 80;

const SKIPPED = ['img', 'video', 'audio', 'table', 'pre', 'details', 'hr', 'input', 'figure', 'nav', 'footer', 'area'];
const FORMATTING = ['strong', 'b', 'em', 'i', 'code', 'a', 'del', 's', 'u', 'sub', 'sup', 'kbd'];
const TRANSPARENT = ['span', 'font', 'small', 'big', 'abbr', 'mark', 'ins', 'cite', 'bdi', 'bdo', 'tt', 'strike'];

type Parent = Root | Element;

export function rehypeSummary() {
  return (tree: Root): Root => {
    const blocks: Element[] = [];
    let run: ElementContent[] = [];
    let lines = 0;
    let length = 0;
    let done = false;

    function flush(item: boolean) {
      const content = run;
      run = [];
      // Skip rows of links and separators
      if (done || !/\p{L}/u.test(getText(content, false))) {
        return;
      }

      const available = (MAX_LINES - lines) * LINE_LENGTH;
      const size = getText(content, true).trim().length;
      const children = size > available ? truncate(content, available) : content;
      lines += Math.ceil(size / LINE_LENGTH);
      length += size;
      done = lines >= MAX_LINES;

      const previous = blocks.at(-1);
      if (!item) {
        blocks.push(element('p', children));
      } else if (previous?.tagName === 'ul') {
        previous.children.push(element('li', children));
      } else {
        blocks.push(element('ul', [element('li', children)]));
      }
    }

    function visit(node: Parent, item: boolean) {
      for (const child of node.children) {
        if (done) {
          return;
        }
        if (child.type === 'element' && isBlock(child)) {
          flush(item);
          if (headingRank(child)) {
            done ||= length >= MIN_LENGTH;
          } else if (!SKIPPED.includes(child.tagName)) {
            const childItem = item || child.tagName === 'li';
            visit(child, childItem);
            flush(childItem);
          }
        } else {
          run.push(...toInline(child));
        }
      }
    }

    visit(tree, false);
    flush(false);

    return { type: 'root', children: blocks };
  };
}

function isBlock({ tagName }: Element): boolean {
  return tagName !== 'br' && tagName !== 'img' && !FORMATTING.includes(tagName) && !TRANSPARENT.includes(tagName);
}

function toInline(node: RootContent): ElementContent[] {
  if (node.type === 'text') {
    return [{ type: 'text', value: node.value.replace(/\s+/g, ' ') }];
  }
  if (node.type !== 'element' || SKIPPED.includes(node.tagName) || headingRank(node)) {
    return [];
  }
  if (node.tagName === 'br') {
    return [{ type: 'text', value: ' ' }];
  }

  const children = node.children.flatMap(toInline);
  if (!FORMATTING.includes(node.tagName) || !getText(children, true).trim()) {
    return children;
  }
  if (node.tagName !== 'a') {
    return [element(node.tagName, children)];
  }
  const href = String(node.properties.href ?? '');
  return /^https?:\/\//.test(href)
    ? [{ ...element('a', children), properties: { href, target: '_blank', rel: ['noreferrer'] } }]
    : children;
}

function element(tagName: string, children: ElementContent[]): Element {
  return { type: 'element', tagName, properties: {}, children };
}

function getText(nodes: ElementContent[], links: boolean): string {
  return nodes
    .map((node) => {
      if (node.type === 'text') {
        return node.value;
      }
      return node.type === 'element' && (links || node.tagName !== 'a') ? getText(node.children, links) : '';
    })
    .join('');
}

function truncate(nodes: ElementContent[], maxLength: number): ElementContent[] {
  const result: ElementContent[] = [];
  let remaining = maxLength;
  for (const node of nodes) {
    const size = getText([node], true).length;
    if (size < remaining) {
      result.push(node);
      remaining -= size;
    } else if (node.type === 'element') {
      result.push({ ...node, children: truncate(node.children, remaining) });
      break;
    } else if (node.type === 'text') {
      const cut = node.value.slice(0, remaining).replace(/\s+\S*$/, '');
      result.push({ type: 'text', value: cut.replace(/[\s,;:.]+$/, '') + '…' });
      break;
    }
  }
  return result;
}
