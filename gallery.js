// The gallery on the main page, one window high: a theme at the bottom shows its photos, the pointer or a tap opens one. The next screen lists concerts and reportage.
{
// photos stand in a row of narrow strips, the open strip shows its photo whole; genres with the same screen number share a row
const rows = [];
for (const { id, screen, photos } of SERIES) {
  const own = photos.map((p, i) => ({ ...p, id, first: !i })), row = rows.find(r => r.screen === screen && screen < Infinity);
  if (row) row.all.push(...own); else rows.push({ screen, all: own });
}
const plate = id => GENRES.find(g => g.url === '#' + id);
const copies = file => [540, 810, 1080, 1440].map(w => `${esc(file.replace(/^.*\/|\.\w+$/g, m => m.endsWith('/') ? 'sizes/' : `-${w}.webp`))} ${w}w`).join() + `,${esc(file)} 1728w`;
const room = (r, low) => `(max-aspect-ratio:1/1) min(100vw,${Math.round(80 * r)}vh),${Math.round((low ? 42 : 100) * r)}vh`;   // how wide an open photo gets
const strips = (all, name) => `
  <div class="series" style="--n:${all.length};--gaps:${Math.max(1, all.length - 1)};--parts:${new Set(all.map(p => p.id)).size - 1}"><div class="fan">${all.map(({ id, first, file, x, y, alt }, k) => `
    ${first ? `<h3 class="sr" data-genre="${id}"></h3>` : ''}<button class="leaf${first && k ? ' next' : ''}" type="button" data-genre="${id || ''}" aria-expanded="${!k}" style="--x:${x};--y:${y};--i:${k}"><img src="${esc(file)}" srcset="${copies(file)}" sizes="${room(.75, name)}" alt="${esc(say(alt) || name)}" loading="${name ? 'eager' : 'lazy'}" decoding="async"></button>`).join('')}</div>
  </div>`;
const lists = { concerts: ACTS, reportage: REPORTS };
const themes = SERIES.map(s => s.id).filter(plate);
const part = $('#photography'), stage = $('#series', part);
stage.innerHTML = `${rows.map(r => `<div class="panel" data-themes="${[...new Set(r.all.map(p => p.id))].join(' ')}" hidden>${strips(r.all)}</div>`).join('')}
  <div class="over"><nav class="tabs">${themes.map(id => `<a href="#${id}"></a>`).join('')}</nav></div>`;
$('.lineup', part).innerHTML = Object.keys(lists).map(id => `<section id="${id}"><h3></h3><div></div></section>`).join('');
const panels = $$('.panel', stage), panelOf = id => panels.find(p => p.dataset.themes.split(' ').includes(id));

// a photo without copies in sizes/ uses the big file; the strip takes the proportion of the photo once it is known
part.addEventListener('error', e => { if (e.target.srcset) e.target.removeAttribute('srcset'); }, true);
part.addEventListener('load', e => fit(e.target), true);
function fit(img) {
  const leaf = img.closest('.leaf'), r = +(img.naturalWidth / img.naturalHeight).toFixed(3);
  if (!leaf || !r || Math.abs((leaf.style.getPropertyValue('--r') || .75) - r) < .01) return;
  leaf.style.setProperty('--r', r); img.sizes = room(r, leaf.closest('.album'));
  if (leaf.getAttribute('aria-expanded') === 'true') leaf.closest('.series').style.setProperty('--now', r);
}
function lineup(list) {   // albums by year, newest first; the ones without a date close the list
  const years = new Map(), day0 = a => a[2].split('.').reverse().join('');
  for (const a of [...list].sort((a, b) => day0(b).localeCompare(day0(a)))) {
    const y = a[2].split('.').at(-1);
    if (!years.has(y)) years.set(y, []);
    years.get(y).push(a);
  }
  let n = 0;
  return [...years].map(([y, acts]) => `<section class="year"><h4>${y || T.undated[L]}</h4><ul>${acts.map(a => {
    const inner = esc(called(a)).replace(/-/g, '-\u2060') + when(a),   // no line break inside "90-x"
      style = `--c:${GENRES[n++ % GENRES.length].color}`;
    return `<li>${a[4].length ? `<button class="act" type="button" data-act="${[...ACTS, ...REPORTS].indexOf(a)}" aria-expanded="false" style="${style}">${inner}</button>` : tag(a[3], 'act', inner, style)}</li>`;
  }).join('')}</ul></section>`).join('');
}
const called = a => L < 2 && a[1] || a[0];
function when(a) {
  const iso = a[2].split('.').reverse().join('-'); if (iso.length < 10) return '';   // only the year is known
  const day = new Intl.DateTimeFormat(L ? LANGS[L] : 'en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(iso)).replace('.', '');
  return `<time datetime="${iso}">${day}</time>`;
}

onWords.push(() => {
  $$('.fan h3', stage).forEach(e => { e.textContent = plate(e.dataset.genre).name[L]; });
  const all = rows.flatMap(r => r.all); $$('.panel>.series img', stage).forEach((m, k) => { m.alt = say(all[k].alt); });
  $('.tabs', stage).setAttribute('aria-label', T.photography[L]); $$('.tabs a', stage).forEach((a, i) => { a.textContent = plate(themes[i]).name[L]; });
  const was = album?.b.dataset.act; album = null; made = {};
  for (const id in lists) { const p = $('#' + id); $('h3', p).textContent = T[id][L]; $('div', p).innerHTML = lineup(lists[id]); }
  if (was) unroll($(`[data-act="${was}"]`));
});

/* ---------- a name with photos of its own opens them right below: the same strips as in the genres, only lower ---------- */
let album = null, made = {};   // the open one: { b: its name, e: its row }; the rows that are ready
function make(k) {
  if (made[k]) return made[k];
  const a = [...ACTS, ...REPORTS][k], e = made[k] = document.createElement('div');
  e.className = 'album'; e.innerHTML = strips(a[4], called(a));
  return e;
}
function unroll(b) {
  const e = make(b.dataset.act), y = b.getBoundingClientRect().top;
  if (album) { album.b.setAttribute('aria-expanded', false); album.e.classList.remove('on'); album.e.remove(); }
  album = { b, e }; b.setAttribute('aria-expanded', true);
  e.style.setProperty('--c', b.style.getPropertyValue('--c')); b.closest('.year').append(e);
  $$('img', e).forEach(m => m.complete && fit(m));
  scrollBy({ top: b.getBoundingClientRect().top - y, behavior: 'instant' });   // the name stays under the hand when a row above it closes
  const below = e.getBoundingClientRect().top + $('.fan', e).offsetHeight + 2 * edge - innerHeight;   // how much of the row does not fit into the window
  e.classList.add('on');
  if (below > 0) scrollBy({ top: Math.min(below, b.getBoundingClientRect().top - 90), behavior: calm.matches ? 'instant' : 'smooth' });
}
function rollup() {
  const { b, e } = album; album = null;
  b.setAttribute('aria-expanded', false); e.classList.remove('on');
  setTimeout(() => { if (album?.e !== e) e.remove(); }, calm.matches ? 0 : 650);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) album?.b === b ? rollup() : unroll(b); });
