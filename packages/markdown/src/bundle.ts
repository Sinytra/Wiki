import type { Nodes } from 'hast';
import { headingRank } from 'hast-util-heading-rank';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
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

const reader = parser()
  .use(remarkRehype, { passThrough: [...MDX_NODES] })
  .use(rehypeMarkdownHeadings, { stripTitle: true })
  .use(rehypeCollectLinks)
  .freeze();

export function parsePage(source: string): string {
  return toJson(() => ({ tree: parser.runSync(parser.parse(source)) }));
}

export function readPage(source: string): string {
  return toJson(() => {
    const file = new VFile(source);
    const tree = reader.runSync(reader.parse(file), file);
    const { title, headings, links } = file.data.metadata!;
    const text = getText(tree).replace(/\s+/g, ' ').trim();
    return { page: { title, headings, links, text } };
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
    return JSON.stringify(run(), skipEstree);
  } catch (error) {
    if (error instanceof VFileMessage) {
      return JSON.stringify({ error: { message: error.reason, line: error.line, column: error.column } });
    }
    throw error;
  }
}

function skipEstree(key: string, value: unknown): unknown {
  return key === 'estree' ? undefined : value;
}
