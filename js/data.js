// Stammdaten: Kategorien, Farben, Anlässe, Platzhalter-Zeichnungen, Beispiel-Schrank

export const ANLAESSE = ['Büro', 'Baustelle', 'Freizeit', 'Schick', 'Sport'];

// Gruppen = Plätze im Outfit
export const GROUPS = {
  oben: 'Oberteile', schicht: 'Pullover & Sakkos', unten: 'Hosen', jacke: 'Jacken', schuhe: 'Schuhe', extra: 'Accessoires'
};

// [key, Name, Gruppe, Wärme 1–3, Standard-Anlässe, Form]
const K = [
  ['tshirt', 'T-Shirt', 'oben', 1, ['Freizeit', 'Baustelle'], 'shirt'],
  ['polo', 'Polo', 'oben', 1, ['Freizeit', 'Büro'], 'shirt'],
  ['hemd', 'Hemd', 'oben', 1, ['Büro', 'Schick', 'Freizeit'], 'hemd'],
  ['langarm', 'Langarmshirt', 'oben', 2, ['Freizeit', 'Baustelle'], 'langarm'],
  ['sportshirt', 'Sportshirt', 'oben', 1, ['Sport'], 'shirt'],
  ['pullover', 'Pullover', 'schicht', 2, ['Büro', 'Freizeit'], 'langarm'],
  ['hoodie', 'Hoodie', 'schicht', 2, ['Freizeit', 'Baustelle'], 'hoodie'],
  ['strickjacke', 'Strickjacke', 'schicht', 2, ['Büro', 'Freizeit'], 'jacke'],
  ['sakko', 'Sakko', 'schicht', 1, ['Schick', 'Büro'], 'sakko'],
  ['jeans', 'Jeans', 'unten', 2, ['Freizeit', 'Büro', 'Baustelle'], 'hose'],
  ['chino', 'Chino', 'unten', 2, ['Büro', 'Freizeit', 'Schick'], 'hose'],
  ['anzughose', 'Anzughose', 'unten', 2, ['Schick', 'Büro'], 'hose'],
  ['shorts', 'Shorts', 'unten', 1, ['Freizeit', 'Sport'], 'shorts'],
  ['jogger', 'Jogginghose', 'unten', 2, ['Sport', 'Freizeit'], 'hose'],
  ['arbeitshose', 'Arbeitshose', 'unten', 2, ['Baustelle'], 'hose'],
  ['jacke', 'Jacke', 'jacke', 2, ['Freizeit', 'Büro', 'Baustelle'], 'jacke'],
  ['regenjacke', 'Regenjacke', 'jacke', 1, ['Freizeit', 'Baustelle'], 'jacke'],
  ['softshell', 'Softshell', 'jacke', 2, ['Freizeit', 'Baustelle', 'Sport'], 'jacke'],
  ['winterjacke', 'Winterjacke', 'jacke', 3, ['Freizeit', 'Baustelle', 'Büro'], 'jacke'],
  ['mantel', 'Mantel', 'jacke', 3, ['Büro', 'Schick'], 'mantel'],
  ['sneaker', 'Sneaker', 'schuhe', 2, ['Freizeit', 'Büro'], 'schuh'],
  ['lederschuh', 'Lederschuhe', 'schuhe', 2, ['Büro', 'Schick'], 'schuh'],
  ['stiefel', 'Stiefel', 'schuhe', 3, ['Freizeit', 'Baustelle'], 'stiefel'],
  ['sportschuh', 'Sportschuhe', 'schuhe', 1, ['Sport'], 'schuh'],
  ['arbeitsschuh', 'Arbeitsschuhe', 'schuhe', 2, ['Baustelle'], 'stiefel'],
  ['guertel', 'Gürtel', 'extra', 1, ['Büro', 'Schick', 'Freizeit'], 'rund'],
  ['muetze', 'Mütze', 'extra', 3, ['Freizeit', 'Baustelle'], 'rund'],
  ['schal', 'Schal', 'extra', 3, ['Freizeit', 'Büro'], 'rund'],
  ['kappe', 'Kappe', 'extra', 1, ['Freizeit', 'Sport'], 'rund'],
  ['krawatte', 'Krawatte', 'extra', 1, ['Schick', 'Büro'], 'rund']
];
export const KATS = Object.fromEntries(K.map(([k, n, g, w, a, f]) => [k, { key: k, name: n, group: g, warm: w, anlass: a, form: f }]));
export const KAT_LIST = K.map((x) => x[0]);

