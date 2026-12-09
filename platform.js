/* Tur Afiş Stüdyosu — platform katmanı.
   Masaüstünde (Electron) window.api preload.js'ten gelir ve bu dosya hiçbir şey yapmaz.
   Tarayıcıda, Android'de ve iOS'ta aynı window.api burada web teknolojileriyle sağlanır:
   kayıt IndexedDB'de, görseller dosya seçiciden, PNG/JPG çizimi SVG foreignObject + canvas ile. */
(function () {
  if (window.api) return;
  const cap = window.Capacitor;
  const isNative = !!(cap && cap.isNativePlatform && cap.isNativePlatform());
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent));

  /* ---------- kalıcı kayıt (IndexedDB) ---------- */
  const dbp = new Promise((res, rej) => {
    const r = indexedDB.open('tur-afis-studyosu', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  const idb = async (mode, fn) => {
    const db = await dbp;
    return new Promise((res, rej) => {
      const tx = db.transaction('kv', mode), q = fn(tx.objectStore('kv'));
      tx.oncomplete = () => res(q && q.result);
      tx.onerror = () => rej(tx.error);
    });
  };

  /* ---------- dosya seçme ---------- */
  const pickFile = (accept) => new Promise((res) => {
    const i = document.createElement('input');
    i.type = 'file'; i.accept = accept; i.style.display = 'none';
    i.onchange = () => { res(i.files[0] || null); i.remove(); };
    i.oncancel = () => { res(null); i.remove(); };
    document.body.append(i); i.click();
  });
  const readAs = (blob, how) => new Promise((res, rej) => {
    const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r[how](blob);
  });
  // telefon fotoğrafları çok büyük olabilir: en uzun kenar 2400 px'e indirilir
  async function shrink(dataUrl, type) {
    if (/svg|gif/.test(type)) return dataUrl;
    const img = new Image(); img.src = dataUrl;
    try { await img.decode(); } catch { return dataUrl; }
    const m = Math.max(img.naturalWidth, img.naturalHeight);
    if (m <= 2400) return dataUrl;
    const k = 2400 / m, c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return type === 'image/png' ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.9);
  }

  /* ---------- afişi görsele çevirme ---------- */
  const toDataUrl = async (url) => readAs(await (await fetch(url)).blob(), 'readAsDataURL');
  let cssP;
  function embeddedCss() {
    return (cssP ||= (async () => {
      let fonts = await (await fetch('fonts.css')).text();
      const urls = [...new Set([...fonts.matchAll(/url\(([^)]+)\)/g)].map((m) => m[1].replace(/['"]/g, '')))];
      const datas = await Promise.all(urls.map(toDataUrl));
      urls.forEach((u, i) => { fonts = fonts.split(`url(${u})`).join(`url(${datas[i]})`); });
      const poster = await (await fetch('poster.css')).text();
      return fonts + '\n' + poster;
    })());
  }
  const assetCache = {};
  async function inlineImages(root) {
    await Promise.all([...root.querySelectorAll('img')].map(async (im) => {
      const s = im.getAttribute('src');
      if (s && !s.startsWith('data:')) im.setAttribute('src', await (assetCache[s] ||= toDataUrl(s)));
    }));
  }
  async function render(html, format, W = 1080, H = 1440) {
    const css = await embeddedCss();
    const box = document.createElement('div');
    box.innerHTML = html;
    await inlineImages(box);
    const xhtml = new XMLSerializer().serializeToString(box.firstElementChild);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject x="0" y="0" width="${W}" height="${H}">`
      + `<div xmlns="http://www.w3.org/1999/xhtml" style="width:${W}px;height:${H}px"><style><![CDATA[${css}]]></style>${xhtml}</div></foreignObject></svg>`;
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await img.decode();
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    // bazı tarayıcılar yazı tiplerini ilk çizimde hazırlamaz: kısa bekleyip yeniden çizilir
    for (let i = 0; i < 2; i++) {
      g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.drawImage(img, 0, 0, W, H);
      await new Promise((r) => setTimeout(r, 120));
    }
    return new Promise((res) => c.toBlob(res, format === 'jpg' ? 'image/jpeg' : 'image/png', 0.92));
  }

  /* ---------- kaydetme / paylaşma ---------- */
  async function saveBlob(blob, name) {
    if (isNative) {
      const P = cap.Plugins;
      const b64 = (await readAs(blob, 'readAsDataURL')).split(',')[1];
      const r = await P.Filesystem.writeFile({ path: name, data: b64, directory: 'CACHE' });
      try { await P.Share.share({ title: name, files: [r.uri] }); } catch { /* kullanıcı paylaşımı kapattı */ }
      return name;
    }
    if (isMobile && navigator.canShare) {
      const file = new File([blob], name, { type: blob.type });
      if (navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], title: name }); return name; } catch (e) { if (e.name === 'AbortError') return false; }
      }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    return name;
  }
  const safe = (s) => String(s).replace(/[<>:"/\\|?*\n]+/g, ' ').replace(/\s+/g, ' ').trim() || 'afis';

  /* ---------- sıkıştırmasız ZIP (tümünü dışa aktar) ---------- */
  const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc32 = (u8) => { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = crcT[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  function zip(files) {
    const enc = new TextEncoder(), out = [], cen = [];
    let off = 0;
    for (const f of files) {
      const nm = enc.encode(f.name), crc = crc32(f.data), n = f.data.length;
      const lh = new DataView(new ArrayBuffer(30));
      [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [8, 0, 2], [10, 0, 2], [12, 0x21, 2], [14, crc, 4], [18, n, 4], [22, n, 4], [26, nm.length, 2], [28, 0, 2]]
        .forEach(([o, v, s]) => (s === 4 ? lh.setUint32(o, v, true) : lh.setUint16(o, v, true)));
      const ch = new DataView(new ArrayBuffer(46));
      [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [10, 0, 2], [12, 0, 2], [14, 0x21, 2], [16, crc, 4], [20, n, 4], [24, n, 4], [28, nm.length, 2], [30, 0, 2], [32, 0, 2], [34, 0, 2], [36, 0, 2], [38, 0, 4], [42, off, 4]]
        .forEach(([o, v, s]) => (s === 4 ? ch.setUint32(o, v, true) : ch.setUint16(o, v, true)));
      out.push(lh, nm, f.data); cen.push(ch, nm);
      off += 30 + nm.length + n;
    }
    const cenSize = cen.reduce((a, b) => a + b.byteLength, 0);
    const end = new DataView(new ArrayBuffer(22));
    [[0, 0x06054b50, 4], [4, 0, 2], [6, 0, 2], [8, files.length, 2], [10, files.length, 2], [12, cenSize, 4], [16, off, 4], [20, 0, 2]]
      .forEach(([o, v, s]) => (s === 4 ? end.setUint32(o, v, true) : end.setUint16(o, v, true)));
    return new Blob([...out, ...cen, end], { type: 'application/zip' });
  }

  let progress = () => {};
  window.api = {
    platform: isNative ? 'native' : 'web',
    loadState: () => idb('readonly', (s) => s.get('state')).catch(() => null),
    saveState: (st) => idb('readwrite', (s) => s.put(st, 'state')).then(() => true),
    exportProject: (st) => saveBlob(new Blob([JSON.stringify(st, null, 1)], { type: 'application/json' }), 'tur-afisleri.afisproje.json'),
    importProject: async () => {
      const f = await pickFile('.json,application/json');
      if (!f) return null;
      try { return JSON.parse(await f.text()); } catch { alert('Proje dosyası okunamadı.'); return null; }
    },
    pickImage: async () => {
      const f = await pickFile('image/*');
      return f ? shrink(await readAs(f, 'readAsDataURL'), f.type) : null;
    },
    exportOne: async ({ html, name, format, w, h }) => saveBlob(await render(html, format, w, h), `${safe(name)}.${format === 'jpg' ? 'jpg' : 'png'}`),
    exportAll: async ({ items, format }) => {
      const ext = format === 'jpg' ? 'jpg' : 'png', files = [], used = {};
      for (const [i, it] of items.entries()) {
        let n = safe(it.name); if (used[n]) n += ` (${++used[n]})`; else used[n] = 1;
        files.push({ name: `${n}.${ext}`, data: new Uint8Array(await (await render(it.html, format, it.w, it.h)).arrayBuffer()) });
        progress({ done: i + 1, total: items.length });
      }
      return saveBlob(zip(files), 'afisler.zip');
    },
    onProgress: (cb) => { progress = cb; },
    _render: render, // test için
  };

  // web sürümünde masaüstü indirme bağlantısı
  if (!isNative) addEventListener('DOMContentLoaded', () => { const a = document.getElementById('dl'); if (a) a.hidden = false; });

  // çevrimdışı çalışma (yalnızca https / localhost üzerinden açılınca)
  if (!isNative && 'serviceWorker' in navigator && /^https:|^http:\/\/localhost|^http:\/\/127\./.test(location.href)) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
