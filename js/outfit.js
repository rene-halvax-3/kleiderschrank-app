// Outfit-Logik: Wetter, Vorschläge, Lücken, Shop-Suchen
import { KATS, FARBEN, ANLAESSE } from './data.js';
import { farbBonus } from './stil.js';

// ---------- Wetter ----------
// Langjährige Richtwerte Graz (Tageshöchst / -tiefst) für Tage ohne Vorhersage
const KLIMA = [[3, -4], [6, -3], [11, 1], [16, 5], [21, 10], [24, 13], [26, 15], [26, 15], [21, 11], [15, 6], [8, 1], [3, -3]];

export async function loadWeather(ort) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${ort.lat}&longitude=${ort.lon}` +
    '&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=Europe%2FVienna&forecast_days=16';
  const r = await fetch(url);
  if (!r.ok) throw new Error('Wetter nicht erreichbar');
  const j = await r.json();
  const out = {};
  j.daily.time.forEach((d, i) => {
    out[d] = {
      tmax: Math.round(j.daily.temperature_2m_max[i]), tmin: Math.round(j.daily.temperature_2m_min[i]),
      rain: j.daily.precipitation_probability_max[i] ?? 0, code: j.daily.weather_code[i], src: 'vorhersage'
    };
  });
  return out;
}

export function weatherFor(date, wx, plan) {
  const o = plan?.temp;
  if (o && o.tmax != null) return { tmax: o.tmax, tmin: o.tmin ?? o.tmax - 8, rain: o.rain ?? 0, code: null, src: 'eigene Angabe' };
  if (wx[date]) return wx[date];
  const m = parseInt(date.slice(5, 7), 10) - 1;
  return { tmax: KLIMA[m][0], tmin: KLIMA[m][1], rain: 30, code: null, src: 'Richtwert' };
}

export const feel = (w) => Math.round(w.tmin + (w.tmax - w.tmin) * 0.6);

export function wxIcon(w) {
  const c = w.code;
  if (c == null) return w.tmax < 2 ? '❄️' : '📅';
  if (c >= 71 && c <= 77 || c === 85 || c === 86) return '❄️';
  if (c >= 95) return '⛈️';
  if (c >= 51 || w.rain >= 60) return '🌧️';
  if (c >= 45) return '🌫️';
  if (c >= 2) return '⛅';
  return '☀️';
}

// ---------- Vorschläge ----------
function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

export const SLOTS = ['jacke', 'schicht', 'oben', 'unten', 'schuhe'];
export const SLOT_LABEL = { jacke: 'Jacke', schicht: 'Darüber', oben: 'Oberteil', unten: 'Hose', schuhe: 'Schuhe' };

const kat = (it) => KATS[it.data.kat] || {};
const usable = (it) => !it.data.waesche && !it.data.aussortiert;
const hasAnlass = (it, a) => (it.data.anlass || kat(it).anlass || []).includes(a);

// Welche Plätze braucht es bei diesem Wetter und Anlass?
export function needs(w, anlass) {
  const t = feel(w);
  const regen = w.rain >= 50;
  return {
    t, regen,
    jacke: t < 16 || (regen && t < 22) ? 'ja' : t < 20 ? 'optional' : 'nein',
    jackeWarm: t < 3 ? 3 : t < 11 ? 2 : 1,
    schicht: t < 12 ? 'ja' : (anlass === 'Schick' || t < 18) ? 'optional' : 'nein',
    shorts: t >= 21 && (anlass === 'Freizeit' || anlass === 'Sport')
  };
}

function candidates(items, slot, anlass, n) {
  let list = items.filter((it) => usable(it) && kat(it).group === slot);
  if (slot === 'unten') {
    list = list.filter((it) => it.data.kat !== 'shorts' || n.shorts);
    if (anlass !== 'Baustelle') list = list.filter((it) => it.data.kat !== 'arbeitshose');
  }
  if (slot === 'schuhe' && anlass !== 'Baustelle') list = list.filter((it) => it.data.kat !== 'arbeitsschuh');
  if (slot === 'schuhe' && anlass !== 'Sport') list = list.filter((it) => it.data.kat !== 'sportschuh' || hasAnlass(it, anlass));
  if (slot === 'jacke') {
    const warm = list.filter((it) => (it.data.warm || kat(it).warm) >= n.jackeWarm);
    if (warm.length) list = warm;
  }
  const exact = list.filter((it) => hasAnlass(it, anlass));
  return { list: exact.length ? exact : list, fallback: !exact.length && list.length > 0 };
}

function colorScore(pieces, anlass) {
  let s = 0;
  const cols = pieces.map((p) => p.data.farbe).filter(Boolean);
  const accents = [...new Set(cols.filter((c) => !FARBEN[c]?.neutral))];
  const strong = accents.filter((c) => !FARBEN[c]?.earthy);
  if (accents.length === 0) s += 1;
  else if (accents.length === 1) s += 2;
  else if (strong.length <= 1 && accents.length === 2) s -= 0.5;
  else s -= 3 * (accents.length - 1);
  const patterned = pieces.filter((p) => p.data.muster && p.data.muster !== 'uni').length;
  if (patterned > 1) s -= 2.5;
  const by = Object.fromEntries(pieces.map((p) => [kat(p).group, p]));
  if (by.oben && by.unten && by.oben.data.farbe === by.unten.data.farbe && anlass !== 'Schick') s -= 1;
  if (by.unten?.data.farbe === 'schwarz' && by.schuhe?.data.farbe === 'braun') s -= 1;
  if (by.schicht && by.oben && by.schicht.data.farbe === by.oben.data.farbe) s -= 0.5;
  return s;
}

function pieceScore(it, slot, n, anlass, worn, rand, ft) {
  let s = rand() * 1.2;
  if (slot === 'oben' || slot === 'schicht') s += farbBonus(ft, it.data.farbe);
  const k = kat(it);
  if (hasAnlass(it, anlass)) s += 2;
  if (it.data.fav) s += 0.8;
  const last = worn[it.id];
  if (last != null) s -= last <= 1 ? 4 : last <= 3 ? 2 : last <= 6 ? 0.8 : 0;
  const w = it.data.warm || k.warm;
  if (slot === 'oben' && n.t >= 24 && w >= 2) s -= 1.5;
  if (slot === 'schicht' && n.t < 5 && w >= 2) s += 0.6;
  if (slot === 'schicht' && it.data.kat === 'sakko') s += anlass === 'Schick' ? 3 : anlass === 'Büro' ? 0.5 : -2;
  if (slot === 'schicht' && it.data.kat === 'sakko' && n.t < 12 && anlass !== 'Schick') s -= 1;
  if (slot === 'unten' && it.data.kat === 'shorts' && n.t >= 25) s += 1.5;
  if (slot === 'unten' && anlass === 'Schick' && it.data.kat === 'anzughose') s += 1.5;
  if (slot === 'jacke' && n.regen && it.data.regen) s += 2;
  if (slot === 'jacke' && w > n.jackeWarm + 1) s -= 1;
  if (slot === 'schuhe' && n.regen && it.data.regen) s += 1;
  if (slot === 'schuhe' && n.t < 3 && it.data.kat === 'stiefel') s += 1;
  if (slot === 'schuhe' && n.regen && it.data.kat === 'sneaker' && it.data.farbe === 'weiss') s -= 1;
  return s;
}

// Tage seit zuletzt getragen, je Teil
export function wornMap(plan, today) {
  const m = {};
  const t = new Date(today).getTime();
  for (const [d, p] of Object.entries(plan)) {
    if (!p.getragen || !p.items || d > today) continue;
    const days = Math.round((t - new Date(d).getTime()) / 86400000);
    for (const id of Object.values(p.items)) if (id && (m[id] == null || days < m[id])) m[id] = days;
  }
  return m;
}

export function suggest(items, w, anlass, { seed = 1, worn = {}, lock = {}, ft = null } = {}) {
  const n = needs(w, anlass);
  const rand = rng(seed * 7919 + anlass.length * 31 + n.t);
  const cand = {};
  const fallbacks = [];
  const missing = [];
  for (const slot of SLOTS) {
    if ((slot === 'jacke' && n.jacke === 'nein') || (slot === 'schicht' && n.schicht === 'nein')) continue;
    const c = candidates(items, slot, anlass, n);
    if (slot === 'schicht' && anlass !== 'Schick' && anlass !== 'Büro') c.list = c.list.filter((it) => it.data.kat !== 'sakko');
    if (!c.list.length) { if (['oben', 'unten', 'schuhe'].includes(slot) || n[slot] === 'ja') missing.push(slot); continue; }
    if (c.fallback) fallbacks.push(slot);
    cand[slot] = c.list.map((it) => ({ it, s: pieceScore(it, slot, n, anlass, worn, rand, ft) }));
  }
  const tries = 260;
  const seen = new Map();
  for (let i = 0; i < tries; i++) {
    const pick = {};
    for (const slot of Object.keys(cand)) {
      if (lock[slot] !== undefined) {
        const l = cand[slot].find((x) => x.it.id === lock[slot]);
        if (l) { pick[slot] = l; continue; }
        if (lock[slot] === null) continue;
      }
      const optional = (slot === 'jacke' && n.jacke === 'optional') || (slot === 'schicht' && n.schicht === 'optional');
      if (optional && rand() < 0.45) continue;
      const arr = cand[slot];
      // gewichtete Auswahl: bessere Teile öfter
      const sorted = [...arr].sort((a, b) => b.s - a.s);
      const idx = Math.min(sorted.length - 1, Math.floor(Math.pow(rand(), 1.8) * sorted.length));
      pick[slot] = sorted[idx];
    }
    const pieces = Object.values(pick).map((x) => x.it);
    let score = Object.values(pick).reduce((a, x) => a + x.s, 0) / Math.max(1, pieces.length) * 2 + colorScore(pieces, anlass);
    if (anlass === 'Schick' && pick.schicht?.it.data.kat === 'sakko') score += 1.5;
    const key = Object.entries(pick).map(([k, v]) => k + v.it.id).join('|');
    if (!seen.has(key) || seen.get(key).score < score) seen.set(key, { score, ids: Object.fromEntries(Object.entries(pick).map(([k, v]) => [k, v.it.id])) });
  }
  const best = [...seen.values()].sort((a, b) => b.score - a.score);
  const top = best[0] || { ids: {}, score: 0 };
  return { ids: top.ids, alternatives: best.slice(1, 6).map((b) => b.ids), needs: n, missing, fallbacks, cand: Object.fromEntries(Object.entries(cand).map(([k, v]) => [k, v.sort((a, b) => b.s - a.s).map((x) => x.it.id)])) };
}

export function hints(n, w, ids, byId) {
  const h = [];
  if (n.regen) h.push(`Regen möglich (${w.rain} %)${ids.jacke && byId[ids.jacke]?.data.regen ? '' : ' – Schirm oder Regenjacke mitnehmen'}`);
  if (n.t < 0) h.push('Frost – Mütze und Handschuhe einpacken');
  if (n.jacke === 'ja' && !ids.jacke) h.push('Eigentlich Jackenwetter – keine passende Jacke gefunden');
  if (n.t >= 27) h.push('Heiß – luftige Stoffe wie Leinen oder Baumwolle');
  return h;
}

// ---------- Was fehlt mir? ----------
export function gaps(items) {
  const act = items.filter(usable);
  const out = [];
  const count = (fn) => act.filter(fn).length;
  const g = (it) => kat(it).group;
  const used = ANLAESSE.filter((a) => act.some((it) => hasAnlass(it, a)));
  const relevant = used.length ? used : ['Büro', 'Freizeit'];
  const SL = { oben: 'Oberteile', unten: 'Hosen', schuhe: 'Schuhe' };
  for (const a of relevant) {
    for (const slot of ['oben', 'unten', 'schuhe']) {
      const need = { oben: a === 'Sport' || a === 'Schick' ? 2 : 4, unten: a === 'Sport' ? 1 : 2, schuhe: 1 }[slot];
      const c = count((it) => g(it) === slot && hasAnlass(it, a));
      const marken = brands(act.filter((it) => g(it) === slot && hasAnlass(it, a)));
      if (c < need) {
        out.push({
          prio: c === 0 ? 2 : 1, titel: `${SL[slot]} für ${a}`,
          text: c === 0 ? `Du hast noch nichts, das für ${a} markiert ist.` : `Nur ${c} Stück – für Abwechslung wären ${need} gut.`,
          such: suggestionFor(slot, a, act), group: slot, marken
        });
      }
    }
  }
  if (!count((it) => g(it) === 'jacke' && (it.data.warm || kat(it).warm) >= 3)) out.push({ prio: 2, titel: 'Warme Winterjacke', text: 'Für Tage unter 3 °C fehlt eine richtig warme Jacke.', such: { teil: 'Winterjacke', farbe: 'schwarz' }, group: 'jacke' });
  if (!count((it) => g(it) === 'jacke' && it.data.regen)) out.push({ prio: 1, titel: 'Regenfeste Jacke', text: 'Bei Regen schlägt die App sonst keine passende Jacke vor.', such: { teil: 'Regenjacke', farbe: 'navy' }, group: 'jacke' });
  if (relevant.includes('Schick') && !count((it) => it.data.kat === 'sakko')) out.push({ prio: 2, titel: 'Sakko', text: 'Für schicke Anlässe fehlt ein Sakko.', such: { teil: 'Sakko', farbe: 'navy' }, group: 'schicht' });
  if (relevant.includes('Schick') && !count((it) => it.data.kat === 'lederschuh')) out.push({ prio: 2, titel: 'Lederschuhe', text: 'Für schicke Anlässe fehlen elegante Schuhe.', such: { teil: 'Lederschuhe', farbe: 'braun' }, group: 'schuhe' });
  return out.sort((a, b) => b.prio - a.prio);
}

function suggestionFor(slot, anlass, act) {
  const T = {
    oben: { Büro: 'Hemd', Baustelle: 'T-Shirt Arbeit', Freizeit: 'T-Shirt', Schick: 'Hemd weiß', Sport: 'Sportshirt' },
    unten: { Büro: 'Chino', Baustelle: 'Arbeitshose', Freizeit: 'Jeans', Schick: 'Anzughose', Sport: 'Trainingshose' },
    schuhe: { Büro: 'Lederschuhe', Baustelle: 'Sicherheitsschuhe S3', Freizeit: 'Sneaker', Schick: 'Lederschuhe', Sport: 'Trainingsschuhe' }
  };
  // Farbe, die gut zu dem passt, was am meisten im Schrank ist
  const freq = {};
  act.forEach((it) => { if (it.data.farbe) freq[it.data.farbe] = (freq[it.data.farbe] || 0) + 1; });
  const top = Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0];
  const farbe = slot === 'oben' ? (top === 'weiss' ? 'hellblau' : 'weiss') : slot === 'unten' ? (top === 'navy' || top === 'denim' ? 'beige' : 'navy') : 'braun';
  return { teil: T[slot][anlass] || T[slot].Freizeit, farbe };
}

// ---------- Größen ----------
export const SIZE_GROUPS = { oben: 'Oberteile', hemd: 'Hemden (Kragen)', unten: 'Hosen', sakko: 'Sakko', schuhe: 'Schuhe' };
export function sizeGroupOf(katKey) {
  const k = KATS[katKey];
  if (!k) return 'oben';
  if (katKey === 'hemd') return 'hemd';
  if (katKey === 'sakko' || katKey === 'anzughose') return 'sakko';
  if (k.group === 'unten') return 'unten';
  if (k.group === 'schuhe') return 'schuhe';
  return 'oben';
}
export function sizes(items, saved = {}) {
  const res = {};
  for (const g of Object.keys(SIZE_GROUPS)) {
    if (saved[g]) { res[g] = saved[g]; continue; }
    const f = {};
    items.forEach((it) => { if (it.data.groesse && sizeGroupOf(it.data.kat) === g) f[it.data.groesse] = (f[it.data.groesse] || 0) + 1; });
    res[g] = Object.entries(f).sort((a, b) => b[1] - a[1])[0]?.[0] || '';
  }
  return res;
}
export function brands(items) {
  const f = {};
  items.forEach((it) => { const b = (it.data.marke || '').trim(); if (b) f[b] = (f[b] || 0) + 1; });
  return Object.entries(f).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
}

// ---------- Shop-Suchen ----------
// René will immer Schnäppchen: wo die Seite es erlaubt, sind die Ergebnisse nach dem günstigsten Preis sortiert.
export const SHOPS = [
  ['Zalando', (q) => `https://www.zalando.at/herren/?q=${q}&order=price`],
  ['About You', (q) => `https://www.aboutyou.at/suche?term=${q}`],
  ['Vinted', (q) => `https://www.vinted.at/catalog?search_text=${q}&order=price_low_to_high`],
  ['willhaben', (q) => `https://www.willhaben.at/iad/kaufen-und-verkaufen/marktplatz?keyword=${q}&sort=3`],
  ['eBay', (q) => `https://www.ebay.at/sch/i.html?_nkw=${q}&_sop=15`],
  // BestSecret (nur für Mitglieder): direkte Suche, Herren-Bereich. Suchtext wird zusätzlich kopiert,
  // falls sich statt der Webseite die BestSecret-App öffnet.
  ['BestSecret', (q) => `https://www.bestsecret.com/search.htm?search_term=${q}&gender=MALE`, 'kopieren']
];
export function shopQuery({ teil, farbe, marke, groesse }, { herren = true } = {}) {
  return [marke, teil, FARBEN[farbe]?.n || farbe, herren ? 'Herren' : '', groesse].filter(Boolean).join(' ');
}
