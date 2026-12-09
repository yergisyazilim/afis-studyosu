/* Tur Afiş Stüdyosu — düzenleyici */
const L = window.TurLayouts, A = window.TurArt;
let state, sel = null, saveT, prevT, elems = [], stageScale = 1, dragMode = 'move';

/* ---------- küçük yardımcılar ---------- */
function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (v === true) el.setAttribute(k, '');
    else if (v !== false && v != null) el.setAttribute(k, v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(c));
  return el;
}
const uid = (p) => p + Math.random().toString(36).slice(2, 8);
const clone = (o) => JSON.parse(JSON.stringify(o));
const brandOf = (p) => state.brands.find((b) => b.id === p.brandId) || state.brands[0];
const curPoster = () => {
  if (sel?.type === 'poster') return state.posters.find((p) => p.id === sel.id);
  if (sel?.type === 'brand') return state.posters.find((p) => p.brandId === sel.id);
  return state.posters[0];
};
const status = (t) => { document.getElementById('status').textContent = t; };

function changed(opts = {}) {
  clearTimeout(prevT); prevT = setTimeout(renderPreview, 60);
  clearTimeout(saveT); saveT = setTimeout(async () => { await window.api.saveState(state); status('Kaydedildi ✓'); }, 400);
  clearTimeout(histT); histT = setTimeout(snap, 350);
  status('Kaydediliyor…');
  if (opts.side) renderSide();
  if (opts.form) renderForm();
}

/* ---------- geri al / yinele ---------- */
let hist = [], hi = -1, histT;
function snap() {
  clearTimeout(histT); histT = null;
  const j = JSON.stringify(state);
  if (hist[hi] === j) return;
  hist = hist.slice(0, hi + 1); hist.push(j);
  if (hist.length > 30) hist.shift();
  hi = hist.length - 1; updUndo();
}
function updUndo() {
  document.querySelector('[data-act=undo]').disabled = hi <= 0;
  document.querySelector('[data-act=redo]').disabled = hi >= hist.length - 1;
}
function travel(d) {
  if (histT) snap();
  const n = hi + d; if (n < 0 || n >= hist.length) return;
  hi = n; state = JSON.parse(hist[hi]);
  if (sel?.type === 'poster' && !state.posters.some((p) => p.id === sel.id)) sel = { type: 'poster', id: state.posters[0]?.id };
  if (sel?.type === 'brand' && !state.brands.some((b) => b.id === sel.id)) sel = { type: 'poster', id: state.posters[0]?.id };
  renderSide(); renderForm(); renderPreview(); updUndo();
  clearTimeout(saveT); saveT = setTimeout(() => window.api.saveState(state), 400);
  status(d < 0 ? 'Geri alındı' : 'Yinelendi');
}

/* ---------- form alanları ---------- */
function text(label, obj, key, { area = false, rows = 2, side = false, placeholder = '' } = {}) {
  const inp = area ? h('textarea', { rows, placeholder }) : h('input', { type: 'text', placeholder });
  inp.value = obj[key] ?? '';
  inp.addEventListener('input', () => { obj[key] = inp.value; changed({ side }); });
  return h('label', { class: 'f' }, h('span', {}, label), inp);
}
function select(label, value, options, onChange) {
  const s = h('select', {}, Object.entries(options).map(([v, t]) => h('option', { value: v, selected: v === value }, t)));
  s.addEventListener('change', () => onChange(s.value));
  return h('label', { class: 'f' }, h('span', {}, label), s);
}
function check(label, obj, key, opts = {}) {
  const c = h('input', { type: 'checkbox', checked: !!obj[key] });
  c.addEventListener('change', () => { obj[key] = c.checked; changed(opts); });
  return h('label', { class: 'chk' }, c, label);
}
function range(label, obj, key, min, max) {
  const n = h('input', { type: 'number', min, max, value: obj[key], style: 'max-width:80px' });
  const r = h('input', { type: 'range', min, max, value: obj[key] });
  const set = (v) => { obj[key] = +v; n.value = v; r.value = v; changed(); };
  r.addEventListener('input', () => set(r.value)); n.addEventListener('input', () => set(n.value));
  return h('label', { class: 'f' }, h('span', {}, label), h('div', { class: 'row' }, r, n));
}
const sec = (title, ...kids) => h('div', { class: 'sec' }, h('h3', {}, title), ...kids);

