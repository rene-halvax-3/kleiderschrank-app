// Stilberater: Farbtyp, Typ-Tipps und Grundausstattung je Anlass
import { KATS, FARBEN } from './data.js';

// ---------- Fragen ----------
export const FRAGEN = {
  unterton: { q: 'Hautunterton', hint: 'Adern am Handgelenk eher grünlich und Gold steht dir besser → warm. Eher bläulich und Silber steht besser → kühl.', opts: [['warm', 'warm'], ['kuehl', 'kühl'], ['neutral', 'weiß nicht / neutral']] },
  haar: { q: 'Haarfarbe (natürlich)', opts: [['blond', 'blond'], ['hellbraun', 'hellbraun'], ['dunkelbraun', 'dunkelbraun'], ['schwarz', 'schwarz'], ['rot', 'rötlich'], ['grau', 'grau / meliert']] },
  augen: { q: 'Augenfarbe', opts: [['blau', 'blau / grau'], ['gruen', 'grün'], ['hellbraun', 'hellbraun / haselnuss'], ['dunkelbraun', 'dunkelbraun']] },
  statur: { q: 'Statur', opts: [['schmal', 'schlank / schmal'], ['normal', 'normal'], ['athletisch', 'athletisch / breite Schultern'], ['kraeftig', 'kräftig / Bauch']] },
  stil: { q: 'Welcher Stil gefällt dir?', multi: true, opts: [['klassisch', 'klassisch'], ['smart', 'smart-casual'], ['sportlich', 'sportlich'], ['laessig', 'lässig / Streetwear'], ['outdoor', 'Outdoor']] },
  job: { q: 'Dein Arbeitsalltag', multi: true, opts: [['buero', 'Büro'], ['kunden', 'Kundentermine'], ['baustelle', 'Baustelle'], ['homeoffice', 'Homeoffice']] }
};

// ---------- Farbtyp ----------
const TYPEN = {
  fruehling: {
    name: 'Frühlingstyp', kurz: 'warm und hell',
    gut: ['beige', 'camel', 'hellblau', 'navy', 'gruen', 'olive', 'braun', 'orange', 'gelb', 'denim'],
    meiden: ['schwarz', 'anthrazit', 'lila'],
    tipp: 'Warme, klare Töne stehen dir. Statt Schwarz lieber Navy oder Mittelbraun, statt Reinweiß eher Cremeweiß.'
  },
  sommer: {
    name: 'Sommertyp', kurz: 'kühl und gedämpft',
    gut: ['grau', 'navy', 'hellblau', 'blau', 'rosa', 'lila', 'bordeaux', 'weiss', 'denim', 'anthrazit'],
    meiden: ['orange', 'camel', 'gelb', 'olive'],
    tipp: 'Kühle, gedämpfte Töne wie Grau, Rauchblau und Navy stehen dir. Kräftiges Orange oder Senfgelb lieber meiden.'
  },
  herbst: {
    name: 'Herbsttyp', kurz: 'warm und kräftig',
    gut: ['olive', 'beige', 'camel', 'braun', 'navy', 'bordeaux', 'gruen', 'anthrazit', 'weiss', 'denim', 'orange'],
    meiden: ['rosa', 'lila'],
    tipp: 'Erdtöne sind deine Stärke: Oliv, Camel, Beige/Taupe, Braun, Bordeaux. Bei dunklen Haaren geht Schwarz gut als Basis (Shirt unter Overshirt, Hose) – Anthrazit, Navy oder Dunkelbraun wirken oft noch weicher. Statt Reinweiß darf es auch Cremeweiß sein.'
  },
  winter: {
    name: 'Wintertyp', kurz: 'kühl und kontrastreich',
    gut: ['schwarz', 'weiss', 'navy', 'anthrazit', 'grau', 'rot', 'blau', 'bordeaux', 'lila', 'denim'],
    meiden: ['beige', 'camel', 'orange', 'olive'],
    tipp: 'Klare Kontraste stehen dir: Schwarz-Weiß, Navy, Anthrazit, kräftiges Rot oder Blau. Beige und Camel machen dich eher blass.'
  }
};

export function farbtyp(p = {}) {
  if (p.farbtyp && TYPEN[p.farbtyp]) return { key: p.farbtyp, ...TYPEN[p.farbtyp] };
  if (!p.unterton || !p.haar) return null;
  const hell = ['blond', 'hellbraun', 'rot', 'grau'].includes(p.haar);
  const dunkelAug = p.augen === 'dunkelbraun';
  let t;
  if (p.unterton === 'warm') t = hell && !dunkelAug ? 'fruehling' : 'herbst';
  else if (p.unterton === 'kuehl') t = hell ? 'sommer' : 'winter';
  else t = p.haar === 'rot' ? 'herbst' : hell ? (p.augen === 'blau' ? 'sommer' : 'fruehling') : (dunkelAug ? 'winter' : 'herbst');
  return { key: t, ...TYPEN[t] };
}
export const FARBTYPEN = Object.entries(TYPEN).map(([k, v]) => [k, v.name]);

