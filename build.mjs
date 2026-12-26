// Turns src/<name>.html into one self-contained file: templates/<name>/index.html
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
const root = new URL('.', import.meta.url);
const font = readFileSync(new URL('fonts/thira-sans-variable.woff2', root)).toString('base64');
for (const f of readdirSync(new URL('src/', root)).filter(f => f.endsWith('.html'))) {
  const name = f.slice(0, -5);
  const html = readFileSync(new URL('src/' + f, root), 'utf8');
  if (!html.includes('%THIRA_SANS%')) throw new Error(f + ': font placeholder missing');
  const dir = new URL(`templates/${name}/`, root);
  mkdirSync(dir, { recursive: true });
  const out = html.replace('%THIRA_SANS%', () => 'data:font/woff2;base64,' + font);
  writeFileSync(new URL('index.html', dir), out);
  console.log(name, Math.round(out.length / 1024) + ' KB');
}