/* ---------- kenar çubuğu ---------- */
function renderSide() {
  const side = document.getElementById('side');
  side.innerHTML = '';
  for (const b of state.brands) {
    const head = h('div', { class: 'grp-h' + (sel?.type === 'brand' && sel.id === b.id ? ' on' : ''), onclick: () => select_({ type: 'brand', id: b.id }) },
      h('span', { class: 'dot', style: `background:linear-gradient(135deg,${b.colors.p} 50%,${b.colors.a} 50%)` }), b.name,
      h('button', { class: 'sm add', title: 'Bu firmaya yeni afiş', onclick: (e) => { e.stopPropagation(); newPoster(b.id); } }, '+ Afiş'));
    const items = state.posters.filter((p) => p.brandId === b.id).map((p) =>
      h('div', { class: 'item' + (sel?.type === 'poster' && sel.id === p.id ? ' on' : ''), onclick: () => select_({ type: 'poster', id: p.id }) }, p.name || 'Adsız afiş'));
    side.append(h('div', { class: 'grp' }, head, items));
  }
  side.append(h('div', { class: 'side-foot' },
    h('div', { class: 'grp-h' + (sel?.type === 'partner' ? ' on' : ''), onclick: () => select_({ type: 'partner' }) }, h('span', { class: 'dot', style: 'background:#36b6a6' }), 'Ortak logo (Hüdâyim)'),
    h('button', { onclick: newBrand }, '+ Yeni firma ekle')));
}
function select_(s) {
  sel = s; renderSide(); renderPreview(); renderForm();
  if (window.innerWidth <= 900 && document.body.classList.contains('tab-side')) document.querySelector('#mtabs [data-tab=' + (s.type === 'poster' ? 'stage' : 'form') + ']').click();
}

/* ---------- önizleme ---------- */
function renderPreview() {
  const p = curPoster(), stage = document.getElementById('stage');
  stage.innerHTML = '';
  if (!p) { elems = []; drawSel(); return; }
  const el = L.renderPosterEl(p, state);
  elems = el._elements;
  stage.append(el);
  fitStage();
}
function fitStage() {
  const wrap = document.getElementById('stage-wrap'), st = document.getElementById('stage');
  const pad = wrap.clientWidth < 600 ? 16 : 40;
  const p = curPoster(), [W, H] = p ? L.sizeOf(p) : [1080, 1440];
  st.style.width = W + 'px'; st.style.height = H + 'px';
  stageScale = Math.max(0.05, Math.min((wrap.clientWidth - pad) / W, (wrap.clientHeight - pad) / H));
  st.style.transform = `translate(-50%,-50%) scale(${stageScale})`;
  drawSel();
}
window.addEventListener('resize', fitStage);

/* ---------- öğe seçme, taşıma, boyutlandırma, döndürme ---------- */
const tfOf = (p, key) => ((p.tf ||= {})[key] ||= {});
const elNode = (key) => key && document.querySelector(`#stage [data-el="${CSS.escape(key)}"]`);
const extraOf = (p, key) => key?.startsWith('x:') ? (p.extras || []).find((x) => 'x:' + x.id === key) : null;
const selKey = () => (sel?.type === 'poster' ? sel.el : null);