// Farben: neutral = passt zu allem
export const FARBEN = {
  weiss: { n: 'Weiß', hex: '#F4F3EF', neutral: true },
  schwarz: { n: 'Schwarz', hex: '#1E1E1F', neutral: true },
  grau: { n: 'Grau', hex: '#9A9A98', neutral: true },
  anthrazit: { n: 'Anthrazit', hex: '#3F4144', neutral: true },
  navy: { n: 'Navy', hex: '#1F2B45', neutral: true },
  beige: { n: 'Beige', hex: '#D8C6A6', neutral: true },
  braun: { n: 'Braun', hex: '#6E4C33', neutral: true },
  denim: { n: 'Jeansblau', hex: '#4D6D92', neutral: true },
  hellblau: { n: 'Hellblau', hex: '#AFC9E6', neutral: true },
  olive: { n: 'Oliv', hex: '#6B6A3C', earthy: true },
  gruen: { n: 'Grün', hex: '#2F6A47' },
  blau: { n: 'Blau', hex: '#2F63B0' },
  rot: { n: 'Rot', hex: '#B23434' },
  bordeaux: { n: 'Bordeaux', hex: '#6C2030', earthy: true },
  gelb: { n: 'Gelb', hex: '#E2B53A' },
  orange: { n: 'Orange', hex: '#D9772B' },
  rosa: { n: 'Rosa', hex: '#E9B8C2' },
  lila: { n: 'Lila', hex: '#6A4C8C' },
  camel: { n: 'Camel', hex: '#B5844F', earthy: true }
};
export const MUSTER = ['uni', 'gestreift', 'kariert', 'gemustert'];

// ---------- Platzhalter-Zeichnungen (wenn noch kein Foto da ist) ----------
const SHAPES = {
  shirt: 'M30 18 L42 13 Q50 22 58 13 L70 18 L87 33 L78 43 L70 37 L70 88 L30 88 L30 37 L22 43 L13 33 Z',
  hemd: 'M30 18 L42 12 L50 22 L58 12 L70 18 L87 33 L78 43 L70 37 L70 88 L30 88 L30 37 L22 43 L13 33 Z',
  langarm: 'M30 17 L42 13 Q50 21 58 13 L70 17 L91 72 L81 76 L70 44 L70 88 L30 88 L30 44 L19 76 L9 72 Z',
  hoodie: 'M30 19 L40 13 Q38 4 50 3 Q62 4 60 13 L70 19 L91 72 L81 76 L70 44 L70 88 L30 88 L30 44 L19 76 L9 72 Z',
  jacke: 'M29 16 L42 11 L50 20 L58 11 L71 16 L91 74 L81 78 L71 44 L71 90 L29 90 L29 44 L19 78 L9 74 Z',
  sakko: 'M29 15 L42 10 L50 40 L58 10 L71 15 L90 74 L80 78 L71 44 L71 90 L29 90 L29 44 L20 78 L10 74 Z',
  mantel: 'M30 10 L42 6 L50 18 L58 6 L70 10 L89 64 L80 68 L72 40 L74 97 L26 97 L28 40 L20 68 L11 64 Z',
  hose: 'M31 8 L69 8 L73 94 L56 94 L50 34 L44 94 L27 94 Z',
  shorts: 'M29 22 L71 22 L76 68 L56 70 L50 44 L44 70 L24 68 Z',
  schuh: 'M10 64 Q11 47 27 49 L45 56 Q62 59 78 61 Q92 63 91 74 L91 78 L10 78 Z',
  stiefel: 'M22 20 L46 20 L47 56 Q66 58 80 62 Q92 65 91 76 L91 80 L18 80 Z',
  rund: 'M50 18 A32 32 0 1 1 49.9 18 Z'
};
const DETAIL = {
  hemd: '<path d="M50 22 L50 88" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/><circle cx="50" cy="38" r="1.6" fill="rgba(0,0,0,.3)"/><circle cx="50" cy="54" r="1.6" fill="rgba(0,0,0,.3)"/><circle cx="50" cy="70" r="1.6" fill="rgba(0,0,0,.3)"/>',
  jacke: '<path d="M50 20 L50 90" stroke="rgba(0,0,0,.3)" stroke-width="2"/>',
  sakko: '<path d="M50 40 L50 90" stroke="rgba(0,0,0,.3)" stroke-width="1.5"/><circle cx="50" cy="58" r="2" fill="rgba(0,0,0,.35)"/>',
  mantel: '<path d="M50 18 L50 97" stroke="rgba(0,0,0,.3)" stroke-width="2"/>',
  hoodie: '<path d="M44 14 Q50 22 56 14" stroke="rgba(0,0,0,.3)" stroke-width="2" fill="none"/>'
};

