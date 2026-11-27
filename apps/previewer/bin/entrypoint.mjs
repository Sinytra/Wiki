#!/usr/bin/env node
import concurrently from 'concurrently';
import { fileURLToPath } from 'url';
import { existsSync, readFileSync } from 'fs';
import path from 'path';
import { parseArgs } from 'util';

const DOCS_METADATA_FILE_NAME = 'sinytra-wiki.json';
const DOCS_ROOTS_SEPARATOR = ';';
const DEFAULT_PORT = '3000';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(path.join(__dirname, '../package.json'), 'utf8'));

const USAGE = `Usage: wiki-previewer [options]

Starts a local Wiki project preview.

Options:
  -p, --path <dir>     Wiki project folder containing ${DOCS_METADATA_FILE_NAME}.
                       Defaults to the LOCAL_DOCS_ROOTS environment variable.
  -h, --help           Print this message
  -v, --version        Print the previewer version`;

function exitErr(message) {
  console.error(`Error: ${message}\n\n${USAGE}`);
  process.exit(1);
}

let args;
try {
  ({ values: args } = parseArgs({
    options: {
      path: { type: 'string', short: 'p', multiple: true },
      backend: { type: 'string', short: 'b' },
      port: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
      version: { type: 'boolean', short: 'v' }
    }
  }));
} catch (e) {
  exitErr(e.message);
}

if (args.help) {
  console.log(USAGE);
  process.exit(0);
}
if (args.version) {
  console.log(pkg.version);
  process.exit(0);
}

const roots = (args.path ?? process.env.LOCAL_DOCS_ROOTS?.split(DOCS_ROOTS_SEPARATOR) ?? [])
  .filter((root) => root.length > 0)
  .map((root) => path.resolve(root));
if (roots.length === 0) {
  exitErr('No wiki project folder given, use --path <dir>');
}
for (const root of roots) {
  if (!existsSync(path.join(root, DOCS_METADATA_FILE_NAME))) {
    exitErr(`${root} is not a valid project folder: ${DOCS_METADATA_FILE_NAME} not found`);
  }
}

const port = args.port ?? process.env.PORT ?? DEFAULT_PORT;
if (!/^\d+$/.test(port)) {
  exitErr(`Invalid port: ${port}`);
}

process.env.LOCAL_DOCS_ROOTS = roots.join(DOCS_ROOTS_SEPARATOR);
process.env.PORT = port;
if (args.backend) {
  process.env.NEXT_PUBLIC_BACKEND_SERVICE_URL = args.backend;
}

console.log(`Starting Wiki previewer v${pkg.version}`);
console.log(`Previewing ${roots.join(', ')} on http://localhost:${port}`);

// Resolve paths relative to where this bin file lives
const serverPath = path.join(__dirname, '../server.js');
const watcherPath = path.join(__dirname, 'watcher.mjs');

const { result, commands } = concurrently(
  [
    { command: `node "${serverPath}"`, name: 'app', prefixColor: 'blue' },
    { command: `node "${watcherPath}"`, name: 'watcher', prefixColor: 'green' }
  ],
  {
    prefix: 'name',
    killOthersOn: ['failure'],
    restartTries: 3,
    handleInput: true
  }
);

process.on('SIGINT', () => {
  console.log('\nStopping previewer...');
  commands.forEach((cmd) => cmd.kill('SIGINT'));
  process.exit(0);
});

result.then(
  () => process.exit(0),
  () => process.exit(1)
);
