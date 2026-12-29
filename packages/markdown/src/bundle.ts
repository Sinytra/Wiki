import type { Element, Nodes, Root } from 'hast';
import { headingRank } from 'hast-util-heading-rank';
import type { Root as MdastRoot } from 'mdast';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { visit } from 'unist-util-visit';
import { VFile } from 'vfile';
import { VFileMessage } from 'vfile-message';
import { dialectAttributes, dialectSyntax } from './dialect';
import { rehypeCollectLinks } from './plugins/collect';
import { rehypeMarkdownHeadings } from './plugins/headings';

const MDX_NODES = [
  'mdxFlowExpression',
  'mdxJsxFlowElement',
  'mdxJsxTextElement',
  'mdxTextExpression',
  'mdxjsEsm'
] as const;
const INLINE_TAGS = ['a', 'code', 'del', 'em', 'strong', 'sup'];

const parser = unified().use(remarkParse).use(remarkMdx).use(dialectSyntax).use(dialectAttributes).freeze();

const headingReader = unified()
  .use(remarkRehype, { passThrough: [...MDX_NODES] })
  .use(rehypeMarkdownHeadings)
  .freeze();

const reader = parser()
  .use(remarkRehype, { passThrough: [...MDX_NODES] })
  .use(rehypeMarkdownHeadings, { stripTitle: true })
  .use(rehypeCollectLinks)
  .freeze();

export function parsePage(source: string): string {
  return toJson(() => {
    const tree = parser.runSync(parser.parse(source)) as MdastRoot;
    applyHeadings(tree, headingReader.runSync(tree));
    return { tree };
  });
}

export function readPage(source: string): string {
  return toJson(() => {
    const file = new VFile(source);
    const tree = reader.runSync(reader.parse(file), file);
    const { headings = [], links, ...metadata } = file.data.metadata!;
    const h1 = metadata.title ?? headings.find((heading) => heading.depth === 1)?.value;
    const title = h1?.trim() || undefined;
    const text = getText(tree).replace(/\s+/g, ' ').trim();
    return { page: { title, headings, links, text } };
  });
}

function applyHeadings(tree: MdastRoot, page: Root) {
  const headings = new Map<number | undefined, Element>();
  visit(page, 'element', (node) => {
    if (headingRank(node)) {
      headings.set(node.position?.start.offset, node);
    }
  });

  visit(tree, 'heading', (node, index, parent) => {
    const heading = headings.get(node.position?.start.offset);
    if (!heading) {
      return;
    }
    if (heading.properties.id == null) {
      parent!.children.splice(index!, 1);
      return index;
    }
    node.depth = headingRank(heading) as typeof node.depth;
    node.data = { ...node.data, hProperties: { ...node.data?.hProperties, id: heading.properties.id } };
  });
}

function getText(node: Nodes): string {
  if (node.type === 'text') {
    return node.value;
  }
  if (!('children' in node) || headingRank(node)) {
    return '';
  }

  const text = node.children.map(getText).join('');
  const inline = node.type === 'mdxJsxTextElement' || (node.type === 'element' && INLINE_TAGS.includes(node.tagName));
  return inline ? text : ` ${text} `;
}

function toJson(run: () => unknown): string {
  try {
    return JSON.stringify(run(), skipInternals);
  } catch (error) {
    if (error instanceof VFileMessage) {
      return JSON.stringify({ error: { message: error.reason, line: error.line, column: error.column } });
    }
    throw error;
  }
}

function skipInternals(key: string, value: unknown): unknown {
  return key === 'estree' || key === 'position' ? undefined : value;
}
