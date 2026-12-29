import { unified } from 'unified';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import { VFileMessage } from 'vfile-message';
import { dialectAttributes, dialectSyntax } from './dialect';

const processor = unified().use(remarkParse).use(remarkMdx).use(dialectSyntax).use(dialectAttributes).freeze();

export function parsePage(source: string): string {
  try {
    const tree = processor.runSync(processor.parse(source));
    return JSON.stringify({ tree }, skipEstree);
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