for (const type of ['pointerover', 'focusin']) document.addEventListener(type, e => { const b = e.target.closest?.('[data-act]'); if (b) make(b.dataset.act); });   // the photos start loading before the click

/* ---------- one theme at a time; the open strip tells which tab is the current one ---------- */
let W = 0, H = 0, edge = 16;
onMeasure.push(() => {
  W = document.documentElement.clientWidth; H = innerHeight; edge = $('header').getBoundingClientRect().left;
  const nav = $('.tabs', stage), size = stage.style; size.removeProperty('--t');   // on a computer all the tabs fit into the window
  for (let i = 0; W > 800 && W > H && i < 3 && nav.scrollWidth > nav.clientWidth; i++) size.setProperty('--t', Math.max(30, nav.offsetHeight * (nav.clientWidth - 2 * edge) / (nav.scrollWidth - 2 * edge) - 1) + 'px');
  const now = $('[aria-current=true]', nav); if (now) nav.scrollTo({ left: now.offsetLeft - edge, behavior: 'instant' });   // the names change their width with the language and the font
});
function reveal(panel) { if (panel?.hidden) for (const p of panels) p.hidden = p !== panel; }
function mark(id) {
  const tab = $(`.tabs a[href="#${id}"]`, stage); if (!tab || tab.getAttribute('aria-current') === 'true') return;
  $$('.tabs a', stage).forEach(a => a.toggleAttribute('aria-current', false)); tab.setAttribute('aria-current', 'true');
  tab.parentNode.scrollTo({ left: tab.offsetLeft - edge, behavior: calm.matches ? 'instant' : 'smooth' });
}
function show(leaf) {
  const row = leaf.closest('.series').style;
  $$('.leaf', leaf.parentNode).forEach((e, i) => { e.setAttribute('aria-expanded', e === leaf); if (e === leaf) row.setProperty('--k', i); });
  row.setProperty('--now', leaf.style.getPropertyValue('--r') || .75);
  if (leaf.dataset.genre) { reveal(leaf.closest('.panel')); mark(leaf.dataset.genre); }
}
theme = id => {   // tells the page if there is such a theme
  const panel = panelOf(id); if (!panel) return false;
  show($(`.leaf[data-genre="${id}"]`, panel)); return true;
};
theme(themes[0]);

