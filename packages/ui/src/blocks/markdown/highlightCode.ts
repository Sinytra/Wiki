import { highlight, HighlightedCode, RawCode } from 'codehike/code';

export function highlightCode(code: RawCode): Promise<HighlightedCode> {
  return highlight({ ...code, lang: code.lang || 'txt' }, 'github-from-css');
}
