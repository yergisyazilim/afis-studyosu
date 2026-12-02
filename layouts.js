/* Afiş düzenleri, varsayılan veriler ve HTML üretimi.
   Metin biçimi:  [[...]] = doldurulacak alan (kesikli çizgi),  **...** = vurgulu,  yeni satır = alt satır */
(function () {
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const fmt = (s) => esc(s)
    .replace(/\[\[(.*?)\]\]/g, '<span class="ph">$1</span>')
    .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
    .replace(/\n/g, '<br>');

  const COLOR_LABELS = { p: 'Ana renk', a: 'Vurgu (altın vb.)', s: 'İkincil vurgu', bg: 'Zemin', t: 'Yazı rengi', h: 'Öne çıkan / rozet' };
  const FOCUS = { xMidYMax: 'Orta-alt', xMidYMid: 'Orta', xMinYMax: 'Sol-alt', xMaxYMax: 'Sağ-alt', xMidYMin: 'Orta-üst' };
  const FOCUS_CSS = { xMidYMax: 'center bottom', xMidYMid: 'center center', xMinYMax: 'left bottom', xMaxYMax: 'right bottom', xMidYMin: 'center top' };

  const LAYOUTS = {
    'rk-arch':   { name: 'Krem — Yuvarlak kemer + etiketler', scenes: 1, items: 'Etiketler (her satıra bir; ortadaki dolu görünür)', fields: ['topTag', 'kicker', 'title1', 'title2', 'titleSize', 'seal', 'items', 'info', 'phone', 'web'] },
    'rk-route':  { name: 'Krem — Kâse görsel + güzergâh', scenes: 1, items: 'Güzergâh durakları (her satıra bir, en fazla 7)', fields: ['topTag', 'kicker', 'title1', 'title2', 'titleSize', 'subtitle', 'seal', 'items', 'info', 'phone', 'web'] },
    'mh-arch':   { name: 'Koyu — Sivri kemer + desen', scenes: 1, items: 'Öne çıkan yerler (her satıra bir)', fields: ['kicker', 'title1', 'title2', 'titleSize', 'subtitle', 'seal', 'items', 'info', 'phone'] },
    'mh-hero':   { name: 'Koyu — Tam genişlik manşet', scenes: 1, items: 'Gezilecek yerler: her satıra "ŞEHİR | Yer adı"', fields: ['title1', 'title2', 'titleSize', 'seal', 'items', 'info', 'phone', 'web'] },
    'ob-circles':{ name: 'Açık — Üç daire', scenes: 3, items: 'Özellikler (her satıra bir, 4 adet ideal)', fields: ['season', 'kicker', 'title1', 'title2', 'titleSize', 'subtitle', 'leadPos', 'seal', 'items', 'info', 'button', 'phone', 'web'] },
  };

  const FIELD_LABELS = {
    topTag: 'Üst bant yazısı', kicker: 'Üst başlık (küçük, aralıklı)', title1: 'Başlık', title2: 'Başlık 2. kısım',
    titleSize: 'Başlık boyutu (px)', subtitle: 'Alt yazı', season: 'Sezon etiketi', button: 'Buton yazısı',
    phone: 'Telefon', web: 'Web adresi', leadPos: 'Alt yazı konumu',
  };

  /* ---------------- varsayılan veriler ---------------- */
  const sc = (art, palette, focus = 'xMidYMax') => ({ kind: 'art', art, palette, focus, photo: null });
  const seal = () => ({ show: true, n1: '[[00]]', l1: 'GECE', n2: '[[00]]', l2: 'GÜN' });
  const info3 = (mid, midV, cur = '₺') => [{ label: 'TARİH', value: '[[GG–GG Ay YYYY]]' }, { label: mid, value: midV }, { label: 'FİYAT', value: `[[${cur} _____]]` }];
  const PHONE = '[[0 (5__) ___ __ __]]';

  function defaults() {
    return {
      version: 1,
      partner: { name: 'HÜDÂYİM', sub: 'HÜDÂYİ MEZUNLAR DERNEĞİ', icon: 'assets/hudayim-icon.svg' },
      brands: [
        { id: 'rk', name: 'RK Turizm', logo: 'assets/rk-logo.svg', logoWhite: true, colors: { p: '#0f4f4b', a: '#b8935a', s: '#d8b87e', bg: '#f6f1e6', t: '#1d1d1b', h: '#0f4f4b' } },
        { id: 'mh', name: 'Mihmandar Tour', logo: 'assets/mihmandar-logo.png', logoWhite: false, colors: { p: '#143a1f', a: '#c9a24f', s: '#e2bf6a', bg: '#143a1f', t: '#f6ecd2', h: '#245c33' } },
        { id: 'ob', name: 'OBA', logo: 'assets/oba-logo-kirpik.svg', logoWhite: false, colors: { p: '#0d4f6b', a: '#17a9b8', s: '#3d6b7d', bg: '#f7fbfc', t: '#0d4f6b', h: '#f2b400' } },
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

  const FAMILY = { 'rk-arch': 'L-rk', 'rk-route': 'L-rk', 'mh-arch': 'L-mh', 'mh-hero': 'L-mh', 'ob-circles': 'L-ob' };

  /* ---------------- taşınabilir öğeler ----------------
     Her öğe bir anahtar (data-el) alır; afişin "tf" alanında o anahtara ait
     kaydırma (x,y px), boyut (s), açı (r), saydamlık (o), katman (z) ve gizleme (hide) tutulur. */
  const EL_NAMES = {
    top: 'Logo ve üst bant', img: 'Logo', tag: 'Üst bant yazısı', stripe: 'Şerit', 'arch-line': 'Kemer çizgisi',
    arch: 'Görsel (kemer)', bowl: 'Görsel (kâse)', win: 'Görsel (pencere)', hero: 'Görsel (manşet)', circle: 'Görsel (daire)',
    seal: 'Rozet', sticker: 'Rozet', chips: 'Etiketler', info: 'Bilgi kutuları', foot: 'Alt bilgi (tümü)', c: 'İletişim',
    btn: 'Buton', hud: 'Ortak logo plaketi', route: 'Güzergâh', frame: 'Çerçeve', logo: 'Logo', list: 'Liste',
    fade: 'Geçiş gölgesi', places: 'Gezilecek yerler', ring: 'Süs dairesi', 'logo-box': 'Logo', pill: 'Sezon etiketi',
    lead: 'Alt yazı', checks: 'Özellikler', pattern: 'Desen', title: 'Başlık', svg: 'Süs çizgisi',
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
    tpl.innerHTML = `<div class="poster ${FAMILY[p.layout]}" style="${vars}">${RENDER[p.layout](p, b, state)}</div>`;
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

  window.TurLayouts = { LAYOUTS, FIELD_LABELS, COLOR_LABELS, FOCUS, FONTS, defaults, renderPoster, renderPosterEl, applyTf };
})();