/* ---------- a theme answers to the pointer and to a click; the photos open under the pointer, with a tap, a swipe or the arrow keys ---------- */
let soon = 0, aim = null;
const calmDown = () => { clearTimeout(soon); aim = null; };
stage.addEventListener('pointermove', e => {   // the hand has to move onto the tab, a tab that slides under a resting pointer does nothing
  if (e.pointerType !== 'mouse') return;
  const a = e.target.closest('.tabs a'); if (a === aim || a && !e.movementX && !e.movementY) return;
  calmDown(); aim = a; if (!a) return;
  $$('img', panelOf(a.hash.slice(1))).forEach(m => { m.loading = 'eager'; });
  if (a.getAttribute('aria-current') !== 'true') soon = setTimeout(() => theme(a.hash.slice(1)), 130);
});
stage.addEventListener('pointerleave', calmDown);
stage.addEventListener('click', e => {
  const a = e.target.closest('.tabs a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault(); calmDown(); theme(a.hash.slice(1)); history.replaceState(history.state, '', a.hash);
  const off = stage.getBoundingClientRect().top; if (Math.abs(off) > 2) scrollBy({ top: off, behavior: calm.matches ? 'instant' : 'smooth' });
});
const opened = row => $('.leaf[aria-expanded=true]', row === stage ? panels.find(p => !p.hidden) : row);
function step(d, row) {   // to the neighbouring photo, in the gallery also to the next theme
  const all = $$('.leaf', row), next = all[all.indexOf(opened(row)) + d];
  if (next) show(next); return next;
}
document.addEventListener('keydown', e => {
  const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d || e.metaKey || e.ctrlKey || e.altKey || $('dialog[open]')) return;
  const row = [stage, album?.e].find(r => { const b = r?.getBoundingClientRect(); return b && b.top < H * .5 && b.bottom > H * .5; });   // the one in the middle of the window
  const inside = document.activeElement?.matches('.leaf'), next = row && step(d, row); if (!next) return;
  e.preventDefault(); if (inside) next.focus({ preventScroll: true });
});
let swipe = null;
part.addEventListener('touchstart', e => { swipe = e.touches.length === 1 && e.target.closest('.leaf') ? e.touches[0] : null; }, { passive: true });
part.addEventListener('touchend', e => {
  const a = swipe, b = e.changedTouches[0]; swipe = null; if (!a) return;
  const x = b.clientX - a.clientX, y = b.clientY - a.clientY; if (Math.abs(x) > 44 && Math.abs(x) > Math.abs(y) * 2) step(x < 0 ? 1 : -1, e.target.closest('.album') || stage);
}, { passive: true });
let rest = 0, way = 99;   // how far the hand moved inside this strip, and since the last strip opened
part.addEventListener('pointermove', e => {   // a strip opens when the hand crosses into it, not when it slides under a resting pointer
  if (e.pointerType !== 'mouse') return;
  const leaf = e.target.closest('.leaf'), step = Math.abs(e.movementX) + Math.abs(e.movementY);
  way += step;
  if (!leaf || !step || leaf.getAttribute('aria-expanded') === 'true') { rest = 0; return; }
  const b = leaf.getBoundingClientRect(), x = e.clientX - e.movementX, y = e.clientY - e.movementY;
  const crossed = x < b.left || x > b.right || y < b.top || y > b.bottom;
  rest = crossed ? 0 : rest + step;
  if (crossed && way > 14 || rest > 40) { rest = way = 0; show(leaf); }
});
part.addEventListener('click', e => { const leaf = e.target.closest('.leaf'); if (leaf) show(leaf); });
part.addEventListener('focusin', e => { if (e.target.matches('.leaf:focus-visible')) show(e.target); });

