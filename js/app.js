import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';
import { SUPABASE_URL, SUPABASE_KEY, OWNER, BUCKET, ORT, DEFAULT_STIL } from './config.js';
import { ANLAESSE, GROUPS, KATS, KAT_LIST, FARBEN, MUSTER, silhouette, DEMO_ITEMS } from './data.js';
import {
  loadWeather, weatherFor, feel, wxIcon, suggest, hints, wornMap, SLOTS, SLOT_LABEL,
  gaps, sizes, SIZE_GROUPS, sizeGroupOf, brands, SHOPS, shopQuery
} from './outfit.js';
import { FRAGEN, farbtyp, FARBTYPEN, tipps, capsule, farbCheck } from './stil.js';

export const VERSION = 1;
const sb = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
const $app = document.getElementById('app');

const S = {
  demo: false, user: null, me: null, items: [], plan: {}, outfits: [], settings: {}, wx: {}, urls: {},
  tab: 'heute', date: null, seed: {}, cur: {}, filter: 'alle', fAnlass: '', q: '',
  sheet: null, err: '', info: '', loginMode: 'login', dbMissing: false, pack: null, search: {}
};

// ---------- Hilfen ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const todayISO = () => iso(new Date());
const parseISO = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseISO(s); d.setDate(d.getDate() + n); return iso(d); };
const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const WDL = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const MON = ['Jänner', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const fmtShort = (s) => { const d = parseISO(s); return `${WD[d.getDay()]} ${d.getDate()}.${d.getMonth() + 1}.`; };
const fmtLong = (s) => { const d = parseISO(s); return `${WDL[d.getDay()]}, ${d.getDate()}. ${MON[d.getMonth()]}`; };
const dayName = (s) => s === todayISO() ? 'Heute' : s === addDays(todayISO(), 1) ? 'Morgen' : fmtShort(s);
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now() + '-' + Math.random().toString(16).slice(2));
const byId = () => Object.fromEntries(S.items.map((it) => [it.id, it]));
const itemName = (it) => it?.data?.name || KATS[it?.data?.kat]?.name || 'Teil';

const icon = {
  heute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M9 3 4 6l2 5 2-1v11h8V10l2 1 2-5-5-3c0 1.7-1.3 3-3 3S9 4.7 9 3z"/></svg>',
  planer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/></svg>',
  schrank: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M12 3v18M10 11v2M14 11v2"/></svg>',
  shop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 8h14l-1 13H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  stil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3l2.2 5.3L20 9l-4.4 3.8L17 18.5 12 15.6 7 18.5l1.4-5.7L4 9l5.8-.7z"/></svg>',
  swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h13l-3-3M20 17H7l3 3"/></svg>',
  reload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>'
};

// ---------- Daten ----------
async function loadData() {
  if (S.demo) return;
  const since = addDays(todayISO(), -60);
  const [i, p, o, s] = await Promise.all([
    sb.from('kl_items').select('*').order('created_at'),
    sb.from('kl_plan').select('*').gte('date', since),
    sb.from('kl_outfits').select('*').order('created_at', { ascending: false }),
    sb.from('kl_settings').select('*')
  ]);
  const err = i.error || p.error || o.error || s.error;
  if (err) { S.dbMissing = /kl_|relation|does not exist|schema cache/i.test(err.message || ''); throw err; }
  S.dbMissing = false;
  S.items = i.data;
  S.plan = Object.fromEntries(p.data.map((x) => [x.date, x.data]));
  S.outfits = o.data;
  S.settings = Object.fromEntries(s.data.map((x) => [x.id, x.data]));
  if (!S.settings.stil && DEFAULT_STIL) {
    // Stil-Profil einmalig mit Claudes Analyse vorbelegen
    S.settings.stil = { ...DEFAULT_STIL };
    const r = await sb.from('kl_settings').upsert({ id: 'stil', data: S.settings.stil, updated_at: new Date().toISOString() });
    if (r.error) console.warn(r.error);
  }
  await signUrls(S.items.flatMap((it) => [it.foto, it.etikett]).filter(Boolean));
}

async function signUrls(paths) {
  const need = paths.filter((p) => !S.urls[p]);
  if (!need.length || S.demo) return;
  const { data, error } = await sb.storage.from(BUCKET).createSignedUrls(need, 60 * 60 * 12);
  if (error) { console.warn(error); return; }
  data.forEach((d) => { if (d.signedUrl) S.urls[d.path] = d.signedUrl; });
}

async function loadAll() {
  try { S.wx = await loadWeather(ORT); } catch (e) { S.wx = {}; console.warn(e); }
  try { await loadData(); S.err = ''; } catch (e) { S.err = S.dbMissing ? '' : 'Daten konnten nicht geladen werden: ' + (e.message || e); }
  if (!S.date) S.date = todayISO();
}

// ---------- Outfit je Tag ----------
const planOf = (d) => S.plan[d] || {};
function anlassOf(d) {
  const p = planOf(d);
  if (p.anlass) return p.anlass;
  const wd = parseISO(d).getDay();
  return wd === 0 || wd === 6 ? 'Freizeit' : 'Büro';
}
const wxOf = (d) => weatherFor(d, S.wx, planOf(d));

function outfitFor(d, { fresh = false } = {}) {
  const p = planOf(d);
  const w = wxOf(d);
  const a = anlassOf(d);
  const key = d + '|' + a + '|' + (S.seed[d] || 1);
  if (!fresh && S.cur[d] && S.cur[d].key === key) return S.cur[d];
  const res = suggest(S.items, w, a, { seed: S.seed[d] || 1, worn: wornMap(S.plan, d), ft: farbtyp(S.settings.stil) });
  const usePlan = p.items && Object.keys(p.items).length && !S.seed[d];
  const ids = usePlan ? { ...p.items } : res.ids;
  S.cur[d] = { key, ids, res, w, a, source: usePlan ? 'plan' : 'vorschlag' };
  return S.cur[d];
}

async function savePlan(d, patch) {
  const data = { ...planOf(d), ...patch };
  Object.keys(data).forEach((k) => data[k] === undefined && delete data[k]);
  S.plan[d] = data;
  if (S.demo) return;
  const { error } = await sb.from('kl_plan').upsert({ date: d, data, updated_at: new Date().toISOString() });
  if (error) throw error;
}

// ---------- Darstellung ----------
function img(it, cls = '') {
  if (!it) return `<div class="ph ${cls}"></div>`;
  const u = it.foto && S.urls[it.foto];
  return u ? `<img class="${cls}" src="${esc(u)}" alt="${esc(itemName(it))}" loading="lazy">` : `<div class="sil ${cls}">${silhouette(it)}</div>`;
}

