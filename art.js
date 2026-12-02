/* Afiş illüstrasyonları — tamamen vektör, fotoğraf gerektirmez.
   Kullanım: <div data-scene="kaaba" data-palette="rk" data-focus="xMidYMax"></div>  */
(function () {
  let uid = 0;
  const id = (p) => `${p}${++uid}`;

  // deterministik rastgele
  function rng(seed) { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }

  const PALETTES = {
    rk:        { sky: ['#f3d9a8', '#fbf3e3'], sun: '#ffe3a3', far: '#c9b08a', mid: '#e9dcc4', dark: '#0f4f4b', gold: '#b8935a', ground: '#efe6d4', green: '#2f7d4f', sea: ['#5aa6b0', '#2f7f86'], people: '#ffffff' },
    mihmandar: { sky: ['#e9b86a', '#fbe9c2'], sun: '#fff1c4', far: '#b98f55', mid: '#f1e2c3', dark: '#173d22', gold: '#c9a24f', ground: '#f3e8cf', green: '#2f7a3a', sea: ['#4f9fb3', '#28708a'], people: '#ffffff' },
    oba:       { sky: ['#9fd8e2', '#eef9fb'], sun: '#ffffff', far: '#7fb3c4', mid: '#e3f1f4', dark: '#0d4f6b', gold: '#f2b400', ground: '#edf5f7', green: '#2f8a5a', sea: ['#2fb2c2', '#0e6f8a'], people: '#ffffff' },
    kibris:    { sky: ['#8fd0e6', '#fdf2df'], sun: '#fff4d6', far: '#9bb7c4', mid: '#f3e6cf', dark: '#173d22', gold: '#c9a24f', ground: '#efe2c8', green: '#2f7a3a', sea: ['#3bb6c9', '#13738f'], people: '#ffffff' },
  };

  /* ---------- yardımcı çizimler ---------- */
  function minaret(x, y, h, w, c, tip) {
    const top = y - h;
    return `<g fill="${c}">
      <rect x="${x - w / 2}" y="${top + w * 3}" width="${w}" height="${h - w * 3}"/>
      <rect x="${x - w * 0.85}" y="${top + h * 0.38}" width="${w * 1.7}" height="${w * 0.45}" rx="${w * 0.1}"/>
      <rect x="${x - w * 0.8}" y="${top + h * 0.16 + w * 2}" width="${w * 1.6}" height="${w * 0.4}" rx="${w * 0.1}"/>
      <path d="M${x - w / 2} ${top + w * 3} L${x} ${top} L${x + w / 2} ${top + w * 3}Z" fill="${tip || c}"/>
      <rect x="${x - 0.8}" y="${top - w * 1.2}" width="1.6" height="${w * 1.3}" fill="${tip || c}"/>
    </g>`;
  }
  function arcade(x0, x1, y, h, n, c, shade) {
    const w = (x1 - x0) / n;
    let s = `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="${h}" fill="${c}"/>`;
    for (let i = 0; i < n; i++) {
      const ax = x0 + i * w + w * 0.18, aw = w * 0.64, ay = y + h * 0.3;
      s += `<path d="M${ax} ${y + h} V${ay + aw / 2} A${aw / 2} ${aw / 2} 0 0 1 ${ax + aw} ${ay + aw / 2} V${y + h}Z" fill="${shade}"/>`;
    }
    return s;
  }
  function palm(x, y, s, c) {
    return `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}">
      <path d="M-4 0 C-2 -60 6 -110 2 -160 L8 -160 C12 -110 6 -60 6 0Z"/>
      <path d="M5 -160 C-30 -190 -70 -180 -95 -150 C-60 -170 -30 -168 5 -155Z"/>
      <path d="M5 -160 C40 -195 80 -185 105 -150 C70 -172 40 -168 5 -155Z"/>
      <path d="M5 -162 C-10 -205 -45 -222 -70 -215 C-40 -205 -18 -190 3 -158Z"/>
      <path d="M5 -162 C25 -205 60 -220 85 -210 C55 -202 30 -188 7 -158Z"/>
      <path d="M5 -160 C-20 -175 -55 -150 -70 -115 C-45 -140 -20 -152 5 -155Z"/>
      <path d="M5 -160 C30 -175 65 -150 80 -112 C55 -140 30 -152 5 -155Z"/>
    </g>`;
  }
  function cypress(x, y, h, c) {
    return `<path d="M${x} ${y - h} C${x + h * 0.16} ${y - h * 0.6} ${x + h * 0.14} ${y - h * 0.15} ${x} ${y} C${x - h * 0.14} ${y - h * 0.15} ${x - h * 0.16} ${y - h * 0.6} ${x} ${y - h}Z" fill="${c}"/>`;
  }
  function crowd(x0, x1, y0, y1, n, c, seed) {
    const r = rng(seed); let s = `<g fill="${c}">`;
    for (let i = 0; i < n; i++) {
      const y = y0 + (y1 - y0) * Math.pow(r(), 0.8), k = 0.5 + (y - y0) / (y1 - y0) * 0.9;
      const x = x0 + (x1 - x0) * r();
      s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(3.2 * k).toFixed(1)}" ry="${(7 * k).toFixed(1)}" opacity="${(0.55 + r() * 0.45).toFixed(2)}"/>`;
    }
    return s + '</g>';
  }
  function skyDefs(p, P) {
    return `<linearGradient id="${p}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sky[0]}"/><stop offset="1" stop-color="${P.sky[1]}"/></linearGradient>
      <radialGradient id="${p}g"><stop offset="0" stop-color="${P.sun}" stop-opacity=".95"/><stop offset="1" stop-color="${P.sun}" stop-opacity="0"/></radialGradient>
      <linearGradient id="${p}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sea[0]}"/><stop offset="1" stop-color="${P.sea[1]}"/></linearGradient>`;
  }
  function clouds(P, seed) {
    const r = rng(seed); let s = '<g fill="#fff" opacity=".55">';
    for (let i = 0; i < 4; i++) {
      const x = 80 + r() * 840, y = 60 + r() * 140, w = 90 + r() * 120;
      s += `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.14}"/><ellipse cx="${x + w * 0.25}" cy="${y - w * 0.08}" rx="${w * 0.45}" ry="${w * 0.15}"/>`;
    }
    return s + '</g>';
  }
  const wrap = (body, defs) => `<svg viewBox="0 0 1000 700" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="__PAR__"><defs>${defs}</defs>${body}</svg>`;

  /* ---------- sahneler ---------- */
  const SCENES = {
    kaaba(P) {
      const p = id('k');
      let b = `<rect width="1000" height="700" fill="url(#${p}s)"/>${clouds(P, 3)}<circle cx="640" cy="230" r="230" fill="url(#${p}g)"/>`;
      b += `<g fill="${P.far}" opacity=".45"><rect x="40" y="250" width="100" height="320"/><rect x="150" y="300" width="80" height="270"/><rect x="250" y="330" width="60" height="240"/><rect x="790" y="270" width="80" height="300"/><rect x="880" y="220" width="110" height="350"/></g>`;
      b += `<g fill="${P.far}" opacity=".8"><rect x="510" y="300" width="50" height="270"/><rect x="690" y="300" width="50" height="270"/><rect x="560" y="210" width="130" height="360"/><rect x="575" y="125" width="100" height="95"/><path d="M590 125 L625 35 L660 125Z"/><rect x="623" y="0" width="4" height="40"/></g>`;
      b += `<circle cx="625" cy="172" r="34" fill="${P.gold}" opacity=".85"/><circle cx="625" cy="172" r="27" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/>`;
      b += arcade(0, 1000, 470, 95, 16, P.mid, P.far + '88');
      b += minaret(120, 565, 330, 18, P.mid, P.gold) + minaret(300, 565, 280, 15, P.mid, P.gold) + minaret(850, 565, 330, 18, P.mid, P.gold) + minaret(950, 565, 260, 14, P.mid, P.gold);
      b += `<rect x="0" y="560" width="1000" height="140" fill="${P.ground}"/>`;
      b += `<ellipse cx="500" cy="610" rx="330" ry="40" fill="#000" opacity=".08"/>`;
      // Kâbe
      b += `<path d="M380 395 L465 372 L645 372 L560 395Z" fill="#2a2a2a"/>
        <rect x="380" y="395" width="180" height="210" fill="#141414"/>
        <path d="M560 395 L645 372 L645 580 L560 605Z" fill="#232323"/>
        <rect x="380" y="430" width="180" height="20" fill="${P.gold}"/>
        <path d="M560 430 L645 407 L645 425 L560 450Z" fill="${P.gold}" opacity=".85"/>
        <g fill="${P.gold}" opacity=".5"><rect x="392" y="456" width="40" height="5"/><rect x="450" y="456" width="40" height="5"/><rect x="508" y="456" width="40" height="5"/></g>
        <rect x="505" y="490" width="34" height="78" fill="${P.gold}" rx="3"/><rect x="511" y="496" width="22" height="66" fill="none" stroke="#141414" stroke-width="2" opacity=".5"/>
        <rect x="380" y="590" width="180" height="15" fill="#e8e3d6"/><path d="M560 590 L645 566 L645 580 L560 605Z" fill="#d9d3c4"/>`;
      b += crowd(0, 1000, 610, 700, 520, P.people, 11);
      return wrap(b, skyDefs(p, P));
    },

    medina(P) {
      const p = id('m');
      let b = `<rect width="1000" height="700" fill="url(#${p}s)"/>${clouds(P, 7)}<circle cx="320" cy="260" r="220" fill="url(#${p}g)"/>`;
      b += `<g opacity=".5">${minaret(80, 560, 300, 16, P.far, P.far)}${minaret(930, 560, 300, 16, P.far, P.far)}</g>`;
      b += `<rect x="0" y="470" width="1000" height="100" fill="${P.mid}"/>`;
      b += `<g fill="${P.far}" opacity=".35"><path d="M120 470 a55 55 0 0 1 110 0Z"/><path d="M760 470 a55 55 0 0 1 110 0Z"/></g>`;
      b += `<rect x="400" y="370" width="200" height="110" fill="${P.mid}"/><g fill="${P.far}" opacity=".5">${[0, 1, 2, 3, 4].map(i => `<path d="M${416 + i * 36} 470 V430 a10 10 0 0 1 20 0 V470Z"/>`).join('')}</g>`;
      b += `<path d="M395 375 C395 210 605 210 605 375Z" fill="${P.green}"/>`;
      b += `<g stroke="#000" stroke-opacity=".18" stroke-width="3" fill="none">${[-80, -50, -20, 20, 50, 80].map(d => `<path d="M500 238 C${500 + d * 0.9} 260 ${500 + d * 1.25} 320 ${500 + d * 1.25} 375"/>`).join('')}</g>`;
      b += `<path d="M395 375 C395 280 430 240 470 228 C430 260 420 320 422 375Z" fill="#fff" opacity=".12"/>`;
      b += `<rect x="497" y="190" width="6" height="40" fill="${P.gold}"/><circle cx="500" cy="200" r="7" fill="${P.gold}"/><path d="M500 160 a14 14 0 1 0 10 24 a11 11 0 1 1 -10 -24Z" fill="${P.gold}"/>`;
      b += minaret(300, 565, 340, 20, '#f6f1e6', P.green) + minaret(700, 565, 340, 20, '#f6f1e6', P.green);
      b += `<rect x="0" y="560" width="1000" height="140" fill="${P.ground}"/>`;
      b += palm(150, 600, 1.1, P.dark) + palm(880, 610, 1.25, P.dark) + palm(60, 640, 0.8, P.dark);
      b += crowd(200, 820, 600, 700, 260, P.people, 5);
      return wrap(b, skyDefs(p, P));
    },

    aqsa(P) {
      const p = id('a');
      let b = `<rect width="1000" height="700" fill="url(#${p}s)"/>${clouds(P, 9)}<circle cx="500" cy="250" r="260" fill="url(#${p}g)"/>`;
      b += `<path d="M0 460 C150 400 260 430 380 410 C520 385 700 420 1000 380 V700 H0Z" fill="${P.far}" opacity=".35"/>`;
      b += `<rect x="0" y="530" width="1000" height="170" fill="${P.ground}"/>`;
      b += `<rect x="0" y="520" width="1000" height="18" fill="${P.mid}"/>`;
      // sekizgen gövde
      b += `<rect x="300" y="390" width="400" height="150" fill="#2c6aa8"/><rect x="300" y="390" width="400" height="16" fill="${P.gold}"/>`;
      b += `<g fill="#1d4c80">${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${318 + i * 54} 525 V455 a16 16 0 0 1 32 0 V525Z"/>`).join('')}</g>`;
      b += `<g fill="#fff" opacity=".18">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(i => `<rect x="${306 + i * 30.5}" y="418" width="14" height="14" transform="rotate(45 ${313 + i * 30.5} 425)"/>`).join('')}</g>`;
      b += `<rect x="395" y="330" width="210" height="62" fill="#2c6aa8"/><g fill="#1d4c80">${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${408 + i * 32}" y="342" width="14" height="38" rx="7"/>`).join('')}</g>`;
      b += `<path d="M392 334 C392 175 608 175 608 334Z" fill="${P.gold}"/>`;
      b += `<path d="M392 334 C392 250 430 205 475 192 C432 225 420 285 424 334Z" fill="#fff" opacity=".3"/>`;
      b += `<rect x="497" y="140" width="6" height="58" fill="${P.gold}"/><path d="M500 118 a14 14 0 1 0 10 24 a11 11 0 1 1 -10 -24Z" fill="${P.gold}"/>`;
      b += cypress(170, 560, 230, '#2b5a3a') + cypress(215, 565, 180, '#336b45') + cypress(810, 560, 240, '#2b5a3a') + cypress(860, 565, 170, '#336b45');
      b += `<g fill="#5c7f4a">${[[80, 620, 60], [930, 625, 70], [640, 640, 40], [330, 645, 45]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.6}"/>`).join('')}</g>`;
      b += crowd(250, 760, 600, 700, 140, P.people, 21);
      return wrap(b, skyDefs(p, P));
    },

    arafat(P) {
      const p = id('h');
      let b = `<rect width="1000" height="700" fill="url(#${p}s)"/><circle cx="500" cy="300" r="300" fill="url(#${p}g)"/><circle cx="500" cy="330" r="70" fill="${P.sun}" opacity=".9"/>`;
      b += `<path d="M0 420 C120 360 200 390 300 370 C380 355 420 380 460 370 V700 H0Z" fill="${P.far}" opacity=".45"/>`;
      b += `<path d="M560 380 C680 340 800 380 1000 350 V700 H520Z" fill="${P.far}" opacity=".45"/>`;
      b += `<path d="M300 520 C340 430 400 380 450 360 C480 345 520 345 550 360 C610 390 660 440 710 520Z" fill="${P.far}"/>`;
      b += `<path d="M330 520 C380 460 430 420 470 400 C440 440 420 480 410 520Z" fill="#000" opacity=".08"/>`;
      b += `<rect x="492" y="285" width="16" height="70" fill="#fff"/><rect x="487" y="280" width="26" height="8" fill="#fff"/>`;
      b += `<rect x="0" y="510" width="1000" height="190" fill="${P.ground}"/>`;
      const r = rng(4); let t = '<g>';
      for (let row = 0; row < 5; row++) {
        const y = 525 + row * 36, s = 0.7 + row * 0.18, step = 46 * s;
        for (let x = -20 + (row % 2) * step / 2; x < 1020; x += step) {
          t += `<path d="M${x} ${y + 26 * s} L${x + step * 0.5} ${y} L${x + step} ${y + 26 * s}Z" fill="#fff"/><path d="M${x + step * 0.5} ${y} L${x + step} ${y + 26 * s} L${x + step * 0.62} ${y + 26 * s}Z" fill="#000" opacity="${0.06 + r() * 0.05}"/>`;
        }
      }
      b += t + '</g>';
      b += crowd(0, 1000, 680, 700, 120, P.people, 8);
      return wrap(b, skyDefs(p, P));
    },

    cyprus(P) {
      const p = id('c');
      let b = `<rect width="1000" height="700" fill="url(#${p}s)"/>${clouds(P, 13)}<circle cx="800" cy="200" r="200" fill="url(#${p}g)"/>`;
      // Beşparmak dağları
      b += `<path d="M0 360 L80 330 L150 345 L230 260 L260 300 L300 230 L330 290 L370 215 L400 285 L440 240 L470 300 L560 270 L660 310 L760 280 L860 320 L1000 290 V520 H0Z" fill="${P.far}" opacity=".6"/>`;
      b += `<path d="M0 420 C200 390 400 410 600 395 C760 385 880 400 1000 390 V520 H0Z" fill="${P.green}" opacity=".35"/>`;
      // Selimiye
      const g = '#e6c79c', gd = '#c9a676';
      b += minaret(520, 470, 300, 15, g, gd) + minaret(700, 470, 300, 15, g, gd);
      b += `<rect x="505" y="300" width="30" height="180" fill="${g}"/><rect x="685" y="300" width="30" height="180" fill="${g}"/>`;
      b += `<rect x="535" y="330" width="150" height="150" fill="${g}"/><path d="M535 330 L610 260 L685 330Z" fill="${gd}"/>`;
      b += `<circle cx="610" cy="370" r="26" fill="${gd}"/><circle cx="610" cy="370" r="16" fill="${g}"/>`;
      b += `<g fill="${gd}">${[0, 1, 2].map(i => `<path d="M${550 + i * 42} 480 V430 L${563 + i * 42} 410 L${576 + i * 42} 430 V480Z"/>`).join('')}</g>`;
      b += `<g fill="#f4ecdf">${[[380, 440, 60, 40], [450, 450, 45, 30], [760, 445, 70, 35], [850, 455, 55, 25], [300, 455, 50, 25]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/><path d="M${x - 4} ${y} L${x + w / 2} ${y - 14} L${x + w + 4} ${y}Z" fill="#c8673f"/>`).join('')}</g>`;
      // deniz
      b += `<rect x="0" y="480" width="1000" height="220" fill="url(#${p}w)"/>`;
      b += `<g stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none">${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${(i * 173) % 900} ${520 + i * 28} q20 -8 40 0 t40 0"/>`).join('')}</g>`;
      // Girne kalesi
      b += `<path d="M0 600 L0 430 L60 430 L60 410 L80 410 L80 430 L110 430 L110 410 L130 410 L130 430 L250 430 L250 470 L330 470 L330 600Z" fill="#d6b98c"/>`;
      b += `<rect x="180" y="400" width="70" height="200" fill="#c9a676"/><g fill="#c9a676">${[0, 1, 2].map(i => `<rect x="${180 + i * 25}" y="388" width="14" height="14"/>`).join('')}</g>`;
      b += `<rect x="0" y="590" width="340" height="12" fill="#000" opacity=".12"/>`;
      // tekne
      b += `<path d="M640 600 L800 600 L780 625 L660 625Z" fill="#fff"/><rect x="718" y="520" width="4" height="80" fill="#fff"/><path d="M722 525 L770 595 L722 595Z" fill="#fff" opacity=".85"/>`;
      b += palm(940, 700, 1.2, P.dark);
      return wrap(b, skyDefs(p, P));
    },

    culture(P) {
      const p = id('u');
      let b = `<rect width="1000" height="700" fill="url(#${p}s)"/>${clouds(P, 17)}<circle cx="250" cy="220" r="200" fill="url(#${p}g)"/>`;
      b += `<path d="M0 330 L120 250 L220 300 L330 200 L460 290 L560 240 L700 300 L820 230 L1000 300 V520 H0Z" fill="${P.far}" opacity=".5"/>`;
      // tepedeki cami
      const m = '#f4ecdf';
      b += `<rect x="560" y="300" width="230" height="110" fill="${m}"/><path d="M600 302 C600 220 750 220 750 302Z" fill="${m}"/><path d="M570 305 C570 268 620 268 620 305Z" fill="${m}"/><path d="M730 305 C730 268 780 268 780 305Z" fill="${m}"/>`;
      b += minaret(545, 410, 230, 12, m, P.dark) + minaret(805, 410, 230, 12, m, P.dark);
      b += `<rect x="673" y="200" width="4" height="30" fill="${P.gold}"/>`;
      // evler
      b += `<g>${[[40, 400, 90, 70], [140, 420, 70, 60], [230, 395, 80, 80], [840, 410, 80, 70], [930, 400, 70, 80], [330, 425, 60, 50]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f6efe2"/><path d="M${x - 6} ${y} L${x + w / 2} ${y - 26} L${x + w + 6} ${y}Z" fill="#c8673f"/><rect x="${x + w * 0.3}" y="${y + h * 0.35}" width="${w * 0.18}" height="${h * 0.25}" fill="${P.dark}" opacity=".5"/>`).join('')}</g>`;
      b += `<rect x="0" y="470" width="1000" height="40" fill="${P.green}" opacity=".55"/>`;
      // nehir ve köprü
      b += `<rect x="0" y="500" width="1000" height="200" fill="url(#${p}w)"/>`;
      b += `<path d="M260 520 L260 430 L330 430 C390 300 610 300 670 430 L740 430 L740 520 L690 520 C650 400 350 400 310 520Z" fill="#e7dcc6"/>`;
      b += `<rect x="230" y="380" width="60" height="140" fill="#d8c9ab"/><path d="M225 380 L260 345 L295 380Z" fill="#8c5a3c"/><rect x="710" y="380" width="60" height="140" fill="#d8c9ab"/><path d="M705 380 L740 345 L775 380Z" fill="#8c5a3c"/>`;
      b += `<path d="M310 520 C350 620 650 620 690 520" fill="none" stroke="#e7dcc6" stroke-opacity=".35" stroke-width="12"/>`;
      b += `<g stroke="#fff" stroke-opacity=".3" stroke-width="3" fill="none">${[0, 1, 2, 3, 4].map(i => `<path d="M${(i * 211) % 900} ${560 + i * 26} q20 -8 40 0 t40 0"/>`).join('')}</g>`;
      return wrap(b, skyDefs(p, P));
    },
  };

  // Dışa açık API: TurArt.svg(sahne, palet, odak) -> SVG metni
  window.TurArt = {
    scenes: { kaaba: 'Kâbe', medina: 'Mescid-i Nebevî', aqsa: 'Kudüs / Kubbetü’s-Sahra', arafat: 'Arafat (Hac)', cyprus: 'Kıbrıs', culture: 'Kültür rotası (köprü)' },
    palettes: { rk: 'Kum / krem', mihmandar: 'Altın gün batımı', oba: 'Açık mavi', kibris: 'Deniz' },
    svg(scene, palette, focus) {
      const P = PALETTES[palette] || PALETTES.rk, S = SCENES[scene] || SCENES.kaaba;
      return S(P).replace('__PAR__', (focus || 'xMidYMid') + ' slice');
    },
  };
})();