function drawSel() {
  const box = document.getElementById('selbox'), key = selKey(), el = elNode(key);
  if (!el || el.style.display === 'none') { box.hidden = true; return; }
  const r = el.getBoundingClientRect(), w = document.getElementById('stage-wrap').getBoundingClientRect();
  Object.assign(box.style, { left: r.left - w.left + 'px', top: r.top - w.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  box.querySelector('.lbl').textContent = elems.find((e) => e.key === key)?.name || '';
  box.hidden = false;
}
function setLive(el, t) {
  el.style.translate = `${t.x || 0}px ${t.y || 0}px`;
  el.style.scale = t.s ?? 1;
  el.style.rotate = `${t.r || 0}deg`;
}
function selectEl(key) {
  const p = curPoster(); if (!p) return;
  sel = { type: 'poster', id: p.id, el: key };
  renderSide(); renderForm(); drawSel();
}

let drag = null;
function initStage() {
  const wrap = document.getElementById('stage-wrap');
  wrap.append(h('div', { id: 'selbox', hidden: true }, h('div', { class: 'lbl' }), h('div', { class: 'hd h-rot', title: 'Döndür' }), h('div', { class: 'hd h-scale', title: 'Boyutlandır' })));

  wrap.addEventListener('pointerdown', (e) => {
    const p = curPoster(); if (!p || e.button > 0) return;
    const hd = e.target.closest('.hd');
    let key = selKey(), el;
    if (hd && key) {
      el = elNode(key);
      const r = el.getBoundingClientRect();
      drag = { type: hd.classList.contains('h-rot') ? 'rot' : 'scale', cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
    } else {
      el = e.target.closest('#stage [data-el]');
      if (!el) { if (key) selectEl(null); return; }
      key = el.dataset.el;
      if (key !== selKey()) selectEl(key);
      const sc = el.querySelector('[data-scene]');
      drag = { type: dragMode === 'pan' && sc ? 'pan' : 'move' };
      if (drag.type === 'pan') { drag.scene = p.scenes[+sc.dataset.scene]; drag.box = sc; drag.fw = sc.getBoundingClientRect().width; drag.fh = sc.getBoundingClientRect().height; drag.s0 = { ox: drag.scene.ox || 0, oy: drag.scene.oy || 0 }; }
    }
    Object.assign(drag, { p, key, el, x0: e.clientX, y0: e.clientY, t0: { ...tfOf(p, key) }, moved: false });
    if (drag.type === 'scale') drag.d0 = Math.hypot(e.clientX - drag.cx, e.clientY - drag.cy) || 1;
    if (drag.type === 'rot') drag.a0 = Math.atan2(e.clientY - drag.cy, e.clientX - drag.cx);
    wrap.setPointerCapture(e.pointerId);
    e.preventDefault();
  });

  wrap.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const { p, key, el, t0 } = drag, t = tfOf(p, key);
    let dx = (e.clientX - drag.x0) / stageScale, dy = (e.clientY - drag.y0) / stageScale;
    if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 3) return;
    drag.moved = true;
    if (drag.type === 'move') {
      if (e.shiftKey) Math.abs(dx) > Math.abs(dy) ? (dy = 0) : (dx = 0); // shift: tek eksende
      t.x = Math.round((t0.x || 0) + dx); t.y = Math.round((t0.y || 0) + dy);
    } else if (drag.type === 'scale') {
      const d = Math.hypot(e.clientX - drag.cx, e.clientY - drag.cy);
      t.s = Math.round(Math.min(6, Math.max(0.1, (t0.s ?? 1) * d / drag.d0)) * 100) / 100;
    } else if (drag.type === 'rot') {
      let r = (t0.r || 0) + (Math.atan2(e.clientY - drag.cy, e.clientX - drag.cx) - drag.a0) * 180 / Math.PI;
      r = ((r + 540) % 360) - 180;
      r = e.shiftKey ? Math.round(r / 15) * 15 : Math.abs(r % 90) < 3 || Math.abs(r % 90) > 87 ? Math.round(r / 90) * 90 : Math.round(r);
      t.r = r;
    } else if (drag.type === 'pan') {
      const s = drag.scene;
      s.ox = Math.round((drag.s0.ox + (e.clientX - drag.x0) / drag.fw * 100) * 10) / 10;
      s.oy = Math.round((drag.s0.oy + (e.clientY - drag.y0) / drag.fh * 100) * 10) / 10;
      drag.box.style.setProperty('--zt', `translate(${s.ox}%,${s.oy}%) scale(${s.zoom || 1})`);
    }
    if (drag.type !== 'pan') setLive(el, t);
    drawSel();
  });

  const end = () => {
    if (!drag) return;
    const moved = drag.moved; drag = null;
    if (moved) changed({ form: true });
  };
  wrap.addEventListener('pointerup', end);
  wrap.addEventListener('pointercancel', end);

  // tekerlek: seçili öğeyi büyüt/küçült (görsel kaydırma modunda görseli yakınlaştır)
  wrap.addEventListener('wheel', (e) => {
    const p = curPoster(), key = selKey(), el = elNode(key); if (!p || !el) return;
    e.preventDefault();
    const f = e.deltaY < 0 ? 1.05 : 1 / 1.05, sc = el.querySelector('[data-scene]');
    if (dragMode === 'pan' && sc) {
      const s = p.scenes[+sc.dataset.scene];
      s.zoom = Math.round(Math.min(5, Math.max(1, (s.zoom || 1) * f)) * 100) / 100;
    } else {
      const t = tfOf(p, key);
      t.s = Math.round(Math.min(6, Math.max(0.1, (t.s ?? 1) * f)) * 100) / 100;
    }
    changed({ form: true });
  }, { passive: false });

  document.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
    const mod = e.ctrlKey || e.metaKey;
    if (mod && !typing && e.key.toLowerCase() === 'z') { e.preventDefault(); travel(e.shiftKey ? 1 : -1); return; }
    if (mod && !typing && e.key.toLowerCase() === 'y') { e.preventDefault(); travel(1); return; }
    const p = curPoster(), key = selKey();
    if (typing || !p || !key) return;
    const step = e.shiftKey ? 10 : 1, t = tfOf(p, key);
    const mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (mv) { e.preventDefault(); t.x = (t.x || 0) + mv[0]; t.y = (t.y || 0) + mv[1]; changed({ form: true }); }
    else if (e.key === 'Delete') { e.preventDefault(); removeOrHide(p, key); }
    else if (e.key === 'Escape') selectEl(null);
  });
}
function removeOrHide(p, key) {
  if (extraOf(p, key)) { p.extras = p.extras.filter((x) => 'x:' + x.id !== key); delete p.tf?.[key]; sel.el = null; }
  else tfOf(p, key).hide = true;
  changed({ form: true });
}

