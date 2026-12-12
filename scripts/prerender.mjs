import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const ssrDir = path.join(rootDir, 'dist-ssr');
const serverEntry = path.join(ssrDir, 'entry-server.js');
const indexPath = path.join(distDir, 'index.html');

const { render } = await import(pathToFileURL(serverEntry).href);
const appHtml = render();

const template = fs.readFileSync(indexPath, 'utf-8');
const marker = '<div id="root"><!--app-html--></div>';
const emptyRoot = '<div id="root"></div>';

let html;
if (template.includes(marker)) {
  html = template.replace(marker, `<div id="root">${appHtml}</div>`);
} else if (template.includes(emptyRoot)) {
  html = template.replace(emptyRoot, `<div id="root">${appHtml}</div>`);
} else {
  throw new Error('Could not find #root mount node in dist/index.html');
}

fs.writeFileSync(indexPath, html, 'utf-8');
fs.rmSync(ssrDir, { recursive: true, force: true });

console.log(`Prerendered dist/index.html (${appHtml.length} chars of HTML inside #root)`);
