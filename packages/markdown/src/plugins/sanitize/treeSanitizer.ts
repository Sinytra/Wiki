import { Root } from 'hast';
import { Schema } from 'hast-util-sanitize';

export interface TreeSanitizerOptions {
  components: Record<string, unknown>;
  schema: Schema;
}

interface SanitizableNode {
  type: string;
  name?: string;
  tagName?: string;
  children?: SanitizableNode[];
}

const mdxElemets = ['mdxJsxFlowElement', 'mdxJsxTextElement'];

function sanitizeHastTree(tree: SanitizableNode, options: TreeSanitizerOptions): SanitizableNode | null {
  const { components, schema } = options;

  if (mdxElemets.includes(tree.type)) {
    if (tree.name !== undefined && components[tree.name] !== undefined) {
      return tree;
    }
    if (!tree.name || !schema.tagNames!.includes(tree.name)) {
      return null;
    }
  } else {
    if (tree.tagName && !schema.tagNames!.includes(tree.tagName)) {
      return null;
    }
  }

  const sanitized = tree;
  if (tree.children) {
    sanitized.children = tree.children
      .map((child) => sanitizeHastTree(child, options))
      .filter((child): child is SanitizableNode => child != null);
  }
  return sanitized;
}

export function rehypeSanitizeTree(options: TreeSanitizerOptions) {
  return (tree: Root) => {
    const newTree = { ...tree } as unknown as SanitizableNode;
    return sanitizeHastTree(newTree, options) as unknown as Root;
  };
}