function render() {
  if (!S.user && !S.demo) return renderLogin();
  if (!S.demo && S.me !== OWNER) {
    $app.innerHTML = `<main class="page"><h1>Kein Zugang</h1><p class="muted">Diese App ist nur für René freigeschaltet (${esc(S.user.email)}).</p><button class="btn" data-act="logout">Abmelden</button></main>`;
    return;
  }
  const tabs = [['heute', 'Outfit'], ['planer', 'Planer'], ['schrank', 'Schrank'], ['stil', 'Stil'], ['shop', 'Shopping']];
  const body = S.dbMissing ? viewDbMissing()
    : S.tab === 'planer' ? viewPlaner()
    : S.tab === 'schrank' ? viewSchrank()
    : S.tab === 'shop' ? viewShop()
    : S.tab === 'stil' ? viewStil()
    : viewHeute();
  const y = window.scrollY;
  $app.innerHTML = `
    ${S.demo ? '<div class="demo-bar">Beispiel-Schrank · nichts wird gespeichert <button class="link" data-act="logout">Beenden</button></div>' : ''}
    <main class="page">${S.err ? `<div class="alert">${esc(S.err)}</div>` : ''}${S.info ? `<div class="info">${esc(S.info)}</div>` : ''}${body}</main>
    <nav class="nav" aria-label="Hauptnavigation">
      ${tabs.map(([k, l]) => `<button class="${S.tab === k ? 'on' : ''}" data-act="tab" data-tab="${k}">${icon[k]}<span>${l}</span></button>`).join('')}
    </nav>
    ${S.sheet ? `<div class="scrim" data-act="close"></div><section class="sheet" role="dialog" aria-modal="true">${viewSheet()}</section>` : ''}`;
  window.scrollTo(0, y);
}

function renderLogin() {
  const reg = S.loginMode === 'register';
  $app.innerHTML = `
    <main class="page login">
      <div class="brand">Schrank</div>
      <h1>${reg ? 'Konto anlegen' : 'Anmelden'}</h1>
      <p class="muted">Dein Gewand im Überblick und Outfits nach Wetter und Anlass. Gleiche Zugangsdaten wie beim Essensplaner.</p>
      ${S.err ? `<div class="alert">${esc(S.err)}</div>` : ''}
      <form id="login" class="stack">
        <label>E-Mail<input type="email" name="email" autocomplete="username" required></label>
        <label>Passwort<input type="password" name="pw" autocomplete="${reg ? 'new-password' : 'current-password'}" required minlength="6"></label>
        <button class="btn primary big" type="submit">${reg ? 'Konto anlegen' : 'Anmelden'}</button>
      </form>
      <button class="link" data-act="loginmode">${reg ? 'Ich habe schon ein Konto' : 'Noch kein Konto? Hier anlegen'}</button>
      <div class="demo-cta"><p class="muted small">Erst einmal schauen, wie es aussieht?</p><button class="btn" data-act="demo">Beispiel-Schrank ansehen</button></div>
    </main>`;
}

function header(title, sub, extra = '') {
  return `<header class="head"><div><div class="sub">${sub}</div><h1>${title}</h1></div>
    <div class="head-r">${extra}<button class="iconbtn" data-act="reload" aria-label="Neu laden">${icon.reload}</button></div></header>`;
}

// ---------- Outfit (Heute) ----------
function dayChips() {
  const t = todayISO();
  const days = Array.from({ length: 7 }, (_, i) => addDays(t, i));
  if (!days.includes(S.date)) days.push(S.date);
  return `<div class="chips">${days.map((d) => `<button class="chip ${d === S.date ? 'on' : ''}" data-act="day" data-date="${d}">${dayName(d)}${planOf(d).titel ? ' ●' : ''}</button>`).join('')}</div>`;
}

function wxCard(d) {
  const w = wxOf(d);
  const p = planOf(d);
  return `<div class="wx">
    <span class="wx-i">${wxIcon(w)}</span>
    <div><b>${w.tmax}° / ${w.tmin}°</b><span class="muted small">gefühlt tagsüber ca. ${feel(w)}° · Regen ${w.rain} %</span>
    <span class="muted tiny">${w.src === 'vorhersage' ? esc(ORT.name) : w.src === 'Richtwert' ? 'Richtwert für die Jahreszeit (noch keine Vorhersage)' : 'eigene Angabe für ' + esc(p.ort || 'diesen Tag')}</span></div>
  </div>`;
}

function anlassSeg(d) {
  const a = anlassOf(d);
  return `<div class="seg" role="group" aria-label="Anlass">${ANLAESSE.map((x) => `<button class="${x === a ? 'on' : ''}" data-act="anlass" data-a="${x}" data-date="${d}">${x}</button>`).join('')}</div>`;
}

function piece(slot, id, d) {
  const it = byId()[id];
  if (!it) return '';
  return `<figure class="pc pc-${slot}">
    <button class="pc-img" data-act="item" data-id="${esc(it.id)}" aria-label="${esc(itemName(it))} ansehen">${img(it)}</button>
    <figcaption><span class="pc-l">${esc(SLOT_LABEL[slot])}</span><span class="pc-n">${esc(itemName(it))}</span></figcaption>
    <button class="pc-swap" data-act="swap" data-slot="${slot}" data-date="${d}" aria-label="${esc(SLOT_LABEL[slot])} tauschen">${icon.swap}</button>
  </figure>`;
}

function board(ids, d) {
  const left = ['oben', 'unten'].map((s) => ids[s] ? piece(s, ids[s], d) : '').join('');
  const right = ['jacke', 'schicht', 'schuhe'].map((s) => ids[s] ? piece(s, ids[s], d) : '').join('');
  return `<div class="board"><div class="b-l">${left}</div><div class="b-r">${right}</div></div>`;
}