export function silhouette(item) {
  const kat = KATS[item?.data?.kat] || KATS.tshirt;
  const f = FARBEN[item?.data?.farbe] || { hex: '#C9C2B8' };
  const light = ['weiss', 'beige', 'hellblau', 'rosa', 'gelb'].includes(item?.data?.farbe);
  const stroke = light ? 'rgba(0,0,0,.28)' : 'rgba(0,0,0,.45)';
  const pat = item?.data?.muster === 'gestreift'
    ? '<pattern id="p" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="3" fill="rgba(255,255,255,.35)"/></pattern>'
    : item?.data?.muster === 'kariert'
      ? '<pattern id="p" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="2" fill="rgba(0,0,0,.2)"/><rect width="2" height="10" fill="rgba(0,0,0,.2)"/></pattern>'
      : '';
  const d = SHAPES[kat.form];
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${pat ? `<defs>${pat}</defs>` : ''}
    <path d="${d}" fill="${f.hex}" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>
    ${pat ? `<path d="${d}" fill="url(#p)"/>` : ''}${DETAIL[kat.form] || ''}</svg>`;
}

// ---------- Beispiel-Schrank (nur Ansicht ohne Anmeldung) ----------
const demo = [
  ['tshirt', 'Weißes T-Shirt', 'weiss', 'uni', 'Uniqlo', 'L'],
  ['tshirt', 'Schwarzes T-Shirt', 'schwarz', 'uni', 'Uniqlo', 'L'],
  ['tshirt', 'Navy T-Shirt', 'navy', 'uni', 'Tom Tailor', 'L'],
  ['polo', 'Polo Grün', 'gruen', 'uni', 'Lacoste', 'L'],
  ['hemd', 'Hemd Hellblau', 'hellblau', 'uni', 'Olymp', '41'],
  ['hemd', 'Hemd Weiß', 'weiss', 'uni', 'Olymp', '41'],
  ['hemd', 'Flanellhemd', 'rot', 'kariert', 'Carhartt', 'L'],
  ['langarm', 'Longsleeve Grau', 'grau', 'uni', 'Engelbert Strauss', 'L'],
  ['pullover', 'Strickpullover Navy', 'navy', 'uni', 'Tommy Hilfiger', 'L'],
  ['pullover', 'Pullover Camel', 'camel', 'uni', 'Massimo Dutti', 'L'],
  ['hoodie', 'Hoodie Grau', 'grau', 'uni', 'Nike', 'L'],
  ['sakko', 'Sakko Navy', 'navy', 'uni', 'Hugo Boss', '50'],
  ['jeans', 'Jeans Dunkelblau', 'denim', 'uni', "Levi's", '32/32'],
  ['jeans', 'Jeans Schwarz', 'schwarz', 'uni', "Levi's", '32/32'],
  ['chino', 'Chino Beige', 'beige', 'uni', 'Dockers', '32/32'],
  ['anzughose', 'Anzughose Navy', 'navy', 'uni', 'Hugo Boss', '50'],
  ['shorts', 'Shorts Oliv', 'olive', 'uni', 'Carhartt', '32'],
  ['jogger', 'Jogginghose Schwarz', 'schwarz', 'uni', 'Nike', 'L'],
  ['arbeitshose', 'Arbeitshose Grau', 'anthrazit', 'uni', 'Engelbert Strauss', '50'],
  ['winterjacke', 'Winterjacke Schwarz', 'schwarz', 'uni', 'The North Face', 'L'],
  ['mantel', 'Wollmantel Camel', 'camel', 'uni', 'Massimo Dutti', 'L'],
  ['softshell', 'Softshell Anthrazit', 'anthrazit', 'uni', 'Engelbert Strauss', 'L'],
  ['regenjacke', 'Regenjacke Oliv', 'olive', 'uni', 'Jack Wolfskin', 'L'],
  ['sneaker', 'Sneaker Weiß', 'weiss', 'uni', 'Adidas', '44'],
  ['lederschuh', 'Lederschuhe Braun', 'braun', 'uni', 'Lloyd', '44'],
  ['stiefel', 'Boots Braun', 'braun', 'uni', 'Timberland', '44'],
  ['sportschuh', 'Laufschuhe', 'blau', 'uni', 'Nike', '44'],
  ['arbeitsschuh', 'Sicherheitsschuhe S3', 'schwarz', 'uni', 'Engelbert Strauss', '44'],
  ['sportshirt', 'Trainingsshirt', 'schwarz', 'uni', 'Gymshark', 'L']
];
export const DEMO_ITEMS = demo.map(([kat, name, farbe, muster, marke, groesse], i) => ({
  id: 'demo-' + i,
  foto: null,
  data: {
    kat, name, farbe, muster, marke, groesse,
    warm: KATS[kat].warm,
    regen: ['regenjacke', 'softshell', 'stiefel', 'arbeitsschuh', 'winterjacke'].includes(kat),
    anlass: KATS[kat].anlass.slice(),
    fav: i === 12 || i === 4
  }
}));
