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

const bundle = await build({
  entryPoints: ['src/bundle.ts'],
  outfile: 'dist/wiki-markdown.js',
  bundle: true,
  write: false,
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

await mkdir('dist', { recursive: true });
await writeFile('dist/wiki-markdown.js', code);
