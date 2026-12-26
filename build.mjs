// src/<name>.html    -> templates/<name>/index.html  (the page, self-contained)
// editor/<name>.html -> templates/<name>/edit.html   (its editor, with the page and editor/core inside)
// gallery/index.html -> index.html                   (the front page, with every template inside as a live preview)
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
const root = new URL('.', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const font = 'data:font/woff2;base64,' + readFileSync(new URL('fonts/thira-sans-variable.woff2', root)).toString('base64');
const embed = (html, name) => {
  if (html.split('%THIRA_SANS%').length !== 2) throw new Error(name + ': expected the font placeholder once');
  return html.replace('%THIRA_SANS%', () => font);
};
const pages = {};
const json = v => JSON.stringify(v).replace(/</g, '\\u003c');
for (const f of readdirSync(new URL('src/', root)).filter(f => f.endsWith('.html'))) {
  const name = f.slice(0, -5), page = read('src/' + f), dir = new URL(`templates/${name}/`, root);
  mkdirSync(dir, { recursive: true });
  const put = (file, out) => { writeFileSync(new URL(file, dir), out); console.log(`${name}/${file}`, Math.round(Buffer.byteLength(out) / 1024) + ' KB'); };
  put('index.html', embed(page, f));
  const data = page.match(/\/\*DATA\*\/([\s\S]*?)\/\*END\*\//);
  if (!data) throw new Error(f + ': no DATA block');
  const sample = new Function('return ' + data[1])();
  pages[name] = { html: page, data: sample };
  if (!existsSync(new URL('editor/' + f, root))) continue;
  const shell = read('editor/' + f).replace('%CORE_CSS%', () => read('editor/core/core.css')).replace('%CORE_JS%', () => read('editor/core/core.js'));
  put('edit.html', embed(shell, 'editor/' + f).replace('%TEMPLATE%', () => json(page)).replace('%DATA%', () => json(sample)));
}
const home = embed(read('gallery/index.html'), 'gallery').replace('%PAGES%', () => json(pages));
writeFileSync(new URL('index.html', root), home); console.log('index.html', Math.round(Buffer.byteLength(home) / 1024) + ' KB');
