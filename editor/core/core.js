/* ส่วนกลางของตัวแก้ไขทุกเทมเพลต: แต่ละตัวตั้งค่า cfg แล้วเรียก boot()
   cfg: key, clean(x), fresh(), secs{}, neu{}, width, photoMax, form(), shown(api), input(f,d), act(a,p,i), blur(f,d), jump(p), pic (คีย์ของรูป), label() (ชื่อไฟล์), owner (คีย์ของชื่อเจ้าของงาน), stage(frame), settled(doc), outs{}, warn() */
const $ = id => document.getElementById(id);
const FONT = document.styleSheets[0].cssRules[0].style.getPropertyValue('src').match(/data:[^"')]+/)[0];
const TPL = JSON.parse($('tpl').textContent).replace('%THIRA_' + 'SANS%', () => FONT);
const SAMPLE = JSON.parse($('def').textContent);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const copy = o => JSON.parse(JSON.stringify(o));
const str = (v, d = '') => typeof v === 'string' ? v : typeof v === 'number' ? String(v) : d;
const num = v => v === null || v === '' || !isFinite(v) ? null : +v;
const hex = v => /^#[0-9a-f]{6}$/i.test(v);
const list = (v, d, f) => (Array.isArray(v) ? v : d).map(f);
const photoOk = v => /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(v) ? v : '';
const pickColors = (v, base) => v && Object.keys(base).every(k => hex(v[k])) ? Object.fromEntries(Object.keys(base).map(k => [k, v[k]])) : null;
const okUrl = v => !v || /^https?:\/\/\S+\.\S+/i.test(v);
const lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };

let S, api, frame = 0, lastPath = '', lastAt = 0, warned = false;
const past = [], next = [], mode = { size: 'desk' };
function mark(path) {
  if (path && path === lastPath && Date.now() - lastAt < 1200) { lastAt = Date.now(); return; }
  past.push(JSON.stringify(S)); if (past.length > 80) past.shift(); next.length = 0; lastPath = path || ''; lastAt = Date.now();
}
function save() {
  try { localStorage.setItem(cfg.key, JSON.stringify(S)); warned = false; }
  catch { if (!warned) { warned = true; tip('บันทึกในเครื่องนี้ไม่ได้ ดาวน์โหลดเป็น HTML เก็บไว้ก่อนปิดหน้านะครับ'); } }
}
function step(from, to) { if (!from.length) return; to.push(JSON.stringify(S)); S = JSON.parse(from.pop()); lastPath = ''; form(); push(); }
const at = p => p.split('.').reduce((o, k) => o?.[k], S);
function put(p, v) { const k = p.split('.'), last = k.pop(); k.reduce((o, x) => o[x], S)[last] = v; }

/* ตัวอย่าง */
const view = $('view');
const EDIT = `[data-p],[data-go]{cursor:pointer}[data-p]:hover,[data-go]:hover{outline:2px dashed #2563a8;outline-offset:3px}[data-p]:focus{outline:3px solid #2563a8;outline-offset:3px;cursor:text}`;
function push() {
  $('undo').disabled = !past.length; $('redo').disabled = !next.length; save();
  clearTimeout(frame); frame = setTimeout(show, 30);
}
function show() { if (!api) return; api.set(copy(S)); cfg.shown?.(api); arm(); }
function arm() { view.contentDocument.querySelectorAll('[data-p]:not([contenteditable])').forEach(e => { e.setAttribute('contenteditable', 'true'); e.spellcheck = false; }); }
function loaded() {
  const w = view.contentWindow, d = view.contentDocument; if (!w.THIRA) return;
  api = w.THIRA; d.head.appendChild(d.createElement('style')).textContent = EDIT;
  let was = '';
  d.addEventListener('focusin', e => { const p = e.target.dataset?.p; if (p) { was = str(at(p)); e.target.textContent = was; } });
  d.addEventListener('focusout', e => {
    const p = e.target.dataset?.p; if (!p) return;
    const v = e.target.textContent.replace(/\s+/g, ' ').trim();
    if (v !== was && at(p) !== undefined) { mark(); put(p, v); const f = field(p); if (f) f.value = v; lastPath = ''; push(); } else show();
  });
  d.addEventListener('keydown', e => {
    if (e.target.dataset?.p) { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } if (e.key === 'Escape') { e.target.textContent = was; e.target.blur(); } }
    else keys(e);
  });
  d.addEventListener('paste', e => { if (e.target.closest?.('[data-p]')) { e.preventDefault(); d.execCommand('insertText', false, e.clipboardData.getData('text/plain').replace(/\s+/g, ' ')); } });
  d.addEventListener('drop', e => e.preventDefault());
  d.addEventListener('click', e => {
    const a = e.target.closest('a'); if (a) { e.preventDefault(); const h = a.getAttribute('href') || ''; if (h[0] === '#' && !e.target.closest('[data-p]')) d.querySelector(h)?.scrollIntoView({ behavior: 'smooth' }); }
    const g = e.target.closest('[data-go]'); if (g) jump(g.dataset.go);
  });
  cfg.loaded?.(d); show(); size();
}
function size() {
  const small = innerWidth <= 860, b = $('stage').getBoundingClientRect(), phone = mode.size === 'phone' || small; $('stage').className = phone && !small ? 'phone' : '';
  const pad = phone && !small ? 24 : 0, w = phone ? (small ? b.width : 390) : Math.max(cfg.width, b.width), k = Math.min(1, b.width / w), h = (b.height - pad * 2) / k;
  Object.assign(view.style, { width: w + 'px', height: h + 'px', top: pad + 'px', transform: `scale(${k}) translateX(-50%)` });
  if (api) setTimeout(() => cfg.sized?.(), 60);
}

