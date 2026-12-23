import GithubSlugger from 'github-slugger';
import { visit } from 'unist-util-visit';
import { headingRank } from 'hast-util-heading-rank';
import { toString } from 'mdast-util-to-string';
import { DocsEntryMetadata, FileHeading } from '../metadata';
import { Root } from 'hast';
import type { VFile } from 'vfile';

interface Options {
  stripTitle?: boolean;
  idPrefix?: string;
}

export function rehypeMarkdownHeadings(options?: Options): (tree: Root, file: VFile) => undefined {
  const slugs = new GithubSlugger();

  return (tree, file) => {
    slugs.reset();

    const metadata: DocsEntryMetadata = {};

    const headingList: FileHeading[] = [];
    let foundTitle = false;
    visit(tree, 'element', (node, index, parent) => {
      const depth = headingRank(node);

      if (depth === 1 && node.children?.length === 1) {
        const child = node.children[0];
        if (child?.type === 'text') {
          // First H1 gets used as title
          if (!foundTitle) {
            metadata.title = child.value;
            if (options?.stripTitle) {
              parent?.children.splice(index!, 1);
            }
            foundTitle = true;
          }
          // Remaining H1 headings will be changed to H2
          else {
            node.tagName = 'h2';
          }
          return;
        }
      }

      if (depth) {
        const explicitId = typeof node.properties.id === 'string' ? node.properties.id : undefined;
        if (explicitId) {
          slugs.slug(explicitId);
        }
        const id = (options?.idPrefix ?? '') + (explicitId ?? slugs.slug(toString(node)));
        node.properties.id = id;
        const heading: FileHeading = {
          depth,
          id,
          value: toString(node, { includeImageAlt: false })
        };

        headingList.push(heading);
      }
    });

    metadata.headings = headingList;
    file.data.metadata = metadata;
  };
}
