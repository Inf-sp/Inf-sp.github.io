// Texts, projects, photos and shows live in data/*.json and are edited at https://app.pagescms.org (forms: .pages.yml).
// This file loads them, turns every text into [English, Dutch, Russian] and starts the scripts of the page.

const VERSION = new URL(document.currentScript.src).search;   // ?v=N of this file in index.html counts for the other scripts too

// Page colours: [deep, near the surface]
const FILL = {
  top: ['#000', '#000'], photography: ['#000', '#000'],
  contact: ['#bfc3bc', '#bfc3bc'], tide: ['#000', '#000'],
};

// A picture that holds on to two letters of the name: picture width, both hands in it, and where they hold the last word:
// [letter, distance from its left edge in font sizes, minus = from its right edge]
const HANG = { 'pride-hang': { width: 1076, hands: [[110, 238], [899, 222]], hold: [[1, .2], [3, -.37]] } };

let T, ABOUT, PROJECTS, GENRES, SERIES, SHOWS;
{
  // one more try after a failure; a file that is still missing leaves its part of the page out, the rest works
  const load = name => fetch(`data/${name}.json`, { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject(new Error(r.status)));
  const get = name => load(name).catch(() => new Promise(go => setTimeout(go, 700)).then(() => load(name))).catch(e => { console.warn(`data/${name}.json:`, e.message); return null; });
  const tr = t => [t?.en || '', t?.nl || t?.en || '', t?.ru || t?.en || ''];
  const stem = path => path.split('/').pop().replace(/^cut-|\.\w+$/g, '');

  Promise.all(['texts', 'about', 'projects', 'photos', 'photo-notes', 'shows'].map(get)).then(([texts, about, projects, photos, notes, shows]) => {
    if (!projects && !photos && !shows) document.querySelector('#top .intro').textContent = 'The page did not load. Please try again in a minute.';
    const said = Object.fromEntries(Object.values(texts || {}).flatMap(Object.entries).map(([k, t]) => [k, tr(t)]));
    T = new Proxy(said, { get: (o, k) => o[k] || Array(3).fill(k[0].toUpperCase() + k.slice(1)) });   // without the texts a button shows its key: Open, Close, Role
    ABOUT = (about || []).map(b => ({ line: tr(b.line), text: tr(b.text), kit: b.kit || '' }));
    PROJECTS = (projects || []).filter(p => p.poster).map(p => ({
      id: p.id, name: p.name, cut: stem(p.poster), poster: p.poster, alt: tr(p.posterAlt), hang: /\S \S/.test(p.name) ? HANG[stem(p.poster)] : undefined,
      fill: [p.color, p.colorTop || p.color], ink: p.ink, row: p.low ? 'clamp(250px,26vw,460px)' : '',
      line: tr(p.line), text: tr(p.text), role: tr(p.role), tools: p.tools || '', link: p.link,
      extra: (p.extra || []).map(e => [tr(e.label), tr(e.value)]),
      images: (p.images || []).filter(m => m.image).map(m => [m.image, tr(m.alt)]),
    }));
    const known = new Map((notes || []).map(n => [n.image, n]));   // description and face point of a photo, both optional
    const look = file => { const n = known.get(file); return { file, x: (n?.x ?? 50) / 100, y: (n?.y ?? 35) / 100, alt: tr(n?.alt) }; };
    const shots = g => [g.photos, ...(g.shoots || []).map(s => s.photos)].flat().map(p => p?.image || p).filter(Boolean);
    GENRES = (photos || []).map(g => ({ id: g.id, name: tr(g.name), color: g.color }));
    SERIES = (photos || []).filter(g => shots(g).length).map(g => ({ id: g.id, screen: g.screen || Infinity, photos: shots(g).map(look) })).sort((a, b) => a.screen - b.screen || 0);
    // newest first, whatever the order in the file; a show may hold several galleries, each with a name and a date of its own
    const newest = (a, b) => b.date.localeCompare(a.date), entry = a => ({ name: a.name || '', latin: a.latin || '', date: a.date || a.year || '', photos: shots(a).map(look) });
    SHOWS = (shows || []).map(a => {
      const own = entry(a), sets = [own, ...(a.galleries || []).map(entry)].filter(s => s.photos.length).sort(newest), dates = [own, ...sets].map(s => s.date).filter(Boolean).sort();
      return { ...own, link: a.link || '', sets, date: dates.at(-1) || '', years: [...new Set([dates[0], dates.at(-1)].map(d => (d || '').slice(0, 4)))].join('-') };   // 2025-2026
    }).sort(newest);
    for (const src of ['common.js', 'gallery.js', 'app.js']) document.head.append(Object.assign(document.createElement('script'), { src: src + VERSION, async: false }));
  });
}