/* แผงแก้ไข */
const panel = $('panel'), open = new Set();
const inp = (p, label, o = {}) => `<label class="${o.c || ''}">${label}<input data-p="${p}" type="${o.t || 'text'}" value="${esc(at(p))}" ${o.t === 'number' ? 'min="0" step="any" inputmode="decimal"' : ''} ${o.ph ? `placeholder="${esc(o.ph)}"` : ''} ${o.u ? 'data-url' : ''}></label>`;
const area = (p, label) => `<label>${label}<textarea data-p="${p}" rows="2">${esc(at(p))}</textarea></label>`;
const btn = (act, text, dis, aria) => `<button type="button" class="mini" data-act="${act}" ${dis ? 'disabled' : ''} ${aria ? `aria-label="${aria}"` : ''}>${text}</button>`;
const head = (title, p, i, n, least = 0) => `<header><span>${title}</span>${btn(`up ${p} ${i}`, 'ขึ้น', !i)}${btn(`del ${p} ${i}`, 'ลบ', n <= least)}</header>`;
const palettes = (pals, base, names) => { const c = S.colors || base; return `<div class="pals">${pals.map(([n, p], i) => `<button type="button" data-act="pal ${i}" aria-pressed="${JSON.stringify(p) === JSON.stringify(S.colors)}"><i>${Object.values(p || base).map(x => `<b style="background:${x}"></b>`).join('')}</i>${n}</button>`).join('')}</div><div class="cols">${names.map(([k, t]) => `<label>${t}<input type="color" data-color="${k}" value="${c[k]}"></label>`).join('')}</div><p class="err" id="cerr" role="status"></p>`; };
const FILE_SEC = ['ไฟล์งาน', () => '<p class="hint">งานบันทึกในเบราว์เซอร์นี้อัตโนมัติ ถ้าจะแก้ต่อที่เครื่องอื่น ให้เปิดไฟล์ HTML ที่ดาวน์โหลดไว้</p>' + btn('open', 'เปิดไฟล์ HTML มาแก้ต่อ') + btn('reset', 'เริ่มใหม่จากตัวอย่าง')];
function form() {
  const y = panel.scrollTop;
  panel.innerHTML = Object.entries(cfg.secs).map(([k, [t, f]]) => `<details data-k="${k}" ${open.has(k) ? 'open' : ''}><summary>${t}</summary><div class="sec">${f()}</div></details>`).join('');
  panel.scrollTop = y; urls(); cfg.form?.();
}
function urls() { panel.querySelectorAll('[data-url]').forEach(f => f.setAttribute('aria-invalid', !okUrl(f.value))); }
const field = p => panel.querySelector(`[data-p="${p}"]`);
function jump(p) {
  const f = field(p) || cfg.jump?.(p); if (!f) return;
  if (innerWidth <= 860) tab('edit');
  f.closest('details').open = true; f.scrollIntoView({ block: 'center' }); f.focus({ preventScroll: true }); if (f.select && f.type !== 'color') f.select();
}
panel.addEventListener('toggle', e => { const k = e.target.dataset.k; if (k) e.target.open ? open.add(k) : open.delete(k); }, true);
panel.addEventListener('submit', e => e.preventDefault());
panel.addEventListener('input', e => {
  const f = e.target, d = f.dataset;
  if (d.color) { mark('color.' + d.color); S.colors = { ...(S.colors || cfg.base), [d.color]: f.value }; panel.querySelectorAll('.pals button').forEach(b => b.setAttribute('aria-pressed', false)); cfg.form?.(); return push(); }
  if (cfg.input?.(f, d) || !d.p) return;
  let v = f.value;
  if (f.type === 'number') { v = num(v); if (v !== null && v < 0) v = 0; if (v === null && !cfg.blank?.(d.p)) return; if (cfg.least?.(d.p)) v = Math.max(1, v); }
  mark(d.p); put(d.p, v); if (d.url !== undefined) urls(); push();
});
panel.addEventListener('focusout', e => { const f = e.target, d = f.dataset; cfg.blur?.(f, d, e); if (f.type === 'number' && f.value === '' && d.p && !cfg.blank?.(d.p)) f.value = at(d.p); });
panel.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const [a, p, i] = b.dataset.act.split(' ');
  if (a === 'pic') return $('pic').click(); if (a === 'open') return $('work').click();
  mark();
  if (a === 'add') at(p).push(cfg.neu[p.split('.').pop()]());
  if (a === 'del') at(p).splice(i, 1);
  if (a === 'up') { const l = at(p); [l[i - 1], l[i]] = [l[i], l[i - 1]]; }
  if (a === 'pal') S.colors = copy(cfg.pals[p][1]);
  if (a === 'nopic') S[cfg.pic || 'photo'] = '';
  if (a === 'reset') { S = cfg.fresh(); tip('เริ่มใหม่แล้ว กด "ย้อน" ถ้าอยากได้งานเดิมคืน'); }
  cfg.act?.(a, p, i); form(); push();
  if (a === 'add') { const n = at(p).length - 1, f = panel.querySelector(`[data-p^="${p}.${n}."],[data-p="${p}.${n}"]`); f?.focus(); f?.select?.(); }
  else panel.querySelector(`[data-act="${b.dataset.act}"]`)?.focus();
});
$('pic').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const b = await createImageBitmap(f), k = Math.min(1, cfg.photoMax / Math.max(b.width, b.height)), c = document.createElement('canvas');
    c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height);
    mark(); S[cfg.pic || 'photo'] = c.toDataURL('image/jpeg', .85); cfg.gotPhoto?.(); form(); push();
  } catch { tip('เปิดรูปนี้ไม่ได้ ลองไฟล์ JPG หรือ PNG'); }
});
$('work').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { const d = JSON.parse((await f.text()).match(/\/\*DATA\*\/([\s\S]*?)\/\*END\*\//)[1]); if (!cfg.mine(d)) throw 0; mark(); S = cfg.clean(d); form(); push(); tip('เปิดงานแล้ว'); }
  catch { tip('ไฟล์นี้ไม่ใช่งานที่ดาวน์โหลดจากหน้านี้'); }
});

/* ดาวน์โหลด */
function page() {
  const json = JSON.stringify(S, null, 2).replace(/</g, '\\u003c').replace(/\*\//g, '*\\/').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  return cfg.bake(TPL.replace(/\/\*DATA\*\/[\s\S]*?\/\*END\*\//, () => '/*DATA*/' + json + '/*END*/'));
}
function give(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
const file = (t, alt) => [(cfg.label ? cfg.label() : S.name).trim().replace(/[\\/:*?"<>|\s]+/g, '-').slice(0, 60) || alt, t];
async function stageDoc(w, cls) {
  const f = document.createElement('iframe'); f.style.cssText = `position:fixed;left:-9999px;top:0;width:${w}px;height:900px;border:0`; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
  const ready = new Promise(r => f.addEventListener('load', r, { once: true })); f.srcdoc = page(); document.body.append(f); await ready;
  const d = f.contentDocument; d.documentElement.classList.add(cls); d.documentElement.style.overflow = 'hidden'; await d.fonts.ready;
  cfg.stage?.(f); f.contentWindow.dispatchEvent(new Event('resize'));
  await new Promise(r => setTimeout(r, 60)); cfg.settled?.(d); return f;
}
/* w = ความกว้างที่จัดหน้า, o.crop = ความกว้างที่เก็บลงภาพ */
async function png(w, cls, name, o = {}) {
  const f = await stageDoc(w, cls);
  try {
    const d = f.contentDocument, h = o.high || Math.ceil((o.of ? d.querySelector(o.of) : d.body).getBoundingClientRect().height), c = d.documentElement.cloneNode(true);
    c.querySelectorAll('script,meta,title,' + (o.drop || 'noscript')).forEach(e => e.remove());
    c.querySelector('style').textContent += '*{transition:none!important}';
    c.querySelector('body').style.width = w + 'px'; c.style.background = '#fff';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><foreignObject width="100%" height="100%">${new XMLSerializer().serializeToString(c)}</foreignObject></svg>`;
    const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await img.decode();
    const cv = document.createElement('canvas'), k = 2, x = cv.getContext('2d'); cv.width = (o.crop || w) * k; cv.height = h * k;
    x.drawImage(img, 0, 0, w * k, h * k); await new Promise(r => setTimeout(r, 250)); x.fillStyle = o.fill || '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(img, 0, 0, w * k, h * k);
    give(await new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error('empty')), 'image/png')), name);
  } finally { f.remove(); }
}
async function print(w, cls) {
  const f = await stageDoc(w, cls), W = f.contentWindow, t = document.title;
  document.title = f.contentDocument.title; /* ชื่อไฟล์ PDF ที่เบราว์เซอร์เสนอ */
  W.addEventListener('afterprint', () => { document.title = t; setTimeout(() => f.remove(), 500); }); W.focus(); W.print();
  return 'เลือก "บันทึกเป็น PDF" ในหน้าต่างพิมพ์';
}
$('get').addEventListener('click', () => { const w = cfg.warn(); $('warn').hidden = !w; $('warn').textContent = w; $('say').textContent = ''; $('dl').showModal(); });
$('dl').addEventListener('click', async e => {
  if (e.target.id === 'close') return $('dl').close();
  const b = e.target.closest('[data-out]'); if (!b) return;
  const all = $('dl').querySelectorAll('[data-out]'); all.forEach(x => x.disabled = true); $('say').textContent = 'กำลังทำไฟล์';
  try { $('say').textContent = await cfg.outs[b.dataset.out](); } catch (err) { console.error(err); $('say').textContent = 'ทำไฟล์ไม่สำเร็จในเบราว์เซอร์นี้ ลอง Chrome หรือ Edge'; }
  all.forEach(x => x.disabled = false);
});

function tip(t) { $('tip').firstElementChild.textContent = t; $('tip').hidden = false; }
$('tip').querySelector('button').addEventListener('click', () => $('tip').hidden = true);
const press = (g, v) => g.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
$('size').addEventListener('click', e => { const v = e.target.dataset.v; if (v) { mode.size = v; press($('size'), v); size(); } });
function tab(v) { document.body.classList.toggle('see', v === 'see'); press($('tabs'), v); size(); }
$('tabs').addEventListener('click', e => { if (e.target.dataset.v) tab(e.target.dataset.v); });
$('undo').addEventListener('click', () => step(past, next)); $('redo').addEventListener('click', () => step(next, past));
function keys(e) {
  if (!(e.ctrlKey || e.metaKey) || e.altKey) return; const k = e.key.toLowerCase();
  if (k === 'z' && !e.shiftKey) { e.preventDefault(); step(past, next); } else if (k === 'y' || k === 'z') { e.preventDefault(); step(next, past); }
}
document.addEventListener('keydown', keys);
function boot() {
  try { const t = localStorage.getItem(cfg.key); S = t ? cfg.clean(JSON.parse(t)) : cfg.fresh(); const n = localStorage.getItem('thira-templates:name'); if (!t && n) put(cfg.owner || 'name', n.slice(0, 40)); /* ชื่อที่พิมพ์ไว้หน้ารวม */ } catch { S = cfg.fresh(); }
  $('undo').disabled = $('redo').disabled = true; open.add(Object.keys(cfg.secs)[0]); form();
  view.addEventListener('load', loaded); view.srcdoc = TPL; new ResizeObserver(size).observe($('stage'));
}
