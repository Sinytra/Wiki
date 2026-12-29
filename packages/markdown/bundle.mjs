import { execSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { transform } from '@swc/core';
import { build } from 'esbuild';

const entitiesAsString = {
  name: 'entities-as-string',
  setup(build) {
    build.onLoad({ filter: /character-entities[\\/]index\.js$/ }, async ({ path }) => {
      const { characterEntities } = await import(pathToFileURL(path));
      const json = JSON.stringify(JSON.stringify(characterEntities));
      return { contents: `export const characterEntities = JSON.parse(${json});` };
    });
  }
};

function gitVersion() {
  const described = execSync('git describe --tags --long --match "v[0-9]*.[0-9]*"', { encoding: 'utf8' });
  const [, minor, commits] = described.match(/^v(\d+\.\d+)\.\d+-(\d+)-g/);
  return `${minor}.${commits}`;
}

const bundle = await build({
  entryPoints: ['src/bundle.ts'],
  outfile: 'dist/wiki-markdown.js',
  bundle: true,
  write: false,
  metafile: true,
  minify: true,
  format: 'iife',
  globalName: 'wikiMarkdown',
  target: 'es2015',
  mainFields: ['module', 'main'],
  conditions: ['worker', 'import'],
  plugins: [entitiesAsString]
});

const { code } = await transform(bundle.outputFiles[0].text, {
  isModule: false,
  minify: true,
  jsc: { target: 'es5', loose: true, minify: { compress: true, mangle: true } }
});

const packageJson = {
  name: '@sinytra/wiki-markdown',
  version: gitVersion(),
  description: "The wiki's markdown parser bundled as a standalone script for embedded JS engines",
  repository: {
    type: 'git',
    url: 'git+https://github.com/Sinytra/Wiki.git',
    directory: 'packages/markdown'
  },
  main: './wiki-markdown.js'
};

await mkdir('dist', { recursive: true });
await writeFile('dist/wiki-markdown.js', `${code}\nif (typeof module === 'object') module.exports = wikiMarkdown;\n`);
await writeFile('dist/package.json', `${JSON.stringify(packageJson, null, 2)}\n`);
