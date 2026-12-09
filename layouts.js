/* Afiş düzenleri, varsayılan veriler ve HTML üretimi.
   Metin biçimi:  [[...]] = doldurulacak alan (kesikli çizgi),  **...** = vurgulu,  yeni satır = alt satır */
(function () {
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const fmt = (s) => esc(s)
    .replace(/\[\[(.*?)\]\]/g, '<span class="ph">$1</span>')
    .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
    .replace(/\n/g, '<br>');

  const COLOR_LABELS = { p: 'Ana renk', a: 'Vurgu (altın vb.)', s: 'İkincil vurgu', bg: 'Zemin', t: 'Yazı rengi', h: 'Öne çıkan / rozet', y: 'Kare afiş vurgu yazısı' };
  const FOCUS = { xMidYMax: 'Orta-alt', xMidYMid: 'Orta', xMinYMax: 'Sol-alt', xMaxYMax: 'Sağ-alt', xMidYMin: 'Orta-üst' };
  const FOCUS_CSS = { xMidYMax: 'center bottom', xMidYMid: 'center center', xMinYMax: 'left bottom', xMaxYMax: 'right bottom', xMidYMin: 'center top' };

  const LAYOUTS = {
    'rk-arch':   { name: 'Krem — Yuvarlak kemer + etiketler', scenes: 1, items: 'Etiketler (her satıra bir; ortadaki dolu görünür)', fields: ['topTag', 'kicker', 'title1', 'title2', 'titleSize', 'seal', 'items', 'info', 'phone', 'web'] },
    'rk-route':  { name: 'Krem — Kâse görsel + güzergâh', scenes: 1, items: 'Güzergâh durakları (her satıra bir, en fazla 7)', fields: ['topTag', 'kicker', 'title1', 'title2', 'titleSize', 'subtitle', 'seal', 'items', 'info', 'phone', 'web'] },
    'mh-arch':   { name: 'Koyu — Sivri kemer + desen', scenes: 1, items: 'Öne çıkan yerler (her satıra bir)', fields: ['kicker', 'title1', 'title2', 'titleSize', 'subtitle', 'seal', 'items', 'info', 'phone'] },
    'mh-hero':   { name: 'Koyu — Tam genişlik manşet', scenes: 1, items: 'Gezilecek yerler: her satıra "ŞEHİR | Yer adı"', fields: ['title1', 'title2', 'titleSize', 'seal', 'items', 'info', 'phone', 'web'] },
    'sq-firmalar': { name: 'Kare — firmalar kolajı (1080×1080)', size: [1080, 1080], scenes: 4, fields: ['title1', 'title2', 'titleSize', 'phone', 'web'] },
    'sq-tek':    { name: 'Kare — tek görsel (1080×1080)', size: [1080, 1080], scenes: 1, fields: ['title1', 'title2', 'titleSize', 'highlight', 'hlSize', 'phone', 'web'] },
    'sq-ikili':  { name: 'Kare — 2 görsel (1080×1080)', size: [1080, 1080], scenes: 2, fields: ['title1', 'title2', 'titleSize', 'highlight', 'hlSize', 'phone', 'web'] },
    'sq-kolaj':  { name: 'Kare — 4\'lü kolaj (1080×1080)', size: [1080, 1080], scenes: 4, fields: ['title1', 'title2', 'titleSize', 'highlight', 'hlSize', 'phone', 'web'] },
    'ob-circles':{ name: 'Açık — Üç daire', scenes: 3, items: 'Özellikler (her satıra bir, 4 adet ideal)', fields: ['season', 'kicker', 'title1', 'title2', 'titleSize', 'subtitle', 'leadPos', 'seal', 'items', 'info', 'button', 'phone', 'web'] },
  };

  const FIELD_LABELS = {
    topTag: 'Üst bant yazısı', kicker: 'Üst başlık (küçük, aralıklı)', title1: 'Başlık', title2: 'Başlık 2. kısım',
    titleSize: 'Başlık boyutu (px)', subtitle: 'Alt yazı', season: 'Sezon etiketi', button: 'Buton yazısı',
    phone: 'Telefon', web: 'Web adresi', leadPos: 'Alt yazı konumu',
    highlight: 'Büyük vurgu yazısı', hlSize: 'Vurgu yazısı boyutu (px)',
  };

  /* ---------------- varsayılan veriler ---------------- */
  const sc = (art, palette, focus = 'xMidYMax') => ({ kind: 'art', art, palette, focus, photo: null });
  const seal = () => ({ show: true, n1: '[[00]]', l1: 'GECE', n2: '[[00]]', l2: 'GÜN' });
  const info3 = (mid, midV, cur = '₺') => [{ label: 'TARİH', value: '[[GG–GG Ay YYYY]]' }, { label: mid, value: midV }, { label: 'FİYAT', value: `[[${cur} _____]]` }];
  const PHONE = '[[0 (5__) ___ __ __]]';

  /* ---- kare kolaj: turlar, fotoğraflar ve ayrıntı kırpımları ----
     Her tur: fotoğraf (boyutuyla), ana görsel ve 3 ayrıntı için odak noktası (u,v: 0–1) ve yakınlık (z). */
  const TOURS = {
    umre: { name: 'Umre', title2: 'Umre Gönül Seferi', hl: 'Mekke & Medine', hlSize: 78, photo: 'assets/foto/umre.webp', w: 700, h: 450,
      main: [0.55, 0.55, 1], det: [[0.76, 0.58, 1.7], [0.42, 0.52, 1.9], [0.37, 0.42, 1.45]] },
    kudus: { name: 'Kudüs', title2: 'Kudüs Gönül Seferi', hl: 'Mescid-i Aksâ', hlSize: 78, photo: 'assets/foto/kudus.webp', w: 640, h: 480,
      main: [0.6, 0.5, 1], det: [[0.72, 0.42, 1.7], [0.1, 0.4, 1.8], [0.5, 0.86, 1.5]] },
    kibris: { name: 'Kıbrıs', title2: 'Kıbrıs Gönül Seferi', hl: 'Girne · Lefkoşa · Mağusa', hlSize: 58, photo: 'assets/foto/kibris.webp', w: 1500, h: 1000,
      main: [0.45, 0.5, 1], det: [[0.33, 0.4, 2], [0.74, 0.5, 2.2], [0.3, 0.72, 2]] },
    balkan: { name: 'Balkanlar', title2: 'Balkanlar Gönül Seferi', hl: 'Bosna · Mostar', hlSize: 70, photo: 'assets/foto/balkanlar.jpg', w: 370, h: 370,
      main: [0.5, 0.45, 1], det: [[0.5, 0.32, 1.35], [0.1, 0.25, 1.4], [0.5, 0.8, 1.3]] },
    ozbek: { name: 'Özbekistan', title2: 'Özbekistan Gönül Seferi', hl: 'Semerkant · Buhara', hlSize: 66, photo: 'assets/foto/ozbekistan.webp', w: 850, h: 480,
      main: [0.5, 0.45, 1], det: [[0.5, 0.6, 1.7], [0.1, 0.5, 1.7], [0.86, 0.45, 1.7]] },
  };
  // kolaj kutuları (afiş px): ana görsel ve sağdaki 3 ayrıntı
  const TILES = [[50, 390, 560, 480], [630, 390, 400, 152], [630, 554, 400, 152], [630, 718, 400, 152]];
  // iki görselli düzen: yan yana iki eşit kutu (Kığılı örneği gibi)
  const TILES2 = [[50, 396, 480, 440], [550, 396, 480, 440]];
  // tek görselli düzen: geniş tek kutu
  const TILES1 = [[50, 392, 980, 470]];
  // firmalar kolajı: 2×2 ızgara, her kutuda bir firmanın turu
  // firmalar kolajı: turlar ve firmalar birbirinden bağımsız — üstte 4 tur fotoğrafı, altta firma logoları şeridi
  const TILES4 = [[50, 336, 482, 232], [548, 336, 482, 232], [50, 584, 482, 232], [548, 584, 482, 232]];
  const FIRMS = ['ob', 'mh', 'kd', 'kn'];
  const FIRM_TOURS = [['umre', 'Umre'], ['kudus', 'Kudüs'], ['ozbek', 'Özbekistan'], ['kibris', 'Kıbrıs']];
  function firmsPoster() {
    return { id: 'q-firmalar', brandId: 'ob', name: 'Kare · Firmalar kolajı', layout: 'sq-firmalar', partner: true,
      title1: 'Hüdâyi Mezunlarına Özel', title2: 'Umre ve Gönül Seferleri', titleSize: 58, stripTitle: 'Anlaşmalı Tur Firmalarımız',
      phone: '0552 672 34 34', web: 'www.hudayim.org.tr', seal: seal(), items: [], info: [],
      firms: FIRMS.slice(), labels: FIRM_TOURS.map(([, l]) => l),
      scenes: FIRM_TOURS.map(([t], i) => focusScene(TOURS[t], i, TOURS[t].main, TILES4)) };
  }
  // odak noktasını kutunun ortasına getiren zoom/ox/oy. Görsel kutuya object-fit: cover ile oturur;
  // kutunun dışında kalan kısım kırpıldığı için kaydırma kutu kenarını aşmayacak şekilde sınırlanır.
  function focusScene(t, i, [u, v, z], tiles = TILES) {
    const [, , TW, TH] = tiles[i], k = Math.max(TW / t.w, TH / t.h), RW = t.w * k, RH = t.h * k;
    const lim = (x, max) => Math.max(-max, Math.min(max, x));
    const ox = lim(-z * (u - 0.5) * RW, (z - 1) * TW / 2), oy = lim(-z * (v - 0.5) * RH, (z - 1) * TH / 2);
    return { kind: 'photo', art: 'kaaba', palette: 'rk', focus: 'xMidYMid', photo: t.photo, zoom: z, ox: Math.round(ox / TW * 1000) / 10, oy: Math.round(oy / TH * 1000) / 10 };
  }
  const SQ_BRANDS = [
    { id: 'kd', name: 'Kadem Turizm', logo: 'assets/kadem-logo.svg', logoWhite: false, colors: { p: '#2a1c0c', a: '#b8862b', s: '#e0b85a', bg: '#f7f2e8', t: '#1d1d1b', h: '#b8862b', y: '#ffd15a' } },
    { id: 'kn', name: 'Katre Nur Turizm', logo: 'assets/katrenur-logo.svg', logoWhite: false, colors: { p: '#1f2326', a: '#8c7348', s: '#c9a96a', bg: '#f6f4ef', t: '#1d1d1b', h: '#8c7348', y: '#f3c74f' } },
  ];
  const Y_DEFAULT = { rk: '#f5c518', mh: '#f2c94c', ob: '#f2b400' };
  // firma başına 4 tur
  const SQ_PLAN = { rk: ['umre', 'kudus', 'kibris', 'balkan'], mh: ['umre', 'kudus', 'kibris', 'ozbek'], ob: ['umre', 'kudus', 'kibris', 'balkan'], kd: ['umre', 'kudus', 'kibris', 'ozbek'], kn: ['umre', 'kudus', 'kibris', 'balkan'] };
  function squarePosters() {
    const out = [];
    for (const [bid, tours] of Object.entries(SQ_PLAN)) for (const key of tours) {
      const t = TOURS[key];
      out.push({ id: `q-${bid}-${key}`, brandId: bid, name: `Kare · ${t.name}`, layout: 'sq-tek', partner: true,
        title1: 'Hüdâyi Mezunlarına Özel İndirimli', title2: t.title2, titleSize: 58, highlight: '', hlSize: t.hlSize,
        phone: '0552 672 34 34', web: 'www.hudayim.org.tr', seal: seal(), items: [], info: [],
        // 1. görsel: turun fotoğrafı; 2. görsel: aynı fotoğraftan en belirgin yerin yakın planı
        scenes: [focusScene(t, 0, t.main, TILES1)] });
    }
    return out;
  }
  // eski kayıtları yeni sürüme taşır (yeni firmalar, kare afişler, yeni OBA logosu)
  function migrate(st) {
    if ((st.version || 1) >= 2) return migrate3(st);
    for (const b of st.brands) if (Y_DEFAULT[b.id] && !b.colors.y) b.colors.y = Y_DEFAULT[b.id];
    const ob = st.brands.find((b) => b.id === 'ob'); if (ob && ob.logo === 'assets/oba-logo-kirpik.svg') ob.logo = 'assets/oba-logo-yeni.svg';
    for (const b of SQ_BRANDS) if (!st.brands.some((x) => x.id === b.id)) st.brands.push(JSON.parse(JSON.stringify(b)));
    for (const p of squarePosters()) if (!st.posters.some((x) => x.id === p.id) && st.brands.some((b) => b.id === p.brandId)) st.posters.push(p);
    st.version = 2;
    return migrate(st);
  }
  function migrate3(st) {
    if ((st.version || 1) >= 3) return migrate4(st);
    if (!st.posters.some((x) => x.id === 'q-firmalar')) st.posters.push(firmsPoster());
    st.version = 3;
    return migrate4(st);
  }
  // "Hüdâyim Mezunlarına" → "Hüdâyi Mezunlarına" (kare afişlerin başlığı)
  function migrate4(st) {
    if ((st.version || 1) >= 4) return st;
    for (const p of st.posters) if (p.title1 === 'Hüdâyim Mezunlarına Özel') p.title1 = 'Hüdâyi Mezunlarına Özel';
    st.version = 4;
    return migrate5(st);
  }
  // kare tur afişleri: "… İndirimli" ve "… Gönül Seferi" başlıkları
  function migrate5(st) {
    if ((st.version || 1) >= 5) return st;
    const OLD2 = {"umre":"Umre Programı","kudus":"Kudüs-ü Şerif Turu","kibris":"Kıbrıs Kültür Turu","balkan":"Balkanlar Turu","ozbek":"Özbekistan Turu"}, NEW2 = {"umre":"Umre Gönül Seferi","kudus":"Kudüs Gönül Seferi","kibris":"Kıbrıs Gönül Seferi","balkan":"Balkanlar Gönül Seferi","ozbek":"Özbekistan Gönül Seferi"};
    for (const p of st.posters) {
      const m = /^q-[a-z]+-([a-z]+)$/.exec(p.id || ''); if (!m || !OLD2[m[1]]) continue;
      if (p.title1 === 'Hüdâyi Mezunlarına Özel') { p.title1 = 'Hüdâyi Mezunlarına Özel İndirimli'; if (p.titleSize === 66) p.titleSize = 58; }
      if (p.title2 === OLD2[m[1]]) p.title2 = NEW2[m[1]];
    }
    st.version = 5;
    return st;
  }

  function defaults() {
    return {
      version: 5,
      partner: { name: 'HÜDÂYİM', sub: 'HÜDÂYİ MEZUNLAR DERNEĞİ', icon: 'assets/hudayim-icon.svg' },
      brands: [
        { id: 'rk', name: 'RK Turizm', logo: 'assets/rk-logo.svg', logoWhite: true, colors: { p: '#0f4f4b', a: '#b8935a', s: '#d8b87e', bg: '#f6f1e6', t: '#1d1d1b', h: '#0f4f4b', y: '#f5c518' } },
        { id: 'mh', name: 'Mihmandar Tour', logo: 'assets/mihmandar-logo.png', logoWhite: false, colors: { p: '#143a1f', a: '#c9a24f', s: '#e2bf6a', bg: '#143a1f', t: '#f6ecd2', h: '#245c33', y: '#f2c94c' } },
        { id: 'ob', name: 'OBA', logo: 'assets/oba-logo-yeni.svg', logoWhite: false, colors: { p: '#0d4f6b', a: '#17a9b8', s: '#3d6b7d', bg: '#f7fbfc', t: '#0d4f6b', h: '#f2b400', y: '#f2b400' } },
        ...SQ_BRANDS.map((b) => JSON.parse(JSON.stringify(b))),
      ],
      posters: [
        { id: 'p1', brandId: 'rk', name: 'Umre', layout: 'rk-arch', partner: true, topTag: 'UMRE\nORGANİZASYONU', kicker: 'RESUL KEPİL REHBERLİĞİNDE', title1: 'Umre', title2: 'Programı', titleSize: 150, subtitle: '', seal: seal(), items: ['Ekonomik', 'Gümüş', 'Altın'], info: info3('KONAKLAMA', 'Mekke · Medine'), phone: PHONE, web: 'rkturizm.com', scenes: [sc('kaaba', 'rk')] },
        { id: 'p2', brandId: 'rk', name: 'Siyer Umresi', layout: 'rk-route', partner: true, topTag: 'SİYER ANLATIMI\nEŞLİĞİNDE', kicker: "EFENDİMİZ'İN (S.A.V.) İZİNDE", title1: 'Siyer', title2: 'Umresi', titleSize: 150, subtitle: "Mekke ve Medine'yi, yaşanan hadiselerin anlatımıyla gezin.", seal: seal(), items: ['Mekke', 'Hira', 'Sevr', 'Bedir', 'Uhud', 'Medine'], info: info3('REHBER', 'Resul Kepil'), phone: PHONE, web: 'rkturizm.com', scenes: [sc('medina', 'rk')] },
        { id: 'p3', brandId: 'mh', name: 'Umre', layout: 'mh-arch', partner: true, kicker: 'HAREMEYN-İ ŞERİFEYN', title1: 'Umre', title2: 'Programı', titleSize: 128, subtitle: "Mekke ve Medine'de **huzurlu bir ibadet**", seal: seal(), items: ['Mescid-i Haram', 'Mescid-i Nebevî', 'Kuba', 'Uhud'], info: info3('KONAKLAMA', 'Mekke · Medine', '$'), phone: PHONE, web: '', scenes: [sc('kaaba', 'mihmandar')] },
        { id: 'p4', brandId: 'mh', name: 'Hac', layout: 'mh-arch', partner: true, kicker: 'ÖMÜRDE BİR KEZ', title1: 'Hac', title2: 'Programı', titleSize: 140, subtitle: "Arafat, Müzdelife ve Mina'da **rehberli ibadet**", seal: seal(), items: ['Arafat', 'Müzdelife', 'Mina', 'Mekke', 'Medine'], info: info3('KONAKLAMA', 'Mekke · Medine', '$'), phone: PHONE, web: '', scenes: [sc('arafat', 'mihmandar')] },
        { id: 'p5', brandId: 'mh', name: 'Kudüs-ü Şerif', layout: 'mh-arch', partner: true, kicker: "MESCİD-İ AKSÂ'YA", title1: 'Kudüs-ü Şerif', title2: '', titleSize: 124, subtitle: 'İlk kıblemize **manevi yolculuk**', seal: seal(), items: ['Mescid-i Aksâ', "Kubbetü's-Sahra", 'Halilürrahman', 'Eski Kudüs'], info: [{ label: 'TARİH', value: '[[GG–GG Ay YYYY]]' }, { label: 'KALKIŞ', value: '[[Şehir]]' }, { label: 'FİYAT', value: '[[$ _____]]' }], phone: PHONE, web: '', scenes: [sc('aqsa', 'mihmandar')] },
        { id: 'p6', brandId: 'mh', name: 'Kıbrıs', layout: 'mh-hero', partner: true, kicker: '', title1: 'KIBRIS', title2: 'Kültür ve Maneviyat Seferi', titleSize: 210, subtitle: '', seal: seal(), items: ['LEFKOŞA | Selimiye Camii', 'GİRNE | Girne Kalesi', 'MAĞUSA | Lala Mustafa Paşa', 'LARNAKA | Hala Sultan Tekkesi'], info: [{ label: '1. TARİH', value: '[[GG–GG Ay YYYY]]' }, { label: '2. TARİH', value: '[[GG–GG Ay YYYY]]' }, { label: 'FİYAT', value: '[[₺ _____]]' }], phone: PHONE, web: 'www.hudayim.org', scenes: [sc('cyprus', 'kibris', 'xMidYMid')] },
        { id: 'p7', brandId: 'ob', name: 'Umre', layout: 'ob-circles', partner: true, season: 'SEZON [[____]]', kicker: 'MANEVİ REHBERİNİZ', title1: 'UMRE', title2: 'Programı', titleSize: 200, subtitle: 'Uygun fiyat, güvenilir organizasyon.', leadPos: 'right', seal: seal(), items: ['Rehber eşliğinde ziyaretler', 'Uçak + transfer dahil', 'Mekke & Medine konaklama', 'Vize işlemleri'], info: info3('PROGRAM', '[[Ekonomik / Konfor]]', '$'), button: 'Rezervasyon', phone: PHONE, web: '[[www.________.com]]', scenes: [sc('kaaba', 'oba', 'xMinYMax'), sc('kaaba', 'oba'), sc('medina', 'oba')] },
        { id: 'p8', brandId: 'ob', name: 'Hac', layout: 'ob-circles', partner: true, season: 'SEZON [[____]]', kicker: 'PLANLI DÖNEMLER', title1: 'HAC', title2: 'Programı', titleSize: 200, subtitle: 'Kategori bazlı programlarla ömürlük ibadete hazırlık.', leadPos: 'right', seal: seal(), items: ['Hac öncesi eğitim seminerleri', 'Arafat & Mina çadırları', 'Tecrübeli din görevlisi', 'Mekke & Medine konaklama'], info: info3('KATEGORİ', '[[A / B / C]]', '$'), button: 'Rezervasyon', phone: PHONE, web: '[[www.________.com]]', scenes: [sc('kaaba', 'oba', 'xMinYMax'), sc('arafat', 'oba'), sc('medina', 'oba')] },
        { id: 'p9', brandId: 'ob', name: 'Yurt Dışı Kültür Turu', layout: 'ob-circles', partner: true, season: 'SEZON [[____]]', kicker: 'SEÇİLİ KÜLTÜR ROTALARI', title1: 'YURT DIŞI', title2: 'Kültür Turu', titleSize: 128, subtitle: 'Tarih, medeniyet ve manevi mirasın izinde grup programları.', leadPos: 'below', seal: seal(), items: ['Profesyonel rehberlik', 'Uçak + otel + transfer', 'Tarihi ve manevi mekânlar', 'Küçük, seçkin gruplar'], info: info3('ROTA', '[[Ülke / Şehirler]]', '$'), button: 'Rezervasyon', phone: PHONE, web: '[[www.________.com]]', scenes: [sc('cyprus', 'oba', 'xMinYMax'), sc('culture', 'oba'), sc('aqsa', 'oba')] },
        ...squarePosters(),
        firmsPoster(),
      ],
    };
  }

  /* ---------------- parçalar ---------------- */
  function scene(p, i) {
    const s = p.scenes[i] || p.scenes[0];
    if (s.kind === 'photo' && s.photo) return `<img src="${s.photo}" style="object-position:${FOCUS_CSS[s.focus] || 'center'}">`;
    return window.TurArt.svg(s.art, s.palette, s.focus);
  }
  // görsel kutusu: çerçeve içinde yakınlaştırma (zoom) ve kaydırma (ox/oy, %)
  function sceneBox(p, i) {
    const s = p.scenes[i] || p.scenes[0];
    const z = s.zoom || 1, ox = s.ox || 0, oy = s.oy || 0;
    const st = z !== 1 || ox || oy ? ` style="--zt:translate(${ox}%,${oy}%) scale(${z})"` : '';
    return `<div class="scene" data-scene="${i}"${st}>${scene(p, i)}</div>`;
  }
  const sealHtml = (p, cls, style) => p.seal && p.seal.show
    ? `<div class="abs ${cls}" style="${style}"><b>${fmt(p.seal.n1)}</b><em>${fmt(p.seal.l1)}</em><b style="margin-top:6px">${fmt(p.seal.n2)}</b><em>${fmt(p.seal.l2)}</em></div>` : '';
  const partnerHtml = (p, st) => p.partner && st.partner
    ? `<div class="hud"><img src="${st.partner.icon}"><div><b>${esc(st.partner.name)}</b><small>${esc(st.partner.sub)}</small></div></div>` : '';
  const infoHtml = (p, style) => `<div class="abs info" style="${style}">${(p.info || []).map(x => `<div><small>${fmt(x.label)}</small><strong>${fmt(x.value)}</strong></div>`).join('')}</div>`;
  const title = (p) => `${fmt(p.title1)}${p.title2 ? ` <i>${fmt(p.title2)}</i>` : ''}`;
  const PATTERN = `<svg class="abs pattern" width="1080" height="1440"><defs><pattern id="st" width="90" height="90" patternUnits="userSpaceOnUse"><g fill="none" stroke="var(--a)" stroke-width="2"><rect x="25" y="25" width="40" height="40"/><rect x="25" y="25" width="40" height="40" transform="rotate(45 45 45)"/><circle cx="45" cy="45" r="8"/></g><path d="M0 0 L90 90 M90 0 L0 90" stroke="var(--a)" stroke-width=".6"/></pattern></defs><rect width="1080" height="1440" fill="url(#st)"/></svg>`;

  const RENDER = {
    'rk-arch'(p, b, st) {
      return `<div class="abs top"><img class="${b.logoWhite ? 'white-logo' : ''}" src="${b.logo}"><div class="tag">${fmt(p.topTag)}</div></div>
        <div class="abs stripe"></div><div class="abs arch-line"></div>
        <div class="abs arch">${sceneBox(p, 0)}</div>
        ${sealHtml(p, 'seal', 'left:66px;top:690px')}
        <div class="abs" style="left:0;right:0;top:880px;text-align:center"><div class="kicker">${fmt(p.kicker)}</div><h1 style="font-size:${p.titleSize}px;margin-top:6px">${title(p)}</h1></div>
        <div class="abs chips" style="left:0;right:0;top:1078px">${p.items.map(x => `<span class="chip">${fmt(x)}</span>`).join('')}</div>
        ${infoHtml(p, 'left:70px;right:70px;top:1162px')}
        <div class="abs foot"><div class="c"><small>BİLGİ &amp; KAYIT</small><strong>${fmt(p.phone)}</strong></div>${p.web ? `<div class="c"><small>WEB</small><strong>${fmt(p.web)}</strong></div>` : ''}${partnerHtml(p, st)}</div>`;
    },
    'rk-route'(p, b, st) {
      return `<div class="abs top"><img class="${b.logoWhite ? 'white-logo' : ''}" src="${b.logo}"><div class="tag">${fmt(p.topTag)}</div></div>
        <div class="abs stripe"></div>
        <div class="abs" style="left:0;right:0;top:186px;text-align:center"><div class="kicker">${fmt(p.kicker)}</div><h1 style="font-size:${p.titleSize}px;margin-top:4px">${title(p)}</h1><p class="subtitle">${fmt(p.subtitle)}</p></div>
        <div class="abs bowl">${sceneBox(p, 0)}</div>
        ${sealHtml(p, 'seal', 'right:60px;top:410px')}
        <div class="abs route" style="left:70px;width:940px;top:1062px">${p.items.slice(0, 7).map(x => `<div>${fmt(x)}</div>`).join('')}</div>
        ${infoHtml(p, 'left:70px;right:70px;top:1170px')}
        <div class="abs foot"><div class="c"><small>BİLGİ &amp; KAYIT</small><strong>${fmt(p.phone)}</strong></div>${p.web ? `<div class="c"><small>WEB</small><strong>${fmt(p.web)}</strong></div>` : ''}${partnerHtml(p, st)}</div>`;
    },
    'mh-arch'(p, b, st) {
      return `${PATTERN}<div class="abs frame"></div>
        <div class="abs logo"><img src="${b.logo}"></div>
        <div class="abs" style="left:0;right:0;top:222px;text-align:center"><div class="kicker">${fmt(p.kicker)}</div><h1 style="font-size:${p.titleSize}px;margin-top:8px">${title(p)}</h1><div class="sub" style="margin-top:10px">${fmt(p.subtitle)}</div></div>
        <div class="abs win">${sceneBox(p, 0)}</div>
        <svg class="abs" style="left:130px;top:460px" width="820" height="590"><path d="M10 580 V290 C10 155 260 78 410 10 C560 78 810 155 810 290 V580" fill="none" stroke="var(--a)" stroke-width="4"/></svg>
        ${sealHtml(p, 'seal', 'left:72px;top:840px')}
        <div class="abs list" style="left:80px;right:80px;top:1070px">${p.items.map(x => `<span>${fmt(x)}</span>`).join('')}</div>
        ${infoHtml(p, 'left:80px;right:80px;top:1146px')}
        <div class="abs foot"><div class="c"><small>BİLGİ &amp; KAYIT</small>${fmt(p.phone)}</div>${partnerHtml(p, st)}</div>`;
    },
    'mh-hero'(p, b, st) {
      return `${PATTERN}<div class="abs hero">${sceneBox(p, 0)}</div><div class="abs fade"></div><div class="abs frame"></div>
        <div class="abs logo"><img src="${b.logo}"></div>
        <div class="abs" style="left:0;right:0;top:640px;text-align:center"><h1 style="font-size:${p.titleSize}px;letter-spacing:.06em;line-height:1">${fmt(p.title1)}</h1><div class="script" style="margin-top:-10px">${fmt(p.title2)}</div></div>
        ${sealHtml(p, 'seal', 'right:64px;top:400px')}
        <div class="abs places" style="left:80px;right:80px;top:990px">${p.items.map(x => { const [a, c] = String(x).split('|'); return `<div>${c !== undefined ? `<small>${fmt(a.trim())}</small>${fmt(c.trim())}` : fmt(a)}</div>`; }).join('')}</div>
        ${infoHtml(p, 'left:80px;right:80px;top:1100px')}
        <div class="abs foot" style="justify-content:center">${partnerHtml(p, st)}<div class="c" style="text-align:center"><small>BİLGİ &amp; KAYIT</small>${fmt(p.phone)}${p.web ? `<small style="margin-top:6px">${fmt(p.web)}</small>` : ''}</div></div>`;
    },
    'sq-firmalar'(p, b, st) {
      const cell = (i) => {
        const [x, y, w, h] = TILES4[i], lbl = (p.labels || [])[i] || '';
        return `<div class="abs tile" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${sceneBox(p, i)}${lbl ? `<div class="cap">${fmt(lbl)}</div>` : ''}</div>`;
      };
      const firms = (p.firms || []).map((id) => st.brands.find((z) => z.id === id)).filter(Boolean);
      const fw = 230, gap = firms.length > 1 ? (980 - fw * firms.length) / (firms.length - 1) : 0;
      const strip = `<div class="abs sq-strip">${fmt(p.stripTitle || '')}</div>` + firms.map((f, i) => `<div class="abs sq-firm" style="left:${50 + i * (fw + gap)}px"><img src="${f.logo}"></div>`).join('');
      const hud = p.partner && st.partner ? `<div class="abs sq-hud"><img src="${st.partner.logoWhite || 'assets/hudayim-beyaz.svg'}"></div>` : '';
      return `<div class="abs sq-top"></div><div class="abs sq-bottom"></div>${hud}
        <div class="abs sq-title"><h1 style="font-size:${p.titleSize}px">${fmt(p.title1)}${p.title2 ? `<br>${fmt(p.title2)}` : ''}</h1></div>
        ${[0, 1, 2, 3].map(cell).join('')}${strip}
        ${p.web ? `<div class="abs sq-web">${fmt(p.web)}</div>` : ''}${p.phone ? `<div class="abs sq-phone">${fmt(p.phone)}</div>` : ''}`;
    },
    'sq-tek'(p, b, st) { return RENDER.sqBase(p, b, st, TILES1, true); },
    'sq-ikili'(p, b, st) { return RENDER.sqBase(p, b, st, TILES2, true); },
    'sq-kolaj'(p, b, st) { return RENDER.sqBase(p, b, st, TILES, false); },
    sqBase(p, b, st, tiles, logoEach) {
      const mini = (x, y, w, h) => `<div class="abs sq-mini" style="left:${x + w - 150}px;top:${y + h - 66}px"><img src="${b.logo}"></div>`;
      const tile = (i) => { const [x, y, w, h] = tiles[i]; return `<div class="abs tile" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${sceneBox(p, i)}</div>${logoEach || i === 0 ? mini(x, y, w, h) : ''}`; };
      const hud = p.partner && st.partner ? `<div class="abs sq-hud"><img src="${st.partner.logoWhite || 'assets/hudayim-beyaz.svg'}"></div>` : '';
      return `<div class="abs sq-top"></div><div class="abs sq-bottom"></div>
        <div class="abs sq-logo"><img src="${b.logo}"></div>
        <div class="abs sq-title"><h1 style="font-size:${p.titleSize}px">${fmt(p.title1)}${p.title2 ? `<br>${fmt(p.title2)}` : ''}</h1>${p.highlight ? `<div class="hl" style="font-size:${p.hlSize || 72}px">${fmt(p.highlight)}</div>` : ''}</div>
        ${tiles.map((_, i) => tile(i)).join('')}
        ${p.web ? `<div class="abs sq-web">${fmt(p.web)}</div>` : ''}${hud}${p.phone ? `<div class="abs sq-phone">${fmt(p.phone)}</div>` : ''}`;
    },
    'ob-circles'(p, b, st) {
      const below = p.leadPos === 'below';
      return `<div class="abs ring" style="left:600px;top:-300px;width:760px;height:760px;background:var(--p);opacity:.06"></div>
        <div class="abs ring" style="left:-220px;top:900px;width:520px;height:520px;border:60px solid var(--a);opacity:.07"></div>
        <svg class="abs" style="inset:0;opacity:.5" width="1080" height="1440" fill="none" stroke="var(--a)" stroke-opacity=".18" stroke-width="1.5"><path d="M-40 300 C200 220 380 360 620 300 S980 200 1120 260"/><path d="M-40 340 C200 260 380 400 620 340 S980 240 1120 300"/><path d="M-40 380 C200 300 380 440 620 380 S980 280 1120 340"/><path d="M-40 1040 C220 980 420 1100 660 1040 S960 960 1120 1010"/><path d="M-40 1080 C220 1020 420 1140 660 1080 S960 1000 1120 1050"/></svg>
        <div class="abs logo-box"><img src="${b.logo}"></div>
        ${p.season ? `<div class="abs pill">${fmt(p.season)}</div>` : ''}
        <div class="abs" style="left:70px;top:214px"><div class="kicker">${fmt(p.kicker)}</div><h1 style="font-size:${p.titleSize}px;margin-top:14px">${fmt(p.title1)}</h1><h1 style="font-size:84px;margin-top:8px"><span>${fmt(p.title2)}</span></h1></div>
        <div class="abs lead" style="${below ? 'left:70px;top:478px;width:700px' : 'left:690px;top:300px;width:330px'}">${fmt(p.subtitle)}</div>
        <div class="abs circle" style="left:64px;top:610px;width:340px;height:340px">${sceneBox(p, 0)}</div>
        <div class="abs circle" style="left:676px;top:610px;width:340px;height:340px">${sceneBox(p, 2)}</div>
        <div class="abs circle" style="left:320px;top:570px;width:440px;height:440px">${sceneBox(p, 1)}</div>
        ${sealHtml(p, 'sticker', 'left:820px;top:480px')}
        <div class="abs checks" style="left:70px;right:70px;top:1046px">${p.items.map(x => `<div>${fmt(x)}</div>`).join('')}</div>
        ${infoHtml(p, 'left:70px;right:70px;top:1168px')}
        <div class="abs foot">${p.button ? `<div class="btn">${fmt(p.button)}</div>` : ''}<div class="c">${fmt(p.phone)}${p.web ? `<br>${fmt(p.web)}` : ''}</div>${partnerHtml(p, st)}</div>`;
    },
  };

  const FAMILY = { 'rk-arch': 'L-rk', 'rk-route': 'L-rk', 'mh-arch': 'L-mh', 'mh-hero': 'L-mh', 'ob-circles': 'L-ob', 'sq-kolaj': 'L-sq', 'sq-ikili': 'L-sq', 'sq-tek': 'L-sq', 'sq-firmalar': 'L-sq L-sqf' };
  const sizeOf = (p) => (LAYOUTS[p.layout] && LAYOUTS[p.layout].size) || [1080, 1440];

  /* ---------------- taşınabilir öğeler ----------------
     Her öğe bir anahtar (data-el) alır; afişin "tf" alanında o anahtara ait
     kaydırma (x,y px), boyut (s), açı (r), saydamlık (o), katman (z) ve gizleme (hide) tutulur. */
  const EL_NAMES = {
    top: 'Logo ve üst bant', img: 'Logo', tag: 'Üst bant yazısı', stripe: 'Şerit', 'arch-line': 'Kemer çizgisi',
    arch: 'Görsel (kemer)', bowl: 'Görsel (kâse)', win: 'Görsel (pencere)', hero: 'Görsel (manşet)', circle: 'Görsel (daire)',
    seal: 'Rozet', sticker: 'Rozet', chips: 'Etiketler', info: 'Bilgi kutuları', foot: 'Alt bilgi (tümü)', c: 'İletişim',
    btn: 'Buton', hud: 'Ortak logo plaketi', route: 'Güzergâh', frame: 'Çerçeve', logo: 'Logo', list: 'Liste',
    fade: 'Geçiş gölgesi', places: 'Gezilecek yerler', ring: 'Süs dairesi', 'logo-box': 'Logo', pill: 'Sezon etiketi',
    lead: 'Alt yazı', checks: 'Özellikler', 'sq-top': 'Üst zemin', 'sq-bottom': 'Alt zemin', 'sq-logo': 'Firma logosu', 'sq-title': 'Başlık', tile: 'Kolaj görseli', 'sq-mini': 'Görseldeki firma logosu', 'sq-web': 'Web adresi', 'sq-hud': 'Hüdâyim logosu', 'sq-phone': 'Telefon', 'sq-firm': 'Firma logosu', 'sq-strip': 'Firmalar başlığı', pattern: 'Desen', title: 'Başlık', svg: 'Süs çizgisi',
  };
  const TAG_SEL = ':scope > *, .hud, .foot > .c, .foot > .btn, .top > img, .top > .tag';
  const FONTS = { Outfit: 'Outfit', Poppins: 'Poppins', Montserrat: 'Montserrat', 'Playfair Display': 'Playfair Display', 'Cormorant Garamond': 'Cormorant Garamond', 'Great Vibes': 'Great Vibes (el yazısı)' };

  function extraHtml(x) {
    const base = `class="abs x-${x.type}" data-el="x:${x.id}" style="left:${x.left}px;top:${x.top}px;width:${x.w}px`;
    if (x.type === 'img') return `<div ${base}"><img src="${x.src}" style="display:block;width:100%"></div>`;
    return `<div ${base};font-family:'${x.font}';font-size:${x.size}px;font-weight:${x.weight};color:${x.color};text-align:${x.align};line-height:1.15${x.italic ? ';font-style:italic' : ''}">${fmt(x.text)}</div>`;
  }
  function applyTf(el, t) {
    if (!t) return;
    if (t.x || t.y) el.style.translate = `${t.x || 0}px ${t.y || 0}px`;
    if (t.s && t.s !== 1) el.style.scale = t.s;
    if (t.r) el.style.rotate = `${t.r}deg`;
    if (t.o != null && t.o !== 1) el.style.opacity = t.o;
    if (t.z) { el.style.zIndex = t.z; if (!el.classList.contains('abs')) el.style.position = 'relative'; }
    if (t.hide) el.style.display = 'none';
  }

  // Afişi DOM öğesi olarak üretir; öğeler etiketlenir ve tf uygulanır.
  function renderPosterEl(p, state) {
    const b = state.brands.find(x => x.id === p.brandId) || state.brands[0];
    const c = b.colors, vars = Object.entries(c).map(([k, v]) => `--${k}:${v}`).join(';');
    // her afişin sahne sayısı düzene göre tamamlanır
    const need = LAYOUTS[p.layout].scenes;
    while (p.scenes.length < need) p.scenes.push({ ...p.scenes[p.scenes.length - 1] });
    const tpl = document.createElement('template');
    const [W, H] = sizeOf(p);
    tpl.innerHTML = `<div class="poster ${FAMILY[p.layout]}" style="${vars};width:${W}px;height:${H}px">${RENDER[p.layout](p, b, state)}</div>`;
    const root = tpl.content.firstElementChild, counts = {}, list = [];
    for (const el of root.querySelectorAll(TAG_SEL)) {
      const cls = [...el.classList].find(k => k !== 'abs' && k !== 'white-logo');
      const sig = cls || (el.querySelector('h1') ? 'title' : el.tagName.toLowerCase());
      const n = counts[sig] = (counts[sig] ?? -1) + 1;
      const key = sig + (n ? n : '');
      el.dataset.el = key;
      list.push({ key, name: (EL_NAMES[sig] || sig) + (n ? ' ' + (n + 1) : '') });
    }
    for (const x of p.extras || []) {
      root.insertAdjacentHTML('beforeend', extraHtml(x));
      list.push({ key: 'x:' + x.id, name: x.type === 'img' ? 'Eklenen görsel' : 'Yazı: ' + String(x.text).replace(/\[\[|\]\]|\*\*/g, '').split('\n')[0].slice(0, 24) });
    }
    const tf = p.tf || {};
    for (const el of root.querySelectorAll('[data-el]')) applyTf(el, tf[el.dataset.el]);
    root._elements = list;
    return root;
  }
  const renderPoster = (p, state) => renderPosterEl(p, state).outerHTML;

  window.TurLayouts = { LAYOUTS, FIELD_LABELS, COLOR_LABELS, FOCUS, FONTS, defaults, migrate, sizeOf, renderPoster, renderPosterEl, applyTf };
})();