function viewHeute() {
  const d = S.date;
  const p = planOf(d);
  if (!S.items.length) {
    return header('Outfit', fmtLong(d)) + wxCard(d) +
      `<section class="card empty"><h2>Dein Schrank ist noch leer</h2>
      <p>Fotografier deine Teile – je ein Foto vom ganzen Teil und eins vom Etikett – und schick sie Claude im Chat. Claude trägt alles ein und schickt dir eine Import-Datei.</p>
      <p class="muted small">Oder trag Teile selbst ein: Schrank → „+ Teil“.</p>
      <button class="btn primary" data-act="tab" data-tab="schrank">Zum Schrank</button></section>`;
  }
  const o = outfitFor(d);
  const n = o.res.needs;
  const hs = hints(n, o.w, o.ids, byId());
  const miss = o.res.missing.map((s) => SLOT_LABEL[s]);
  const fb = o.res.fallbacks.map((s) => SLOT_LABEL[s]);
  const saved = p.items && Object.keys(p.items).length;
  const isSaved = saved && JSON.stringify(p.items) === JSON.stringify(o.ids);
  return header(p.titel ? esc(p.titel) : dayName(d), fmtLong(d)) + dayChips() + wxCard(d) + anlassSeg(d) +
    `<section class="outfit">
      <div class="o-h"><span class="cap">${isSaved ? (p.getragen ? 'Getragen ✓' : 'Für den Tag gemerkt') : 'Vorschlag'}</span>
        <span class="muted small">${o.a} · ${n.t}°</span></div>
      ${board(o.ids, d)}
      ${hs.length ? `<ul class="hints">${hs.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>` : ''}
      ${miss.length || fb.length ? `<div class="gap-note">${miss.length ? `Für ${esc(o.a)} fehlt dir: <b>${esc(miss.join(', '))}</b>. ` : ''}${fb.length ? `Für ${esc(fb.join(', '))} habe ich ersatzweise Teile genommen, die nicht für ${esc(o.a)} markiert sind. ` : ''}<button class="link" data-act="tab" data-tab="shop">Was fehlt mir?</button></div>` : ''}
      <div class="actions">
        <button class="btn" data-act="next" data-date="${d}">${icon.reload} Anderer Vorschlag</button>
        <button class="btn ${isSaved ? 'on' : 'primary'}" data-act="keep" data-date="${d}">${isSaved ? 'Gemerkt ✓' : 'Für den Tag merken'}</button>
        <button class="btn ${isSaved && p.getragen ? 'on' : ''}" data-act="worn" data-date="${d}">${isSaved && p.getragen ? 'Getragen ✓' : 'Heute getragen'}</button>
        <button class="btn ghost" data-act="fav" data-date="${d}">${icon.heart} Als Lieblings-Outfit</button>
      </div>
    </section>
    ${viewFavs(d)}`;
}

function viewFavs(d) {
  if (!S.outfits.length) return '';
  const b = byId();
  return `<section class="card"><div class="cap">Lieblings-Outfits</div>
    ${S.outfits.map((o) => {
      const ids = Object.values(o.data.items || {}).filter((id) => b[id]);
      return `<div class="fav">
        <div class="strip">${ids.map((id) => `<span class="th">${img(b[id])}</span>`).join('')}</div>
        <div class="fav-r"><span class="small">${esc(o.data.name || o.data.anlass || 'Outfit')}</span>
          <div class="row"><button class="btn small" data-act="usefav" data-id="${o.id}" data-date="${d}">Nehmen</button>
          <button class="iconbtn small" data-act="delfav" data-id="${o.id}" aria-label="Löschen">✕</button></div></div>
      </div>`;
    }).join('')}</section>`;
}

// ---------- Planer ----------
function viewPlaner() {
  const t = todayISO();
  const days = Array.from({ length: 14 }, (_, i) => addDays(t, i));
  const events = Object.entries(S.plan).filter(([d, p]) => d > addDays(t, 13) && p.titel).map(([d]) => d).sort();
  const b = byId();
  const row = (d) => {
    const p = planOf(d);
    const w = wxOf(d);
    const ids = p.items ? Object.values(p.items).filter((id) => b[id]) : [];
    return `<div class="prow ${p.titel ? 'ev' : ''}">
      <button class="pday" data-act="open" data-date="${d}"><b>${WD[parseISO(d).getDay()]}</b><span>${parseISO(d).getDate()}.${parseISO(d).getMonth() + 1}.</span></button>
      <div class="pmid" data-act="open" data-date="${d}">
        <div class="pt">${p.titel ? `<b>${esc(p.titel)}</b> · ` : ''}${esc(anlassOf(d))}</div>
        <div class="small muted">${wxIcon(w)} ${w.tmax}°/${w.tmin}°${w.src !== 'vorhersage' ? ` · ${esc(w.src)}` : ''}${p.getragen ? ' · getragen' : ''}</div>
        ${ids.length ? `<div class="strip sm">${ids.map((id) => `<span class="th">${img(b[id])}</span>`).join('')}</div>` : ''}
      </div>
      <button class="iconbtn small" data-act="event" data-date="${d}" aria-label="Tag bearbeiten">✎</button>
    </div>`;
  };
  return header('Planer', 'Nächste 2 Wochen') +
    `<div class="actions"><button class="btn primary" data-act="event">+ Termin oder Reise</button><button class="btn" data-act="packform">Packliste</button></div>
    ${S.pack ? viewPack() : ''}
    ${days.map(row).join('')}
    ${events.length ? `<div class="cap mt">Später</div>${events.map(row).join('')}` : ''}`;
}

function viewPack() {
  const { from, to } = S.pack;
  const b = byId();
  const list = {};
  let n = 0;
  const worn = wornMap(S.plan, from);
  for (let d = from; d <= to; d = addDays(d, 1)) {
    n++;
    const p = planOf(d);
    // gemerktes Outfit nehmen, sonst Vorschlag – je Tag andere Kombination, Getragenes zählt als „gerade angehabt“
    const ids = p.items && Object.keys(p.items).length ? p.items : suggest(S.items, wxOf(d), anlassOf(d), { seed: n, worn, ft: farbtyp(S.settings.stil) }).ids;
    for (const [slot, id] of Object.entries(ids)) if (b[id]) { (list[slot] = list[slot] || new Set()).add(id); if (slot !== 'jacke' && slot !== 'schuhe') worn[id] = 0; }
  }
  const done = S.pack.done || {};
  const line = (key, label, th = '') => `<label class="pk"><input type="checkbox" data-act="packchk" data-k="${esc(key)}" ${done[key] ? 'checked' : ''}>${th}<span>${label}</span></label>`;
  return `<section class="card"><div class="o-h"><span class="cap">Packliste ${fmtShort(from)} – ${fmtShort(to)} · ${n} Tage</span><button class="iconbtn small" data-act="packclose" aria-label="Schließen">✕</button></div>
    <p class="muted small">Aus den gemerkten Outfits, sonst aus den Vorschlägen für jeden Tag.</p>
    ${SLOTS.filter((s) => list[s]).map((s) => `<div class="pk-g">${esc(SLOT_LABEL[s])}</div>${[...list[s]].map((id) => line(id, esc(itemName(b[id])), `<span class="th">${img(b[id])}</span>`)).join('')}`).join('')}
    <div class="pk-g">Basics</div>
    ${line('unter', `${n + 1}× Unterwäsche`)}${line('socken', `${n + 1}× Socken`)}${line('schlaf', 'Schlafgewand')}${line('sport', 'Sportsachen?')}
  </section>`;
}

// ---------- Schrank ----------
function viewSchrank() {
  const groups = Object.keys(GROUPS);
  const counts = Object.fromEntries(groups.map((g) => [g, S.items.filter((it) => KATS[it.data.kat]?.group === g).length]));
  const q = S.q.trim().toLowerCase();
  const list = S.items.filter((it) =>
    (S.filter === 'alle' || (S.filter === 'fav' ? it.data.fav : S.filter === 'waesche' ? it.data.waesche : KATS[it.data.kat]?.group === S.filter)) &&
    (!S.fAnlass || (it.data.anlass || []).includes(S.fAnlass)) &&
    (!q || [it.data.name, it.data.marke, KATS[it.data.kat]?.name, FARBEN[it.data.farbe]?.n].join(' ').toLowerCase().includes(q)));
  const worn = wornMap(S.plan, todayISO());
  return header('Schrank', `${S.items.length} Teile`, `<button class="btn small primary" data-act="new">+ Teil</button>`) +
    `<div class="chips">
      <button class="chip ${S.filter === 'alle' ? 'on' : ''}" data-act="filter" data-f="alle">Alle</button>
      ${groups.filter((g) => counts[g]).map((g) => `<button class="chip ${S.filter === g ? 'on' : ''}" data-act="filter" data-f="${g}">${GROUPS[g]} <small>${counts[g]}</small></button>`).join('')}
      <button class="chip ${S.filter === 'fav' ? 'on' : ''}" data-act="filter" data-f="fav">♥</button>
      <button class="chip ${S.filter === 'waesche' ? 'on' : ''}" data-act="filter" data-f="waesche">In der Wäsche</button>
    </div>
    <div class="filters">
      <input type="search" id="q" placeholder="Suchen: Marke, Farbe, Teil" value="${esc(S.q)}">
      <select id="fAnlass"><option value="">Alle Anlässe</option>${ANLAESSE.map((a) => `<option ${S.fAnlass === a ? 'selected' : ''}>${a}</option>`).join('')}</select>
    </div>
    ${list.length ? `<div class="grid">${list.map((it) => `<button class="tile ${it.data.waesche ? 'dim' : ''}" data-act="item" data-id="${esc(it.id)}">
        ${img(it)}<span class="t-n">${esc(itemName(it))}</span>
        <span class="t-s">${esc([it.data.marke, it.data.groesse].filter(Boolean).join(' · ') || ' ')}</span>
        ${it.data.fav ? '<span class="t-fav">♥</span>' : ''}${it.data.waesche ? '<span class="t-w">Wäsche</span>' : worn[it.id] != null && worn[it.id] <= 2 ? '<span class="t-w">zuletzt getragen</span>' : ''}
      </button>`).join('')}</div>`
    : `<div class="card"><p class="muted">${S.items.length ? 'Nichts gefunden.' : 'Noch keine Teile. Schick Claude die Fotos im Chat oder leg selbst ein Teil an.'}</p></div>`}
    <section class="card"><div class="cap">Neue Teile von Claude</div>
      <p class="small">Fotos im Chat schicken → Claude schickt dir eine Import-Datei (.json) → hier einlesen.</p>
      <label class="btn">Import-Datei wählen<input type="file" id="importfile" accept=".json,application/json" hidden></label>
    </section>
    <div class="foot"><span class="muted small">Version ${VERSION}</span>${S.demo ? '' : '<button class="btn ghost small" data-act="logout">Abmelden</button>'}</div>`;
}

// ---------- Shopping ----------
function shopButtons(s, sz) {
  const q = encodeURIComponent(shopQuery({ ...s, groesse: s.groesse ?? sz }));
  // BestSecret filtert Herren schon über die Adresse; Größe lieber dort im Filter wählen, sonst findet die Suche oft nichts
  const qBs = encodeURIComponent(shopQuery({ ...s, groesse: '' }, { herren: false }));
  return `<div class="shops">${SHOPS.map(([n, f, copy]) => `<a class="btn small" href="${n === 'BestSecret' ? f(qBs) : f(q)}" target="_blank" rel="noopener"${copy ? ` data-act="copyq" data-q="${esc(decodeURIComponent(qBs))}" title="Öffnet die Suche bei BestSecret; der Suchtext wird zusätzlich kopiert"` : ''}>${n}</a>`).join('')}</div>`;
}

function viewShop() {
  const sz = sizes(S.items, S.settings.groessen || {});
  const gs = gaps(S.items);
  const br = brands(S.items);
  const s = { teil: '', farbe: '', marke: '', groesse: '', ...S.search };
  const sizeFor = (group) => sz[group === 'schicht' ? 'sakko' : group === 'jacke' ? 'oben' : group] || '';
  return header('Shopping', 'Was fehlt dir?') +
    `<section class="card stack"><div class="cap">Gezielt suchen</div>
      <form id="search" class="stack">
        <label>Was suchst du?<input name="teil" value="${esc(s.teil)}" placeholder="z. B. dunkles Sakko, weiße Sneaker" required></label>
        <div class="grid2">
          <label>Farbe<select name="farbe"><option value="">egal</option>${Object.entries(FARBEN).map(([k, f]) => `<option value="${k}" ${s.farbe === k ? 'selected' : ''}>${f.n}</option>`).join('')}</select></label>
          <label>Marke<input name="marke" list="brands" value="${esc(s.marke)}" placeholder="optional"></label>
        </div>
        <label>Größe<input name="groesse" value="${esc(s.groesse)}" placeholder="wird aus deinem Schrank genommen"></label>
        <datalist id="brands">${br.map((x) => `<option value="${esc(x)}">`).join('')}</datalist>
        <button class="btn primary" type="submit">Suche vorbereiten</button>
      </form>
      ${S.search.teil ? `<div class="res-box"><div class="small"><b>${esc(shopQuery({ ...s, groesse: s.groesse || '' }))}</b></div>${shopButtons(s, '')}
        <p class="muted tiny">Ergebnisse sind, wo möglich, nach dem günstigsten Preis sortiert. Für einen genauen Schnäppchen-Vergleich: Claude im Chat schreiben „Such mir die günstigsten Angebote für …“.</p></div>` : ''}
    </section>
    <div class="cap mt">Lücken in deinem Schrank</div>
    ${gs.length ? gs.map((g) => `<section class="card gap ${g.prio > 1 ? 'hi' : ''}">
        <div class="o-h"><b>${esc(g.titel)}</b>${g.prio > 1 ? '<span class="tag">wichtig</span>' : ''}</div>
        <p class="small muted">${esc(g.text)}</p>
        <p class="small">Vorschlag: <b>${esc(g.such.teil)}</b> in ${esc(FARBEN[g.such.farbe]?.n || '')}${sizeFor(g.group) ? `, Größe ${esc(sizeFor(g.group))}` : ''}${(g.marken || br)[0] ? ` – z. B. von ${esc((g.marken || br).slice(0, 2).join(' oder '))}` : ''}</p>
        ${shopButtons({ ...g.such }, sizeFor(g.group))}
      </section>`).join('') : '<div class="card"><p class="muted">Keine Lücken gefunden – gut sortiert!</p></div>'}
    <section class="card stack"><div class="cap">Deine Größen</div>
      <p class="muted small">Werden aus dem Schrank übernommen. Hier kannst du sie fix eintragen.</p>
      <form id="sizes" class="grid2">${Object.entries(SIZE_GROUPS).map(([k, n]) => `<label>${n}<input name="${k}" value="${esc(sz[k] || '')}"></label>`).join('')}
        <button class="btn" type="submit">Größen speichern</button></form>
    </section>
    ${br.length ? `<section class="card"><div class="cap">Deine Marken</div><p class="small">${br.map(esc).join(' · ')}</p></section>` : ''}`;
}


// ---------- Stilberater ----------
const swatch = (f) => `<span class="swc" title="${esc(FARBEN[f]?.n || f)}"><span style="background:${FARBEN[f]?.hex || '#ccc'}"></span>${esc(FARBEN[f]?.n || f)}</span>`;

function viewStilForm() {
  const p = S.settings.stil || {};
  const q = (k) => {
    const f = FRAGEN[k];
    const val = p[k];
    return `<fieldset><legend>${esc(f.q)}</legend>${f.hint ? `<p class="muted tiny">${esc(f.hint)}</p>` : ''}<div class="checks">${f.opts.map(([v, l]) =>
      `<label class="ck"><input type="${f.multi ? 'checkbox' : 'radio'}" name="${k}" value="${v}" ${(f.multi ? (val || []).includes(v) : val === v) ? 'checked' : ''}><span>${esc(l)}</span></label>`).join('')}</div></fieldset>`;
  };
  return `<div class="sh-h"><h2>Dein Stil-Profil</h2><button class="iconbtn" data-act="close" aria-label="Schließen">✕</button></div>
    <form id="stil" class="stack">
      <p class="muted small">Daraus ermittelt die App deinen Farbtyp und passt Tipps, Grundausstattung und Outfit-Vorschläge an. Unsicher beim Farbtyp? Schick Claude im Chat ein Foto bei Tageslicht – Claude trägt ihn ein.</p>
      ${['unterton', 'haar', 'augen', 'statur', 'stil', 'job'].map(q).join('')}
      <label>Farbtyp festlegen (optional)<select name="farbtyp"><option value="">automatisch ermitteln</option>${FARBTYPEN.map(([k, n]) => `<option value="${k}" ${p.farbtyp === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <button class="btn primary big" type="submit">Speichern</button>
    </form>`;
}

function viewStil() {
  const p = S.settings.stil;
  if (!p) {
    return header('Stil', 'Dein persönlicher Berater') +
      `<section class="card stack"><h2>Was passt zu dir?</h2>
        <p>Beantworte sechs kurze Fragen – Haut, Haare, Augen, Statur, Stil und Job. Dann sagt dir die App, welche Farben dir stehen, welche Schnitte dir schmeicheln und was dir für Job und Freizeit noch fehlt.</p>
        <button class="btn primary" data-act="stilform">Stil-Profil anlegen</button></section>`;
  }
  const ft = farbtyp(p);
  const caps = capsule(S.items, p);
  const bad = farbCheck(S.items, p);
  const sz = sizes(S.items, S.settings.groessen || {});
  const have = new Set(S.items.map((it) => it.data.farbe));
  const ideen = ft ? ft.gut.filter((f) => !FARBEN[f]?.neutral && !have.has(f)).slice(0, 3) : [];
  const IDEE_TEIL = ['Polo', 'Pullover', 'Overshirt'];
  return header('Stil', ft ? `${esc(ft.name)} · ${esc(ft.kurz)}` : 'Dein persönlicher Berater', `<button class="btn small" data-act="stilform">Profil</button>`) +
    (ft ? `<section class="card"><div class="cap">Deine Farben</div>
      <div class="swl">${ft.gut.map(swatch).join('')}</div>
      <div class="cap mt">Eher meiden (nahe am Gesicht)</div>
      <div class="swl dim">${ft.meiden.map(swatch).join('')}</div>
      <p class="small mt">${esc(ft.tipp)}</p></section>` : '') +
    `<div class="cap mt">Grundausstattung</div>
    ${caps.map((c) => `<details class="card cap-a" ${c.ok < c.total ? 'open' : ''}>
      <summary><b>${esc(c.anlass)}</b><span class="prog"><i style="width:${Math.round(c.ok / c.total * 100)}%"></i></span><span class="small muted">${c.ok}/${c.total}</span></summary>
      ${c.rows.map((r) => {
        const done = r.have >= r.n;
        const g = KATS[r.kat]?.group;
        const size = g === 'extra' ? '' : sz[g === 'unten' ? 'unten' : g === 'schuhe' ? 'schuhe' : r.kat === 'sakko' || r.kat === 'anzughose' ? 'sakko' : r.kat === 'hemd' ? 'hemd' : 'oben'];
        return `<div class="cr ${done ? 'ok' : ''}"><span class="ci">${done ? '✓' : r.have ? '◐' : '○'}</span>
          <div class="cm"><div>${esc(r.label)} <span class="muted small">${r.have}/${r.n}</span></div>
          ${done ? '' : `<div class="small muted">Tipp: ${esc(r.teil)} in ${esc(FARBEN[r.farbe]?.n || '')}${size ? `, Größe ${esc(size)}` : ''}</div>${shopButtons({ teil: r.teil, farbe: r.farbe }, size)}`}</div></div>`;
      }).join('')}
    </details>`).join('')}
    ${ideen.length ? `<section class="card"><div class="cap">Ideen, die zu dir passen</div>
      <p class="small muted">Farben aus deiner Palette, die dir im Schrank noch fehlen – bringen Abwechslung, ohne dass es zu bunt wird.</p>
      ${ideen.map((f, i) => `<div class="cr"><span class="ci">${swatch(f)}</span><div class="cm"><div>${IDEE_TEIL[i]} in ${esc(FARBEN[f].n)}</div>${shopButtons({ teil: IDEE_TEIL[i], farbe: f }, sz.oben)}</div></div>`).join('')}
    </section>` : ''}
    ${bad.length ? `<section class="card"><div class="cap">Farb-Check</div>
      <p class="small muted">Diese Teile sind in Farben, die dir laut Farbtyp nahe am Gesicht weniger schmeicheln. Kein Grund zum Aussortieren – kombinier sie mit einem Sakko oder Pullover in deinen Farben darüber.</p>
      <div class="strip wrap">${bad.map((it) => `<button class="th lg" data-act="item" data-id="${esc(it.id)}" title="${esc(itemName(it))}">${img(it)}</button>`).join('')}</div></section>` : ''}
    ${tipps(p).map((t) => `<section class="card"><div class="cap">${esc(t.t)}</div><ul class="tl">${t.l.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>`).join('')}
    <p class="muted small">Persönliche Beratung mit Fotos von dir oder einem Outfit: einfach Claude im Chat fragen.</p>`;
}

// ---------- Blätter (Detail, Formulare) ----------
function viewSheet() {
  const sh = S.sheet;
  if (sh.type === 'item') return viewItem(byId()[sh.id]);
  if (sh.type === 'form') return viewForm(sh.id ? byId()[sh.id] : null);
  if (sh.type === 'event') return viewEventForm(sh.date);
  if (sh.type === 'pack') return viewPackForm();
  if (sh.type === 'stil') return viewStilForm();
  return '';
}

function viewItem(it) {
  if (!it) return '<p>Nicht gefunden.</p>';
  const d = it.data;
  const k = KATS[d.kat] || {};
  const worn = wornMap(S.plan, todayISO())[it.id];
  const timesWorn = Object.values(S.plan).filter((p) => p.getragen && Object.values(p.items || {}).includes(it.id)).length;
  const sz = d.groesse || sizes(S.items, S.settings.groessen || {})[sizeGroupOf(d.kat)];
  return `<div class="sh-h"><h2>${esc(itemName(it))}</h2><button class="iconbtn" data-act="close" aria-label="Schließen">✕</button></div>
    <div class="detail-img">${img(it)}</div>
    ${it.etikett && S.urls[it.etikett] ? `<details class="small"><summary>Etikett-Foto</summary><img class="etikett" src="${esc(S.urls[it.etikett])}" alt="Etikett"></details>` : ''}
    <dl class="facts">
      <dt>Art</dt><dd>${esc(k.name || '–')}</dd>
      <dt>Farbe</dt><dd><span class="dot" style="background:${FARBEN[d.farbe]?.hex || '#ccc'}"></span>${esc(FARBEN[d.farbe]?.n || '–')}${d.muster && d.muster !== 'uni' ? ', ' + esc(d.muster) : ''}</dd>
      <dt>Marke</dt><dd>${esc(d.marke || '–')}</dd>
      <dt>Größe</dt><dd>${esc(d.groesse || '–')}</dd>
      ${d.material ? `<dt>Material</dt><dd>${esc(d.material)}</dd>` : ''}
      <dt>Wärme</dt><dd>${['', 'leicht', 'mittel', 'warm'][d.warm || k.warm || 1]}${d.regen ? ' · regenfest' : ''}</dd>
      <dt>Anlass</dt><dd>${esc((d.anlass || []).join(', ') || '–')}</dd>
      <dt>Getragen</dt><dd>${timesWorn ? `${timesWorn}× · zuletzt ${worn === 0 ? 'heute' : worn === 1 ? 'gestern' : `vor ${worn} Tagen`}` : 'noch nicht erfasst'}</dd>
      ${d.notiz ? `<dt>Notiz</dt><dd>${esc(d.notiz)}</dd>` : ''}
    </dl>
    <div class="actions">
      <button class="btn ${d.fav ? 'on' : ''}" data-act="toggle" data-k="fav" data-id="${esc(it.id)}">${d.fav ? '♥ Lieblingsteil' : '♡ Lieblingsteil'}</button>
      <button class="btn ${d.waesche ? 'on' : ''}" data-act="toggle" data-k="waesche" data-id="${esc(it.id)}">${d.waesche ? 'In der Wäsche ✓' : 'In die Wäsche'}</button>
      <button class="btn" data-act="edit" data-id="${esc(it.id)}">Bearbeiten</button>
    </div>
    <div class="cap mt">Ähnliches oder Ersatz suchen</div>
    ${shopButtons({ teil: k.name, farbe: d.farbe, marke: d.marke }, sz)}
    <button class="btn ghost danger mt" data-act="delete" data-id="${esc(it.id)}">Teil löschen</button>`;
}

function viewForm(it) {
  const d = it?.data || { kat: 'tshirt', farbe: 'weiss', muster: 'uni', anlass: KATS.tshirt.anlass };
  const k = KATS[d.kat] || KATS.tshirt;
  const opts = Object.entries(GROUPS).map(([g, gn]) => `<optgroup label="${gn}">${KAT_LIST.filter((x) => KATS[x].group === g).map((x) => `<option value="${x}" ${d.kat === x ? 'selected' : ''}>${KATS[x].name}</option>`).join('')}</optgroup>`).join('');
  return `<div class="sh-h"><h2>${it ? 'Teil bearbeiten' : 'Neues Teil'}</h2><button class="iconbtn" data-act="close" aria-label="Schließen">✕</button></div>
    <form id="item" class="stack" data-id="${esc(it?.id || '')}">
      <div class="grid2">
        <label class="photo">Foto${it?.foto ? ' (ersetzen)' : ''}<input type="file" name="foto" accept="image/*"></label>
        <label class="photo">Etikett<input type="file" name="etikett" accept="image/*"></label>
      </div>
      <label>Art<select name="kat" id="katsel">${opts}</select></label>
      <label>Bezeichnung<input name="name" value="${esc(d.name || '')}" placeholder="z. B. Hemd hellblau Oxford"></label>
      <fieldset><legend>Farbe</legend><div class="swatches">${Object.entries(FARBEN).map(([key, f]) => `<label class="sw" title="${f.n}"><input type="radio" name="farbe" value="${key}" ${d.farbe === key ? 'checked' : ''}><span style="background:${f.hex}"></span><small>${f.n}</small></label>`).join('')}</div></fieldset>
      <div class="grid2">
        <label>Muster<select name="muster">${MUSTER.map((m) => `<option ${d.muster === m ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
        <label>Wärme<select name="warm">${[1, 2, 3].map((w) => `<option value="${w}" ${(d.warm || k.warm) === w ? 'selected' : ''}>${['', 'leicht', 'mittel', 'warm'][w]}</option>`).join('')}</select></label>
        <label>Marke<input name="marke" list="brands2" value="${esc(d.marke || '')}"></label>
        <label>Größe<input name="groesse" value="${esc(d.groesse || '')}"></label>
      </div>
      <datalist id="brands2">${brands(S.items).map((x) => `<option value="${esc(x)}">`).join('')}</datalist>
      <label>Material<input name="material" value="${esc(d.material || '')}" placeholder="optional, z. B. 100 % Baumwolle"></label>
      <fieldset><legend>Passt für</legend><div class="checks">${ANLAESSE.map((a) => `<label class="ck"><input type="checkbox" name="anlass" value="${a}" ${(d.anlass || []).includes(a) ? 'checked' : ''}><span>${a}</span></label>`).join('')}</div></fieldset>
      <label class="ck inline"><input type="checkbox" name="regen" ${d.regen ? 'checked' : ''}><span>regenfest</span></label>
      <label>Notiz<input name="notiz" value="${esc(d.notiz || '')}"></label>
      <button class="btn primary big" type="submit">Speichern</button>
    </form>`;
}

function viewEventForm(date) {
  const d = date || addDays(todayISO(), 1);
  const p = planOf(d);
  return `<div class="sh-h"><h2>${date ? fmtLong(d) : 'Termin oder Reise'}</h2><button class="iconbtn" data-act="close" aria-label="Schließen">✕</button></div>
    <form id="event" class="stack">
      ${date ? `<input type="hidden" name="date" value="${d}">` : `<div class="grid2"><label>Von<input type="date" name="date" value="${d}" required></label><label>Bis (bei Reisen)<input type="date" name="bis"></label></div>`}
      <label>Titel<input name="titel" value="${esc(p.titel || '')}" placeholder="z. B. Hochzeit, Kundentermin, Finnland"></label>
      <label>Anlass<select name="anlass">${ANLAESSE.map((a) => `<option ${anlassOf(d) === a ? 'selected' : ''}>${a}</option>`).join('')}</select></label>
      <fieldset><legend>Wetter vor Ort (nur bei Reisen oder fernen Terminen)</legend>
        <div class="grid2"><label>Ort<input name="ort" value="${esc(p.ort || '')}" placeholder="optional"></label>
        <label>Höchst °C<input name="tmax" inputmode="numeric" value="${esc(p.temp?.tmax ?? '')}"></label>
        <label>Tiefst °C<input name="tmin" inputmode="numeric" value="${esc(p.temp?.tmin ?? '')}"></label></div>
      </fieldset>
      <button class="btn primary big" type="submit">Speichern</button>
      ${p.titel || p.temp ? `<button class="btn ghost danger" type="button" data-act="clearday" data-date="${d}">Termin entfernen</button>` : ''}
    </form>`;
}

function viewPackForm() {
  const t = todayISO();
  return `<div class="sh-h"><h2>Packliste</h2><button class="iconbtn" data-act="close" aria-label="Schließen">✕</button></div>
    <form id="pack" class="stack"><div class="grid2">
      <label>Von<input type="date" name="from" value="${addDays(t, 1)}" required></label>
      <label>Bis<input type="date" name="to" value="${addDays(t, 3)}" required></label></div>
      <p class="muted small">Tipp: Für Reisen erst im Planer einen Termin mit dem Wetter vor Ort anlegen.</p>
      <button class="btn primary big" type="submit">Packliste erstellen</button></form>`;
}

function viewDbMissing() {
  return header('Fast fertig', 'Einrichtung') +
    `<section class="card stack"><p>Die Datenbank für den Kleiderschrank fehlt noch.</p>
    <p class="small">Supabase öffnen (Projekt vom Essensplaner) → SQL Editor → New query → Inhalt von <b>supabase/schema.sql</b> einfügen → Run. Danach hier neu laden.</p>
    <button class="btn primary" data-act="reload">Neu laden</button></section>`;
}

// ---------- Fotos ----------
async function shrink(file, max = 1000) {
  const bmp = await createImageBitmap(file);
  const r = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * r); c.height = Math.round(bmp.height * r);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return await new Promise((res) => c.toBlob(res, 'image/webp', 0.82));
}

async function upload(path, blob) {
  const { error } = await sb.storage.from(BUCKET).upload(path, blob, { upsert: true, contentType: blob.type || 'image/webp' });
  if (error) throw error;
  delete S.urls[path];
  await signUrls([path]);
  return path;
}

const dataUrlToBlob = async (u) => (await fetch(u)).blob();

async function importFile(file) {
  const j = JSON.parse(await file.text());
  const list = j.items || [];
  if (!list.length) throw new Error('Die Datei enthält keine Teile.');
  let n = 0;
  for (const x of list) {
    const id = x.id && /^[0-9a-f-]{36}$/i.test(x.id) ? x.id : uuid();
    const row = { id, data: x.data || {}, updated_at: new Date().toISOString() };
    if (S.demo) {
      S.items = S.items.filter((it) => it.id !== id).concat({ id, data: row.data, foto: null });
    } else {
      if (x.foto_b64) row.foto = await upload(`items/${id}.webp`, await dataUrlToBlob(x.foto_b64));
      if (x.etikett_b64) row.etikett = await upload(`items/${id}-etikett.webp`, await dataUrlToBlob(x.etikett_b64));
      const { error } = await sb.from('kl_items').upsert(row);
      if (error) throw error;
    }
    n++;
    S.info = `Import läuft … ${n} von ${list.length}`; render();
  }
  if (!S.demo) await loadData();
  S.cur = {};
  return n;
}

// ---------- Aktionen ----------
async function saveItem(f) {
  const fd = new FormData(f);
  const id = f.dataset.id || uuid();
  const old = byId()[id];
  const data = {
    ...(old?.data || {}),
    kat: fd.get('kat'), name: fd.get('name').trim(), farbe: fd.get('farbe') || '', muster: fd.get('muster'),
    warm: parseInt(fd.get('warm'), 10), marke: fd.get('marke').trim(), groesse: fd.get('groesse').trim(),
    material: fd.get('material').trim(), anlass: fd.getAll('anlass'), regen: !!fd.get('regen'), notiz: fd.get('notiz').trim()
  };
  if (!data.name) data.name = `${KATS[data.kat]?.name || 'Teil'} ${FARBEN[data.farbe]?.n || ''}`.trim();
  const row = { id, data, foto: old?.foto || null, etikett: old?.etikett || null };
  const foto = fd.get('foto'), et = fd.get('etikett');
  if (S.demo) {
    S.items = S.items.filter((x) => x.id !== id).concat(row);
  } else {
    S.info = 'Speichere …'; render();
    if (foto && foto.size) row.foto = await upload(`items/${id}.webp`, await shrink(foto));
    if (et && et.size) row.etikett = await upload(`items/${id}-etikett.webp`, await shrink(et, 1400));
    const { error } = await sb.from('kl_items').upsert({ ...row, updated_at: new Date().toISOString() });
    if (error) throw error;
    S.items = S.items.filter((x) => x.id !== id).concat(row);
  }
  S.cur = {};
  S.sheet = { type: 'item', id };
}

async function patchItem(id, patch) {
  const it = byId()[id];
  it.data = { ...it.data, ...patch };
  S.cur = {};
  if (S.demo) return;
  const { error } = await sb.from('kl_items').update({ data: it.data, updated_at: new Date().toISOString() }).eq('id', id);
  if (error) throw error;
}

async function deleteItem(id) {
  const it = byId()[id];
  S.items = S.items.filter((x) => x.id !== id);
  S.cur = {};
  if (S.demo || !it) return;
  const { error } = await sb.from('kl_items').delete().eq('id', id);
  if (error) throw error;
  const paths = [it.foto, it.etikett].filter(Boolean);
  if (paths.length) await sb.storage.from(BUCKET).remove(paths);
}

function swap(d, slot) {
  const o = outfitFor(d);
  const list = o.res.cand[slot] || [];
  const optional = (slot === 'jacke' && o.res.needs.jacke !== 'ja') || (slot === 'schicht' && o.res.needs.schicht !== 'ja');
  const cycle = optional ? [...list, null] : list;
  if (!cycle.length) return;
  const i = cycle.indexOf(o.ids[slot] ?? null);
  const next = cycle[(i + 1) % cycle.length];
  if (next) o.ids[slot] = next; else delete o.ids[slot];
  o.source = 'angepasst';
}

function flash(msg) { S.info = msg; render(); setTimeout(() => { if (S.info === msg) { S.info = ''; render(); } }, 2200); }

document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const a = b.dataset.act;
  if (a === 'packchk') return;
  if (a === 'copyq') {
    // Link öffnet sich normal, vorher Suchtext in die Zwischenablage
    try { await navigator.clipboard.writeText(b.dataset.q); flash('BestSecret-Suche geöffnet (Suchtext auch kopiert)'); } catch (_) { flash('Suche nach: ' + b.dataset.q); }
    return;
  }
  try {
    if (a === 'tab') { S.tab = b.dataset.tab; S.err = ''; S.sheet = null; render(); window.scrollTo(0, 0); }
    else if (a === 'day') { S.date = b.dataset.date; render(); }
    else if (a === 'open') { S.date = b.dataset.date; S.tab = 'heute'; render(); window.scrollTo(0, 0); }
    else if (a === 'anlass') {
      const d = b.dataset.date;
      await savePlan(d, { anlass: b.dataset.a, items: undefined, getragen: undefined });
      delete S.seed[d]; render();
    }
    else if (a === 'next') { const d = b.dataset.date; S.seed[d] = (S.seed[d] || 1) + 1; render(); }
    else if (a === 'swap') { swap(b.dataset.date, b.dataset.slot); render(); }
    else if (a === 'keep') {
      const d = b.dataset.date; const o = outfitFor(d);
      await savePlan(d, { items: { ...o.ids }, anlass: o.a });
      delete S.seed[d]; S.cur[d] = null; flash('Für ' + dayName(d) + ' gemerkt');
    }
    else if (a === 'worn') {
      const d = b.dataset.date; const o = outfitFor(d); const p = planOf(d);
      const same = p.items && JSON.stringify(p.items) === JSON.stringify(o.ids);
      await savePlan(d, { items: { ...o.ids }, anlass: o.a, getragen: !(same && p.getragen) });
      delete S.seed[d]; S.cur[d] = null; render();
    }
    else if (a === 'fav') {
      const o = outfitFor(b.dataset.date);
      const name = `${o.a} · ${Object.values(o.ids).map((id) => itemName(byId()[id])).slice(0, 2).join(' + ')}`;
      const row = { id: uuid(), data: { items: { ...o.ids }, anlass: o.a, name } };
      if (!S.demo) { const { error } = await sb.from('kl_outfits').insert(row); if (error) throw error; }
      S.outfits.unshift(row); flash('Lieblings-Outfit gespeichert');
    }
    else if (a === 'usefav') {
      const o = S.outfits.find((x) => x.id === b.dataset.id); const d = b.dataset.date;
      await savePlan(d, { items: { ...o.data.items }, anlass: o.data.anlass });
      delete S.seed[d]; S.cur[d] = null; render(); window.scrollTo(0, 0);
    }
    else if (a === 'delfav') {
      if (!S.demo) { const { error } = await sb.from('kl_outfits').delete().eq('id', b.dataset.id); if (error) throw error; }
      S.outfits = S.outfits.filter((x) => x.id !== b.dataset.id); render();
    }
    else if (a === 'filter') { S.filter = b.dataset.f; render(); }
    else if (a === 'item') { S.sheet = { type: 'item', id: b.dataset.id }; render(); }
    else if (a === 'new') { S.sheet = { type: 'form' }; render(); }
    else if (a === 'edit') { S.sheet = { type: 'form', id: b.dataset.id }; render(); }
    else if (a === 'close') { S.sheet = null; render(); }
    else if (a === 'toggle') { const it = byId()[b.dataset.id]; await patchItem(b.dataset.id, { [b.dataset.k]: !it.data[b.dataset.k] }); render(); }
    else if (a === 'delete') {
      if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Wirklich löschen? Nochmal tippen'; return; }
      await deleteItem(b.dataset.id); S.sheet = null; flash('Gelöscht');
    }
    else if (a === 'event') { S.sheet = { type: 'event', date: b.dataset.date || null }; render(); }
    else if (a === 'clearday') { const d = b.dataset.date; await savePlan(d, { titel: undefined, temp: undefined, ort: undefined }); S.sheet = null; render(); }
    else if (a === 'packform') { S.sheet = { type: 'pack' }; render(); }
    else if (a === 'stilform') { S.sheet = { type: 'stil' }; render(); }
    else if (a === 'packclose') { S.pack = null; render(); }
    else if (a === 'reload') { S.info = ''; S.cur = {}; await loadAll(); render(); flash('Aktualisiert'); }
    else if (a === 'demo') { S.demo = true; S.items = DEMO_ITEMS.map((x) => ({ ...x, data: { ...x.data } })); S.err = ''; await loadAll(); render(); }
    else if (a === 'logout') {
      if (S.demo) { S.demo = false; S.items = []; S.plan = {}; S.outfits = []; S.cur = {}; S.tab = 'heute'; return render(); }
      await sb.auth.signOut(); S.user = null; S.me = null; render();
    }
    else if (a === 'loginmode') { S.loginMode = S.loginMode === 'login' ? 'register' : 'login'; S.err = ''; render(); }
  } catch (err) { S.err = err.message || String(err); render(); }
});

document.addEventListener('change', async (e) => {
  const t = e.target;
  try {
    if (t.id === 'fAnlass') { S.fAnlass = t.value; render(); }
    else if (t.dataset?.act === 'packchk') { S.pack.done = { ...(S.pack.done || {}), [t.dataset.k]: t.checked }; }
    else if (t.id === 'katsel') {
      const k = KATS[t.value]; const f = t.form;
      f.querySelectorAll('input[name="anlass"]').forEach((c) => { c.checked = k.anlass.includes(c.value); });
      f.warm.value = String(k.warm);
    }
    else if (t.id === 'importfile' && t.files[0]) {
      const n = await importFile(t.files[0]); t.value = ''; flash(`${n} Teile importiert`);
    }
  } catch (err) { S.err = 'Import fehlgeschlagen: ' + (err.message || err); render(); }
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'q') {
    S.q = e.target.value;
    const pos = e.target.selectionStart;
    render();
    const q = document.getElementById('q'); if (q) { q.focus(); q.setSelectionRange(pos, pos); }
  }
});