// Bewertung einer Farbe für das Outfit (nur nahe am Gesicht wichtig)
export function farbBonus(ft, farbe) {
  if (!ft || !farbe) return 0;
  if (ft.gut.includes(farbe)) return 0.6;
  if (ft.meiden.includes(farbe)) return -0.8;
  return 0;
}

// ---------- Typ-Tipps ----------
const STATUR = {
  schmal: ['Strukturierte Stoffe (Oxford, Cord, Strick) geben mehr Volumen.', 'Schichten tragen: Hemd + Pullover oder Overshirt.', 'Slim Fit, aber nicht hauteng.'],
  normal: ['Slim oder Regular Fit – Hauptsache Schultern und Länge passen.', 'Ärmel enden am Handgelenk, Hosen mit leichtem oder keinem Umschlag.'],
  athletisch: ['Hemden in „Athletic“ oder Regular Fit mit Stretch – Slim spannt oft an Brust und Armen.', 'Hosen „Tapered“: oben Platz für die Oberschenkel, unten schmal.', 'Sakko mit weicher Schulter, ohne Polster.', 'V-Ausschnitt und Henley betonen das Kreuz.'],
  kraeftig: ['Dunkle, einfarbige Teile und vertikale Linien strecken.', 'Regular Fit statt Slim, nichts darf spannen.', 'Offenes Sakko oder Overshirt über dem Shirt schafft eine Linie.', 'Hosenbund auf Hüfthöhe, mittlere Leibhöhe.']
};
const JOB = {
  buero: 'Büro: Smart-Casual – Chino oder dunkle Jeans, Hemd oder Polo, Strick, saubere Leder-Sneaker.',
  kunden: 'Kundentermine: Sakko in Navy oder Grau drüber wertet jedes Outfit sofort auf – kann am Bürohaken hängen.',
  baustelle: 'Baustelle: Funktion zuerst (S3-Schuhe, Softshell), aber in einer ruhigen Farbe wie Anthrazit oder Navy wirkst du auch vor Ort als Chef.',
  homeoffice: 'Homeoffice: Für Videocalls oben ein Hemd, Polo oder feiner Strick in deinen besten Farben.'
};

export function tipps(p = {}) {
  const out = [];
  const ft = farbtyp(p);
  if (ft) out.push({ t: `Farben – ${ft.name} (${ft.kurz})`, l: [ft.tipp] });
  if (p.statur) out.push({ t: 'Schnitte für deine Statur', l: STATUR[p.statur] });
  if (p.job?.length) out.push({ t: 'Für deinen Job', l: p.job.map((j) => JOB[j]).filter(Boolean) });
  out.push({ t: 'Kombi-Regeln', l: ['Maximal eine Akzentfarbe pro Outfit, der Rest neutral.', 'Gürtel und Schuhe in derselben Farbfamilie (braun zu braun, schwarz zu schwarz).', 'Ein Muster pro Outfit reicht.', 'Qualität bei Schuhen, Sakko und Jacke – bei T-Shirts darf es günstig sein.'] });
  return out;
}