/* ---------- form ---------- */
function renderForm() {
  const f = document.getElementById('form'), top = f.scrollTop, same = f.dataset.for === JSON.stringify(sel);
  f.innerHTML = '';
  f.dataset.for = JSON.stringify(sel);
  if (sel?.type === 'brand') f.append(...brandForm(state.brands.find((b) => b.id === sel.id)));
  else if (sel?.type === 'partner') f.append(...partnerForm());
  else { const p = curPoster(); if (p) f.append(...posterForm(p).filter(Boolean)); }
  f.scrollTop = same ? top : 0;
}

function rangeF(label, get, set, min, max, step = 1, suffix = '') {
  const v = get();
  const n = h('input', { type: 'number', min, max, step, value: v, style: 'max-width:74px' });
  const r = h('input', { type: 'range', min, max, step, value: v });
  const go = (x) => { if (x === '' || isNaN(+x)) return; set(+x); n.value = x; r.value = x; changed(); };
  r.addEventListener('input', () => go(r.value)); n.addEventListener('change', () => go(n.value));
  return h('label', { class: 'f' }, h('span', {}, label + (suffix ? ` (${suffix})` : '')), h('div', { class: 'row' }, r, n));
}

/* seçili öğe kartı */
function elCard(p, key, fresh) {
  const t = tfOf(p, key), info = elems.find((e) => e.key === key), x = extraOf(p, key);
  const node = fresh.querySelector(`[data-el="${CSS.escape(key)}"]`), sc = node?.querySelector('[data-scene]');
  const zs = () => Object.values(p.tf || {}).map((v) => v.z || 0);
  const card = h('div', { class: 'card selcard' },
    h('div', { class: 't row' }, h('span', {}, '✥ ', info?.name || 'Öğe'), h('button', { class: 'sm ghost', style: 'flex:none', onclick: () => selectEl(null) }, '✕')));
  if (sc) {
    card.append(h('div', { class: 'seg' },
      h('button', { class: dragMode === 'move' ? 'on' : '', onclick: () => { dragMode = 'move'; renderForm(); } }, 'Sürükle: öğeyi taşı'),
      h('button', { class: dragMode === 'pan' ? 'on' : '', onclick: () => { dragMode = 'pan'; renderForm(); } }, 'Sürükle: görseli kaydır')));
  }
  card.append(
    h('div', { class: 'row2' },
      rangeF('Yatay', () => t.x || 0, (v) => (t.x = v), -1080, 1080, 1, 'px'),
      rangeF('Dikey', () => t.y || 0, (v) => (t.y = v), -1440, 1440, 1, 'px')),
    h('div', { class: 'row2' },
      rangeF('Boyut', () => Math.round((t.s ?? 1) * 100), (v) => (t.s = v / 100), 10, 400, 1, '%'),
      rangeF('Döndür', () => t.r || 0, (v) => (t.r = v), -180, 180, 1, '°')),
    rangeF('Saydamlık', () => Math.round((t.o ?? 1) * 100), (v) => (t.o = v / 100), 0, 100, 1, '%'));
  if (sc) {
    const s = p.scenes[+sc.dataset.scene];
    card.append(h('div', { class: 'sub-h' }, 'Görsel çerçeve içinde'),
      rangeF('Yakınlaştır', () => Math.round((s.zoom || 1) * 100), (v) => (s.zoom = v / 100), 100, 500, 1, '%'),
      h('div', { class: 'row2' },
        rangeF('Görsel yatay', () => s.ox || 0, (v) => (s.ox = v), -100, 100, 0.5, '%'),
        rangeF('Görsel dikey', () => s.oy || 0, (v) => (s.oy = v), -100, 100, 0.5, '%')));
  }
  if (x) card.append(...extraFields(p, x));
  card.append(h('div', { class: 'actions', style: 'margin-top:6px' },
    h('button', { class: 'sm', onclick: () => { t.z = Math.max(0, ...zs()) + 1; changed({ form: true }); } }, 'Öne getir'),
    h('button', { class: 'sm', onclick: () => { t.z = Math.min(0, ...zs()) - 1; changed({ form: true }); } }, 'Arkaya gönder'),
    h('button', { class: 'sm', onclick: () => { const keep = { hide: t.hide }; p.tf[key] = keep; if (sc) { const s = p.scenes[+sc.dataset.scene]; delete s.zoom; delete s.ox; delete s.oy; } changed({ form: true }); } }, 'Konumu sıfırla'),
    x ? h('button', { class: 'sm danger', onclick: () => removeOrHide(p, key) }, 'Sil')
      : h('button', { class: 'sm danger', onclick: () => removeOrHide(p, key) }, 'Gizle')));
  card.append(h('p', { class: 'hint', style: 'margin:8px 0 0' }, 'Afişte sürükleyerek taşıyın; köşedeki tutamaçla boyutlandırın, üstteki yuvarlakla döndürün. Ok tuşları ince ayar yapar, Shift ile 10 px.'));
  return card;
}