/* ---------- saving a photo: a right click, a drag or a long press shows who made it instead of the menu ---------- */
const credit = $('#credit');
let gone = 0, press = 0, spot = null;
const unsay = () => { clearTimeout(press); if (credit.matches(':popover-open')) credit.hidePopover(); };
async function byline(leaf, x, y) {
  clearTimeout(press);
  const img = $('img', leaf), c = leaf.closest('.album')?.style.getPropertyValue('--c') || plate(leaf.dataset.genre).color;
  const signed = await fetch(img.currentSrc, { cache: 'force-cache' }).then(r => r.text()).then(t => t.includes('Dmitry M.'), () => false);   // photos uploaded in the CMS may come without the author inside
  unsay(); clearTimeout(gone);
  credit.style.setProperty('--c', c); credit.showPopover();
  credit.innerHTML = `<b>${esc(T.credit[L])}</b>${esc([T.terms[L], signed && T.signed[L]].filter(Boolean).join(' '))}`;
  const w = credit.offsetWidth, t = credit.offsetHeight, g = edge + 8;
  credit.style.left = clamp(x - w / 2, g, innerWidth - w - g) + 'px'; credit.style.top = clamp(y - t - 24, g + 50, innerHeight - t - g) + 'px';
  gone = setTimeout(unsay, 7000);
}
for (const type of ['contextmenu', 'dragstart']) part.addEventListener(type, e => {
  const leaf = e.target.closest('.leaf'); if (!leaf) return;
  e.preventDefault(); byline(leaf, e.clientX, e.clientY);
});
part.addEventListener('touchstart', e => {   // an iPhone has no contextmenu event
  const leaf = e.target.closest('.leaf'), p = e.touches[0]; clearTimeout(press); if (!leaf || e.touches.length > 1) return;
  spot = [p.clientX, p.clientY]; press = setTimeout(() => byline(leaf, ...spot), 550);
}, { passive: true });
part.addEventListener('touchmove', e => { if (spot && Math.hypot(e.touches[0].clientX - spot[0], e.touches[0].clientY - spot[1]) > 10) clearTimeout(press); }, { passive: true });
for (const type of ['touchend', 'touchcancel']) part.addEventListener(type, () => clearTimeout(press));
for (const type of ['pointerdown', 'scroll', 'keydown']) addEventListener(type, unsay, { capture: true, passive: true });
}
