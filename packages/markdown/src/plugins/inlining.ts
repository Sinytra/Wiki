import type { Node as UnistNode } from 'unist';
import { visit } from 'unist-util-visit';

// Fixes https://github.com/mdx-js/mdx/issues/821
// Adapted from https://github.com/iAdramelk/remark-mdx-disable-explicit-jsx
export function remarkMdxDisableExplicitJsx(keys: string[]) {
  const test = (node: UnistNode) => {
    const name = (node as UnistNode & { name?: unknown }).name;
    return typeof name === 'string' && keys.includes(name);
  };
  return (tree: UnistNode) => {
    visit(tree, test, function (node) {
      const data = node.data as Record<string, unknown> | undefined;
      if (data) {
        delete data._mdxExplicitJsx;
        delete data._xdmExplicitJsx;
      }
    });
  };
}