document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target;
  try {
    if (f.id === 'login') {
      const email = f.email.value.trim(), password = f.pw.value;
      const res = S.loginMode === 'register' ? await sb.auth.signUp({ email, password }) : await sb.auth.signInWithPassword({ email, password });
      if (res.error) throw res.error;
      if (!res.data.session) { S.err = 'Konto angelegt – bitte die Bestätigungs-Mail öffnen und dann anmelden.'; S.loginMode = 'login'; return render(); }
      S.err = ''; await start(res.data.session);
    } else if (f.id === 'item') {
      await saveItem(f); flash('Gespeichert');
    } else if (f.id === 'event') {
      const fd = new FormData(f);
      const from = fd.get('date'); const to = fd.get('bis') || from;
      const tmax = parseInt(fd.get('tmax'), 10), tmin = parseInt(fd.get('tmin'), 10);
      const temp = Number.isFinite(tmax) ? { tmax, tmin: Number.isFinite(tmin) ? tmin : tmax - 8 } : undefined;
      for (let d = from; d <= to; d = addDays(d, 1)) {
        await savePlan(d, { titel: fd.get('titel').trim() || undefined, anlass: fd.get('anlass'), ort: fd.get('ort').trim() || undefined, temp, items: undefined, getragen: undefined });
        S.cur[d] = null;
      }
      S.sheet = null; flash('Gespeichert');
    } else if (f.id === 'pack') {
      const fd = new FormData(f);
      S.pack = { from: fd.get('from'), to: fd.get('to') < fd.get('from') ? fd.get('from') : fd.get('to'), done: {} };
      S.sheet = null; render();
    } else if (f.id === 'search') {
      const fd = new FormData(f);
      const teil = fd.get('teil').trim();
      const sz = sizes(S.items, S.settings.groessen || {});
      const guess = Object.entries(KATS).find(([, k]) => teil.toLowerCase().includes(k.name.toLowerCase()));
      const groesse = fd.get('groesse').trim() || (guess ? sz[sizeGroupOf(guess[0])] : '');
      S.search = { teil, farbe: fd.get('farbe'), marke: fd.get('marke').trim(), groesse };
      render();
    } else if (f.id === 'stil') {
      const fd = new FormData(f);
      const data = {};
      for (const [k, def] of Object.entries(FRAGEN)) data[k] = def.multi ? fd.getAll(k) : (fd.get(k) || '');
      data.farbtyp = fd.get('farbtyp') || '';
      S.settings.stil = data; S.cur = {};
      if (!S.demo) { const { error } = await sb.from('kl_settings').upsert({ id: 'stil', data, updated_at: new Date().toISOString() }); if (error) throw error; }
      S.sheet = null; flash('Stil-Profil gespeichert');
    } else if (f.id === 'sizes') {
      const data = Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, String(v).trim()]).filter(([, v]) => v));
      S.settings.groessen = data;
      if (!S.demo) { const { error } = await sb.from('kl_settings').upsert({ id: 'groessen', data, updated_at: new Date().toISOString() }); if (error) throw error; }
      flash('Größen gespeichert');
    }
  } catch (err) { S.err = err.message || String(err); render(); }
});

async function start(session) {
  S.user = session?.user || null;
  if (!S.user) return render();
  const { data, error } = await sb.from('members').select('person').ilike('email', S.user.email).maybeSingle();
  S.me = error ? null : data?.person || null;
  await loadAll();
  render();
}

document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState === 'visible' && S.me && !S.sheet && !S.demo) {
    try { await loadData(); render(); } catch (e) { /* still */ }
  }
});

if (new URLSearchParams(location.search).has('demo')) {
  S.demo = true; S.items = DEMO_ITEMS.map((x) => ({ ...x, data: { ...x.data } }));
  loadAll().then(render);
} else {
  sb.auth.getSession().then(({ data }) => start(data.session)).catch((e) => { S.err = e.message; render(); });
}