// ---------- Grundausstattung je Anlass ----------
// je Eintrag: Bezeichnung, Anzahl, passende Arten, bevorzugte Farben (Suche), optional eigene Prüfung
const CAPSULE = {
  Büro: [
    ['Weißes oder hellblaues Hemd', 3, ['hemd'], ['weiss', 'hellblau'], (it) => ['weiss', 'hellblau'].includes(it.data.farbe)],
    ['Weitere Hemden oder Polos', 2, ['hemd', 'polo'], ['navy', 'gruen']],
    ['Chino', 2, ['chino'], ['beige', 'navy', 'olive']],
    ['Dunkle Jeans', 1, ['jeans'], ['denim'], (it) => ['denim', 'navy', 'schwarz', 'anthrazit'].includes(it.data.farbe)],
    ['Feiner Pullover', 2, ['pullover', 'strickjacke'], ['navy', 'grau']],
    ['Sakko', 1, ['sakko'], ['navy', 'grau']],
    ['Lederschuhe', 1, ['lederschuh'], ['braun']],
    ['Saubere Sneaker', 1, ['sneaker'], ['weiss']],
    ['Mantel oder Jacke', 1, ['mantel', 'jacke'], ['navy', 'camel']]
  ],
  Schick: [
    ['Anzughose', 1, ['anzughose'], ['navy', 'anthrazit']],
    ['Sakko', 1, ['sakko'], ['navy', 'anthrazit']],
    ['Weißes Hemd', 1, ['hemd'], ['weiss'], (it) => it.data.farbe === 'weiss'],
    ['Elegante Lederschuhe', 1, ['lederschuh'], ['braun', 'schwarz']],
    ['Krawatte', 1, ['krawatte'], ['bordeaux', 'navy']]
  ],
  Baustelle: [
    ['T-Shirts / Langarm', 4, ['tshirt', 'langarm'], ['anthrazit', 'navy']],
    ['Arbeitshose', 2, ['arbeitshose'], ['anthrazit']],
    ['Sicherheitsschuhe S3', 1, ['arbeitsschuh'], ['schwarz']],
    ['Softshell oder Arbeitsjacke', 1, ['softshell', 'jacke'], ['anthrazit', 'navy']],
    ['Hoodie / Fleece', 1, ['hoodie', 'pullover'], ['grau', 'navy']],
    ['Regenjacke', 1, ['regenjacke'], ['navy', 'olive'], (it) => it.data.regen || it.data.kat === 'regenjacke'],
    ['Winter-Mütze', 1, ['muetze'], ['schwarz']]
  ],
  Freizeit: [
    ['T-Shirts neutral', 4, ['tshirt'], ['weiss', 'navy', 'grau'], (it) => FARBEN[it.data.farbe]?.neutral],
    ['T-Shirt oder Polo in Farbe', 2, ['tshirt', 'polo'], ['gruen', 'olive'], (it) => !FARBEN[it.data.farbe]?.neutral],
    ['Jeans', 2, ['jeans'], ['denim', 'schwarz']],
    ['Shorts', 1, ['shorts'], ['beige', 'navy']],
    ['Hoodie oder Pullover', 2, ['hoodie', 'pullover'], ['grau', 'navy']],
    ['Sneaker', 1, ['sneaker'], ['weiss']],
    ['Übergangsjacke', 1, ['jacke', 'softshell'], ['navy', 'olive']],
    ['Winterjacke', 1, ['winterjacke', 'mantel'], ['schwarz', 'navy']]
  ],
  Sport: [
    ['Trainingsshirts', 3, ['sportshirt', 'tshirt'], ['schwarz', 'grau'], (it) => (it.data.anlass || []).includes('Sport')],
    ['Sporthose / Shorts', 2, ['shorts', 'jogger'], ['schwarz'], (it) => (it.data.anlass || []).includes('Sport')],
    ['Trainingsschuhe', 1, ['sportschuh'], ['schwarz']]
  ]
};

export function anlaesseFuer(p = {}) {
  const a = new Set(['Freizeit']);
  if (!p.job?.length || p.job.includes('buero') || p.job.includes('homeoffice')) a.add('Büro');
  if (p.job?.includes('kunden')) { a.add('Büro'); a.add('Schick'); }
  if (p.job?.includes('baustelle')) a.add('Baustelle');
  a.add('Sport');
  return ['Büro', 'Baustelle', 'Freizeit', 'Schick', 'Sport'].filter((x) => a.has(x));
}

export function capsule(items, p = {}) {
  const ft = farbtyp(p);
  const act = items.filter((it) => !it.data.aussortiert);
  return anlaesseFuer(p).map((anlass) => {
    const rows = CAPSULE[anlass].map(([label, n, kats, farben, test]) => {
      const have = act.filter((it) => kats.includes(it.data.kat) && (!test || test(it)));
      // Suchfarbe: erste Farbe, die zum Farbtyp passt
      const farbe = (ft ? farben.find((f) => !ft.meiden.includes(f)) || ft.gut.find((f) => FARBEN[f]?.neutral) : farben[0]) || farben[0];
      return { label, n, have: have.length, items: have.map((it) => it.id), kat: kats[0], farbe, teil: KATS[kats[0]]?.name || label };
    });
    const ok = rows.filter((r) => r.have >= r.n).length;
    return { anlass, rows, ok, total: rows.length };
  });
}

// Teile in Farben, die laut Farbtyp nahe am Gesicht weniger gut wirken
export function farbCheck(items, p = {}) {
  const ft = farbtyp(p);
  if (!ft) return [];
  return items.filter((it) => !it.data.aussortiert && ['oben', 'schicht'].includes(KATS[it.data.kat]?.group) && ft.meiden.includes(it.data.farbe));
}