function extraFields(p, x) {
  if (x.type === 'img') return [
    h('div', { class: 'sub-h' }, 'Eklenen görsel'),
    h('button', { onclick: async () => { const d = await window.api.pickImage(); if (d) { x.src = d; changed(); } } }, 'Görseli değiştir'),
    rangeF('Genişlik', () => x.w, (v) => (x.w = v), 20, 1080, 1, 'px'),
  ];
  const color = h('input', { type: 'color', value: x.color });
  color.addEventListener('input', () => { x.color = color.value; changed(); });
  const b = brandOf(p);
  return [
    h('div', { class: 'sub-h' }, 'Yazı'),
    text('Metin', x, 'text', { area: true, rows: 3 }),
    h('div', { class: 'row2' },
      select('Yazı tipi', x.font, L.FONTS, (v) => { x.font = v; changed(); }),
      select('Kalınlık', String(x.weight), { 300: 'İnce', 400: 'Normal', 500: 'Orta', 600: 'Yarı kalın', 700: 'Kalın', 800: 'Çok kalın' }, (v) => { x.weight = +v; changed(); })),
    rangeF('Yazı boyutu', () => x.size, (v) => (x.size = v), 10, 300, 1, 'px'),
    rangeF('Kutu genişliği', () => x.w, (v) => (x.w = v), 40, 1080, 1, 'px'),
    h('div', { class: 'row2' },
      select('Hizalama', x.align, { left: 'Sola', center: 'Ortaya', right: 'Sağa' }, (v) => { x.align = v; changed(); }),
      h('label', { class: 'f' }, h('span', {}, 'Renk'), h('div', { class: 'row swatches' }, color,
        ...['p', 'a', 't', 'bg'].map((k) => h('button', { class: 'sw', title: L.COLOR_LABELS[k], style: `background:${b.colors[k]}`, onclick: () => { x.color = b.colors[k]; changed({ form: true }); } }))))),
    check('İtalik', x, 'italic'),
  ];
}

/* katmanlar listesi */
function layersSec(p) {
  const key = selKey();
  const rows = elems.map((e) => {
    const t = p.tf?.[e.key], hid = !!t?.hide, moved = t && (t.x || t.y || (t.s && t.s !== 1) || t.r || (t.o != null && t.o !== 1));
    return h('div', { class: 'layer' + (e.key === key ? ' on' : '') + (hid ? ' off' : ''), onclick: () => selectEl(e.key) },
      h('button', { class: 'eye', title: hid ? 'Göster' : 'Gizle', onclick: (ev) => { ev.stopPropagation(); tfOf(p, e.key).hide = !hid; changed({ form: true }); } }, hid ? '◌' : '●'),
      h('span', {}, e.name), moved ? h('small', {}, 'değişti') : null);
  });
  const add = (type) => async () => {
    const b = brandOf(p), id = uid('');
    let x;
    if (type === 'img') { const d = await window.api.pickImage(); if (!d) return; x = { id, type, src: d, left: 390, top: 600, w: 300 }; }
    else x = { id, type: 'text', text: 'Yeni yazı', left: 240, top: 660, w: 600, size: 64, font: 'Outfit', weight: 600, color: b.colors.a, align: 'center', italic: false };
    (p.extras ||= []).push(x);
    sel = { type: 'poster', id: p.id, el: 'x:' + id }; dragMode = 'move';
    changed({ form: true });
  };
  return sec('Öğeler ve katmanlar',
    h('p', { class: 'hint' }, 'Bir öğeyi seçmek için afişte üzerine ya da buradaki adına tıklayın. ● işaretiyle gizleyip gösterebilirsiniz.'),
    h('div', { class: 'layers' }, rows),
    h('div', { class: 'actions' },
      h('button', { class: 'sm', onclick: add('text') }, '+ Yazı ekle'),
      h('button', { class: 'sm', onclick: add('img') }, '+ Görsel/logo ekle'),
      h('button', { class: 'sm ghost', onclick: () => { if (!confirm('Bu afişteki tüm taşıma, boyut ve gizleme değişiklikleri sıfırlansın mı? (Eklenen yazı/görseller kalır)')) return; p.tf = {}; p.scenes.forEach((s) => { delete s.zoom; delete s.ox; delete s.oy; }); changed({ form: true }); } }, 'Tüm konumları sıfırla')));
}

