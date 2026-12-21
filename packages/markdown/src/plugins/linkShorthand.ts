import { markdownLineEndingOrSpace } from 'micromark-util-character';
import { decodeString } from 'micromark-util-decode-string';
import { normalizeIdentifier } from 'micromark-util-normalize-identifier';
import type { Code, Effects, Event, Extension, State, Token, TokenizeContext } from 'micromark-util-types';
import type { CompileContext, Extension as FromMarkdownExtension } from 'mdast-util-from-markdown';
import type { Link } from 'mdast';
import type { Processor } from 'unified';

const dollarSign = 36;
const leftParen = 40;
const plusSign = 43;
const lessThan = 60;
const greaterThan = 62;
const atSign = 64;
const leftBracket = 91;
const backslash = 92;
const rightBracket = 93;
const graveAccent = 96;

const PREFIXES: Code[] = [dollarSign, plusSign, atSign];
const DISALLOWED: Code[] = [lessThan, greaterThan, leftBracket, backslash, graveAccent];

export default function remarkLinkShorthand(this: Processor): undefined {
  const data = this.data();

  (data.micromarkExtensions ??= []).push(linkShorthandSyntax());
  (data.fromMarkdownExtensions ??= []).push(linkShorthandFromMarkdown());
}

function linkShorthandSyntax(): Extension {
  return {
    text: {
      [leftBracket]: {
        name: 'linkShorthand',
        tokenize: tokenizeLinkShorthand,
        resolveTo: deactivateOuterLinks
      }
    }
  };
}

function deactivateOuterLinks(events: Event[]): Event[] {
  for (const [kind, token] of events) {
    if (kind === 'enter' && token.type === 'labelLink') {
      token._inactive = true;
    }
  }
  return events;
}

function tokenizeLinkShorthand(this: TokenizeContext, effects: Effects, ok: State, nok: State): State {
  const { parser, sliceSerialize } = this;

  return start;

  function start(code: Code): State | undefined {
    effects.enter('linkShorthand');
    effects.enter('linkShorthandMarker');
    effects.consume(code);
    effects.exit('linkShorthandMarker');
    return prefix;
  }

  function prefix(code: Code): State | undefined {
    if (!PREFIXES.includes(code)) {
      return nok(code);
    }
    effects.enter('linkShorthandTarget');
    effects.consume(code);
    return targetStart;
  }

  function targetStart(code: Code): State | undefined {
    return code === rightBracket ? nok(code) : target(code);
  }

  function target(code: Code): State | undefined {
    if (code === null || markdownLineEndingOrSpace(code) || DISALLOWED.includes(code)) {
      return nok(code);
    }

    if (code === rightBracket) {
      const token = effects.exit('linkShorthandTarget');
      if (parser.defined.includes(normalizeIdentifier(sliceSerialize(token)))) {
        return nok(code);
      }
      effects.enter('linkShorthandMarker');
      effects.consume(code);
      effects.exit('linkShorthandMarker');
      effects.exit('linkShorthand');
      return after;
    }

    effects.consume(code);
    return target;
  }

  function after(code: Code): State | undefined {
    return code === leftParen ? nok(code) : ok(code);
  }
}

function linkShorthandFromMarkdown(): FromMarkdownExtension {
  return {
    enter: {
      linkShorthand: enterLinkShorthand
    },
    exit: {
      linkShorthandTarget: exitLinkShorthandTarget,
      linkShorthand: exitLinkShorthand
    }
  };
}

function enterLinkShorthand(this: CompileContext, token: Token): undefined {
  this.enter({ type: 'link', title: null, url: '', children: [] }, token);
}

function exitLinkShorthandTarget(this: CompileContext, token: Token): undefined {
  const node = this.stack[this.stack.length - 1] as Link;
  node.url = decodeString(this.sliceSerialize(token));
}

function exitLinkShorthand(this: CompileContext, token: Token): undefined {
  this.exit(token);
}

declare module 'micromark-util-types' {
  interface TokenTypeMap {
    linkShorthand: 'linkShorthand';
    linkShorthandMarker: 'linkShorthandMarker';
    linkShorthandTarget: 'linkShorthandTarget';
  }
}
