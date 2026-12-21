import { VFileMessage } from 'vfile-message';

export class MarkdownError extends Error {
  constructor(
    message = '',
    public details: string
  ) {
    super(message);
    this.name = 'MarkdownError';
  }
}

export function formatMarkdownError(error: unknown): string {
  if (error instanceof VFileMessage) {
    return error.name + ': ' + error.message;
  }

  return error instanceof Error ? error.toString() : String(error);
}