function posterForm(p) {
  const lay = L.LAYOUTS[p.layout], has = (k) => lay.fields.includes(k);
  const fresh = L.renderPosterEl(p, state); elems = fresh._elements;
  if (selKey() && !elems.some((e) => e.key === selKey())) sel.el = null;
  const key = selKey();
  const out = [
    key ? elCard(p, key, fresh) : null,
    h('h2', {}, p.name || 'Afiş'),
    h('p', { class: 'hint' }, 'İpucu: ', h('code', {}, '[[ ... ]]'), ' kesikli çizgili "doldurulacak alan" olur, ', h('code', {}, '**...**'), ' vurgulu yazılır.'),
    text('Afiş adı (listede ve dosya adında)', p, 'name', { side: true }),
    h('div', { class: 'row2' },
      select('Firma', p.brandId, Object.fromEntries(state.brands.map((b) => [b.id, b.name])), (v) => { p.brandId = v; changed({ side: true }); }),
      select('Düzen', p.layout, Object.fromEntries(Object.entries(L.LAYOUTS).map(([k, v]) => [k, v.name])), (v) => { p.layout = v; changed({ form: true }); })),
  ];

  const texts = [];
  for (const k of ['season', 'topTag', 'kicker', 'title1', 'title2']) if (has(k)) texts.push(text(L.FIELD_LABELS[k], p, k, { area: k === 'topTag', rows: 2 }));
  if (has('titleSize')) texts.push(range(L.FIELD_LABELS.titleSize, p, 'titleSize', 50, 260));
  if (has('highlight')) texts.push(text(L.FIELD_LABELS.highlight, p, 'highlight'));
  if (has('hlSize')) texts.push(range(L.FIELD_LABELS.hlSize, p, 'hlSize', 30, 160));
  if (has('subtitle')) texts.push(text(L.FIELD_LABELS.subtitle, p, 'subtitle', { area: true, rows: 2 }));
  if (has('leadPos')) texts.push(select(L.FIELD_LABELS.leadPos, p.leadPos || 'right', { right: 'Başlığın sağında', below: 'Başlığın altında' }, (v) => { p.leadPos = v; changed(); }));
  out.push(sec('Yazılar', texts));

  // görseller
  const scenes = [];
  for (let i = 0; i < lay.scenes; i++) {
    if (!p.scenes[i]) p.scenes[i] = clone(p.scenes[p.scenes.length - 1]);
    scenes.push(sceneCard(p.scenes[i], lay.scenes > 1 ? ['Sol daire', 'Orta (büyük) daire', 'Sağ daire'][i] : 'Ana görsel'));
  }
  out.push(sec('Görseller', scenes));

  // rozet
  if (has('seal')) {
    const s = p.seal;
    out.push(sec('Gece / gün rozeti', check('Rozeti göster', s, 'show'),
      h('div', { class: 'row2' }, text('Üst sayı', s, 'n1'), text('Üst yazı', s, 'l1'), text('Alt sayı', s, 'n2'), text('Alt yazı', s, 'l2'))));
  }
  // liste
  if (has('items')) {
    const ta = h('textarea', { rows: 5 }); ta.value = p.items.join('\n');
    ta.addEventListener('input', () => { p.items = ta.value.split('\n').filter((x) => x.trim() !== ''); changed(); });
    out.push(sec('Liste', h('label', { class: 'f' }, h('span', {}, lay.items), ta)));
  }
  // bilgi kutuları
  if (has('info')) {
    out.push(sec('Bilgi kutuları (tarih, fiyat…)', p.info.map((x, i) => h('div', { class: 'row2' }, text(`${i + 1}. başlık`, x, 'label'), text(`${i + 1}. değer`, x, 'value')))));
  }
  // iletişim
  const contact = [];
  if (has('button')) contact.push(text(L.FIELD_LABELS.button, p, 'button'));
  if (has('phone')) contact.push(text(L.FIELD_LABELS.phone, p, 'phone'));
  if (has('web')) contact.push(text(L.FIELD_LABELS.web, p, 'web'));
  contact.push(check(`Ortak logoyu göster (${state.partner.name})`, p, 'partner'));
  out.push(sec('Alt bilgi', contact));
  out.push(layersSec(p));

  out.push(h('div', { class: 'actions' },
    h('button', { class: 'primary', onclick: () => exportOne('png') }, 'PNG kaydet'),
    h('button', { onclick: () => { const c = clone(p); c.id = uid('p'); c.name = p.name + ' (kopya)'; state.posters.splice(state.posters.indexOf(p) + 1, 0, c); sel = { type: 'poster', id: c.id }; changed({ side: true, form: true }); } }, 'Çoğalt'),
    h('button', { class: 'danger', onclick: () => { if (!confirm(`"${p.name}" afişi silinsin mi?`)) return; state.posters = state.posters.filter((x) => x !== p); sel = state.posters[0] ? { type: 'poster', id: state.posters[0].id } : null; changed({ side: true, form: true }); } }, 'Sil')));
  return out;
}

