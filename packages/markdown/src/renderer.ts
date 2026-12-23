import { Pluggable, unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import rehypeSanitize from 'rehype-sanitize';
import rehypeRaw from 'rehype-raw';
import { markdownRehypeSchema } from './contentFilter';
import { ReactElement } from 'react';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkMdx from 'remark-mdx';
import { recmaCodeHike, remarkCodeHike } from 'codehike/mdx';
import { VFile } from 'vfile';
import { matter } from 'vfile-matter';
import { compile, run } from '@mdx-js/mdx';
import * as runtime from 'react/jsx-runtime';
import { formatMarkdownError, MarkdownError } from './exception';
import { DocsEntryMetadata, RawFrontmatter } from './metadata';
import { rehypeSanitizeTree, TreeSanitizerOptions } from './plugins/sanitize/treeSanitizer';
import { rehypeSafeMarkdownAttributes } from './plugins/sanitize/esSanitizer';
import { rehypeSanitizeStyles } from './plugins/sanitize/styleSanitizer';
import { rehypeMarkdownHeadings } from './plugins/headings';
import { remarkMdxDisableExplicitJsx } from './plugins/inlining';
import { rehypeCollectLinks } from './plugins/collect';
import remarkHint from './plugins/hint';
import remarkLinkShorthand from './plugins/linkShorthand';
import remarkHeadingAttributes from './plugins/headingAttributes';
import remarkElementAttributes from './plugins/elementAttributes';
import remarkFigures from './plugins/figures';
import remarkAlert from './plugins/alert';
import { rehypeSummary } from './plugins/summary';
import { cleanFrontmatter } from './util';
import { katexOptions } from './plugins/math';
import { describeMarkdown, remarkDescribeMarkdown } from './describe';
import lucide from './lucide';

export interface DocumentationMarkdown {
  content: ReactElement;
  metadata: DocsEntryMetadata;
  description?: string;
}

export interface StringDocumentationMarkdown {
  content: string;
  metadata: DocsEntryMetadata;
}

export interface DocumentationMarkdownOptions {
  sectionId?: string;
}

export type ComponentPatcher = (components: Record<string, unknown>) => Record<string, unknown>;

async function renderCommonMarkdown(content: string): Promise<StringDocumentationMarkdown> {
  const file = await unified()
    .use(remarkParse)
    .use(remarkMath)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeSanitize, markdownRehypeSchema)
    .use(rehypeSanitizeStyles)
    .use(rehypeMarkdownHeadings)
    .use(rehypeKatex, katexOptions)
    .use(rehypeStringify)
    .process(content);

  return {
    content: String(file),
    metadata: file.data.metadata ?? {}
  };
}

async function renderMarkdownSummary(content: string): Promise<string> {
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeSanitize, markdownRehypeSchema)
    .use(rehypeSummary)
    .use(rehypeStringify)
    .process(content);

  return String(file);
}

async function renderDocumentationMarkdown(
  source: string,
  includeComponents: Record<string, unknown>,
  inline: boolean,
  patcher?: ComponentPatcher,
  { sectionId }: DocumentationMarkdownOptions = {}
): Promise<DocumentationMarkdown> {
  const icons = await lucide.collectIcons(source);
  let components: Record<string, unknown> = {
    ...icons,
    ...includeComponents
  };
  if (patcher) {
    components = patcher(components);
  }
  const chConfig = {
    components: { code: 'CodeHikeCode' }
  };

  const cleanSource = cleanFrontmatter(source);

  const vfile = new VFile(cleanSource);
  matter(vfile, { strip: true });

  try {
    const knownComponents = Object.keys(components);
    const sanitizeOptions: TreeSanitizerOptions = { components, schema: markdownRehypeSchema };
    const rehypePlugins: Pluggable[] = [
      rehypeSafeMarkdownAttributes,
      [rehypeSanitizeTree, sanitizeOptions],
      rehypeSanitizeStyles,
      [rehypeKatex, katexOptions]
    ];
    if (!inline) {
      rehypePlugins.unshift([
        rehypeMarkdownHeadings,
        { stripTitle: !sectionId, idPrefix: sectionId && `${sectionId}-` }
      ]);
    }

    const compiledMdx = await compile(vfile, {
      outputFormat: 'function-body',

      remarkPlugins: [
        [remarkCodeHike, chConfig],
        remarkAlert,
        remarkGfm,
        remarkMath,
        [remarkMdxDisableExplicitJsx, knownComponents],
        remarkHint,
        remarkLinkShorthand,
        remarkDescribeMarkdown,
        remarkHeadingAttributes,
        remarkElementAttributes,
        remarkFigures
      ],
      rehypePlugins,
      recmaPlugins: [[recmaCodeHike, chConfig]]
    });

    const metadata = compiledMdx.data.metadata ?? {};
    const description = compiledMdx.data.description as string | undefined;

    const { default: MDXContent } = await run(compiledMdx, {
      ...runtime,
      baseUrl: import.meta.url
    });
    const renderContent = MDXContent as (props: { components: Record<string, unknown> }) => ReactElement;

    return {
      content: renderContent({ components }),
      metadata,
      description
    };
  } catch (error) {
    throw new MarkdownError('MDX compilation failed', formatMarkdownError(error));
  }
}

function readFrontmatter(source: string): RawFrontmatter {
  const vfile = new VFile(source);
  matter(vfile, { strip: true });
  return vfile.data.matter ?? {};
}

async function readProcessedFrontmatter(source: string): Promise<DocsEntryMetadata> {
  const vfile = new VFile(cleanFrontmatter(source));
  matter(vfile, { strip: true });

  const frontmatter = vfile.data.matter ?? {};

  const processor = unified()
    .use(remarkParse)
    .use(remarkMdx)
    .use(remarkMath)
    .use(remarkLinkShorthand)
    .use(remarkHeadingAttributes)
    .use(remarkElementAttributes)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeMarkdownHeadings, { stripTitle: true })
    .use(rehypeCollectLinks)
    .use(rehypeStringify);

  try {
    const file = await processor.process(vfile);
    const metadata = file.data.metadata ?? {};

    return {
      ...frontmatter,
      ...metadata
    };
  } catch (e) {
    console.error('Error reading processed frontmatter', e);
  }

  return frontmatter;
}

export default {
  renderCommonMarkdown,
  renderMarkdownSummary,
  renderDocumentationMarkdown,
  readFrontmatter,
  readProcessedFrontmatter,
  describeMarkdown
};
