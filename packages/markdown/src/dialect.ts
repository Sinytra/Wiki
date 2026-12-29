import type { PluggableList } from 'unified';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkAlert from './plugins/alert';
import remarkElementAttributes from './plugins/elementAttributes';
import remarkFigures from './plugins/figures';
import remarkHeadingAttributes from './plugins/headingAttributes';
import remarkHint from './plugins/hint';
import remarkLinkShorthand from './plugins/linkShorthand';

export const dialectSyntax: PluggableList = [remarkAlert, remarkGfm, remarkMath, remarkHint, remarkLinkShorthand];

export const dialectAttributes: PluggableList = [remarkHeadingAttributes, remarkElementAttributes, remarkFigures];