function sceneCard(s, title) {
  const card = h('div', { class: 'card' }, h('div', { class: 't' }, title));
  const seg = h('div', { class: 'seg' },
    h('button', { class: s.kind !== 'photo' ? 'on' : '', onclick: () => { s.kind = 'art'; changed({ form: true }); } }, 'Hazır çizim'),
    h('button', { class: s.kind === 'photo' ? 'on' : '', onclick: () => { s.kind = 'photo'; if (!s.photo) pickPhoto(s); else changed({ form: true }); } }, 'Kendi fotoğrafım'));
  card.append(seg);
  if (s.kind === 'photo') {
    card.append(h('div', { class: 'row' }, h('button', { onclick: () => pickPhoto(s) }, s.photo ? 'Fotoğrafı değiştir' : 'Fotoğraf seç'),
      s.photo ? h('button', { class: 'danger', onclick: () => { s.photo = null; s.kind = 'art'; changed({ form: true }); } }, 'Kaldır') : null));
    if (s.photo) card.append(h('img', { class: 'thumb', src: s.photo }));
  } else {
    card.append(h('div', { class: 'row2' },
      select('Çizim', s.art, A.scenes, (v) => { s.art = v; changed(); }),
      select('Renk tonu', s.palette, A.palettes, (v) => { s.palette = v; changed(); })));
  }
  card.append(select('Kadraj (görselin hangi kısmı görünsün)', s.focus, L.FOCUS, (v) => { s.focus = v; changed(); }));
  return card;
}
async function pickPhoto(s) {
  const d = await window.api.pickImage();
  if (d) { s.photo = d; s.kind = 'photo'; } else if (!s.photo) s.kind = 'art';
  changed({ form: true });
}

function brandForm(b) {
  const prev = h('div', { class: 'logo-prev' + (b.logoWhite ? ' dark' : '') }, h('img', { src: b.logo, style: b.logoWhite ? 'filter:brightness(0) invert(1)' : '' }));
  const colors = h('div', { class: 'colors' }, Object.entries(L.COLOR_LABELS).map(([k, lab]) => {
    const c = h('input', { type: 'color', value: b.colors[k] });
    c.addEventListener('input', () => { b.colors[k] = c.value; changed({ side: true }); });
    return h('label', {}, c, lab);
  }));
  const n = state.posters.filter((p) => p.brandId === b.id).length;
  return [
    h('h2', {}, b.name),
    h('p', { class: 'hint' }, `Bu firmanın ${n} afişi var. Burada yaptığınız değişiklik hepsine uygulanır.`),
    text('Firma adı', b, 'name', { side: true }),
    sec('Logo', prev,
      h('div', { class: 'row' }, h('button', { onclick: async () => { const d = await window.api.pickImage(); if (d) { b.logo = d; changed({ form: true }); } } }, 'Logo yükle')),
      check('Koyu zeminde logoyu beyaz göster', b, 'logoWhite', { form: true })),
    sec('Renkler', colors),
    h('div', { class: 'actions' },
      h('button', { onclick: () => newPoster(b.id) }, '+ Bu firmaya afiş ekle'),
      h('button', { class: 'danger', onclick: () => {
        if (state.brands.length < 2) return alert('En az bir firma kalmalı.');
        if (!confirm(`"${b.name}" firması ve ${n} afişi silinsin mi?`)) return;
        state.brands = state.brands.filter((x) => x !== b); state.posters = state.posters.filter((p) => p.brandId !== b.id);
        sel = { type: 'brand', id: state.brands[0].id }; changed({ side: true, form: true });
      } }, 'Firmayı sil')),
  ];
}

