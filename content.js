// Texts, projects, photos and concerts live in data/*.json and are edited at https://app.pagescms.org (forms: .pages.yml).
// This file loads them, turns every text into [English, Dutch, Russian] and starts common.js and the script of the page.

// Page colours: [deep, near the surface]
const FILL = {
  top: ['#000', '#000'], photography: ['#fff', '#fff'], concerts: ['#000', '#000'],
  contact: ['#bfc3bc', '#bfc3bc'], tide: ['#000', '#000'],
};

// A picture that holds on to two letters of the name: picture width, both hands in it, and where they hold the last word:
// [letter, distance from its left edge in font sizes, minus = from its right edge]
const HANG = { 'pride-hang': { width: 1076, hands: [[110, 238], [899, 222]], hold: [[1, .2], [3, -.37]] } };

const PAGE = document.currentScript.dataset.page;
let T, ABOUT, PROJECTS, GENRES, SERIES, ACTS, REPORTS;
{
  const get = name => fetch(`data/${name}.json`, { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject(new Error(`${name}: ${r.status}`)));
  const tr = t => [t?.en || '', t?.nl || t?.en || '', t?.ru || t?.en || ''];
  const stem = path => path.split('/').pop().replace(/^cut-|\.\w+$/g, '');

  Promise.all(['texts', 'about', 'projects', 'photos', 'photo-notes', 'concerts', 'reportage'].map(get)).then(([texts, about, projects, photos, notes, concerts, reportage]) => {
    T = Object.fromEntries(Object.values(texts).flatMap(Object.entries).map(([k, t]) => [k, tr(t)]));
    ABOUT = about.map(b => ({ line: tr(b.line), text: tr(b.text), kit: b.kit || '' }));
    PROJECTS = projects.filter(p => p.poster).map(p => ({
      id: p.id, name: p.name, cut: stem(p.poster), poster: p.poster, alt: tr(p.posterAlt), hang: /\S \S/.test(p.name) ? HANG[stem(p.poster)] : undefined,
      fill: [p.color, p.colorTop || p.color], ink: p.ink, row: p.low ? 'clamp(250px,26vw,460px)' : '',
      line: tr(p.line), text: tr(p.text), role: tr(p.role), tools: p.tools || '', link: p.link,
      extra: (p.extra || []).map(e => [tr(e.label), tr(e.value)]),
      images: (p.images || []).filter(m => m.image).map(m => [m.image, tr(m.alt)]),
    }));
    const known = new Map(notes.map(n => [n.image, n]));   // description and face point of a photo, both optional
    const look = file => { const n = known.get(file); return { file, x: (n?.x ?? 50) / 100, y: (n?.y ?? 35) / 100, alt: tr(n?.alt) }; };
    const shots = g => [g.photos, ...(g.shoots || []).map(s => s.photos)].flat().map(p => p?.image || p).filter(Boolean);
    GENRES = photos.map(g => ({ id: g.id, name: tr(g.name), color: g.color, url: shots(g).length ? `#${g.id}` : g.link || '' }));
    SERIES = photos.filter(g => shots(g).length).map(g => ({ id: g.id, screen: g.screen || Infinity, photos: shots(g).map(look) })).sort((a, b) => a.screen - b.screen || 0);
    const album = a => [a.name, a.latin || '', (a.date || '').split('-').reverse().join('.'), a.link || '', shots(a).map(look)];
    ACTS = concerts.map(album); REPORTS = reportage.map(album);
    for (const src of ['common.js?v=23', PAGE]) document.head.append(Object.assign(document.createElement('script'), { src, async: false }));
  });
}