function partnerForm() {
  const pt = state.partner;
  return [
    h('h2', {}, 'Ortak logo'),
    h('p', { class: 'hint' }, 'Tüm afişlerin alt kısmındaki ortak kurum plaketi. Afiş bazında açılıp kapatılabilir.'),
    sec('Simge', h('div', { class: 'logo-prev' }, h('img', { src: pt.icon })),
      h('button', { onclick: async () => { const d = await window.api.pickImage(); if (d) { pt.icon = d; changed({ form: true }); } } }, 'Simge yükle (kare görsel)')),
    sec('Yazılar', text('Kurum adı', pt, 'name'), text('Alt yazı', pt, 'sub')),
    h('div', { class: 'actions' },
      h('button', { onclick: () => { state.posters.forEach((p) => (p.partner = true)); changed(); } }, 'Tüm afişlerde göster'),
      h('button', { onclick: () => { state.posters.forEach((p) => (p.partner = false)); changed(); } }, 'Tüm afişlerde gizle')),
  ];
}

/* ---------- yeni kayıtlar ---------- */
function newPoster(brandId) {
  const base = state.posters.find((p) => p.brandId === brandId) || L.defaults().posters[0];
  const p = clone(base); p.id = uid('p'); p.brandId = brandId; p.name = 'Yeni afiş';
  state.posters.push(p); sel = { type: 'poster', id: p.id }; changed({ side: true, form: true });
}
function newBrand() {
  const name = 'Yeni Firma';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 100"><text x="0" y="68" font-family="Segoe UI, sans-serif" font-size="56" font-weight="700" fill="#1d1d1b">${name}</text></svg>`;
  const b = { id: uid('b'), name, logo: 'data:image/svg+xml,' + encodeURIComponent(svg), logoWhite: false, colors: { ...state.brands[0].colors } };
  state.brands.push(b);
  const p = clone(L.defaults().posters[0]); p.id = uid('p'); p.brandId = b.id; p.name = 'Yeni afiş';
  state.posters.push(p);
  sel = { type: 'brand', id: b.id }; changed({ side: true, form: true });
}

/* ---------- dışa aktarma ---------- */
async function exportOne(format) {
  const p = curPoster(); if (!p) return;
  status('Görsel hazırlanıyor…');
  const [w, h] = L.sizeOf(p);
  const r = await window.api.exportOne({ html: L.renderPoster(p, state), name: `${brandOf(p).name} - ${p.name}`, format, w, h });
  status(r ? 'Kaydedildi: ' + r : '');
}
async function exportAll(format) {
  const items = state.posters.map((p) => { const [w, h] = L.sizeOf(p); return { name: `${brandOf(p).name} - ${p.name}`, html: L.renderPoster(p, state), w, h }; });
  status('Afişler hazırlanıyor…');
  const r = await window.api.exportAll({ items, format });
  status(r ? `${items.length} afiş kaydedildi: ${r}` : '');
}
window.api.onProgress(({ done, total }) => status(`Dışa aktarılıyor: ${done}/${total}`));

document.querySelector('header').addEventListener('click', async (e) => {
  const act = e.target.dataset?.act; if (!act) return;
  if (act === 'undo' || act === 'redo') return travel(act === 'undo' ? -1 : 1);
  if (act === 'png' || act === 'jpg') exportOne(act);
  if (act === 'all') exportAll(confirm('JPG olarak mı kaydedilsin?\n\nTamam = JPG, İptal = PNG') ? 'jpg' : 'png');
  if (act === 'save') { const r = await window.api.exportProject(state); if (r) status('Proje kaydedildi: ' + r); }
  if (act === 'open') { const s = await window.api.importProject(); if (s?.brands && s?.posters) { state = L.migrate(s); sel = { type: 'poster', id: s.posters[0]?.id }; changed({ side: true, form: true }); } }
  if (act === 'reset' && confirm('Tüm değişiklikler silinip başlangıç şablonlarına dönülsün mü?')) { state = L.defaults(); sel = { type: 'poster', id: state.posters[0].id }; changed({ side: true, form: true }); }
});

/* ---------- başlat ---------- */
(async () => {
  state = L.migrate((await window.api.loadState()) || L.defaults());
  sel = { type: 'poster', id: state.posters[0]?.id };
  initStage();
  renderSide(); renderForm();
  snap();
  await document.fonts.ready;
  renderPreview();
  status('Hazır');
})();

/* dar ekran sekmeleri */
document.getElementById('mtabs').addEventListener('click', (e) => {
  const t = e.target.closest('[data-tab]'); if (!t) return;
  document.body.className = 'tab-' + t.dataset.tab;
  document.querySelectorAll('#mtabs button').forEach((b) => b.classList.toggle('on', b === t));
  if (t.dataset.tab === 'stage') requestAnimationFrame(fitStage);
});
