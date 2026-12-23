// The gallery on the main page, one window high: a theme at the bottom shows its photos, the pointer or a tap opens one. The next screen lists shows and reportage.
{
const narrow = matchMedia('(max-width:800px),(max-aspect-ratio:1/1)');   // a phone: the same strips, turned over with a finger
// photos stand in a row of narrow strips, the open strip shows its photo whole; genres with the same screen number share a row
const rows = [];
for (const { id, screen, photos } of SERIES) {
  const own = photos.map((p, i) => ({ ...p, id, first: !i })), row = rows.find(r => r.screen === screen && screen < Infinity);
  if (row) row.all.push(...own); else rows.push({ screen, all: own });
}
const plate = id => GENRES.find(g => g.id === id);
const copies = file => [540, 810, 1080, 1440].map(w => `${esc(file.replace(/^.*\/|\.\w+$/g, m => m.endsWith('/') ? 'sizes/' : `-${w}.webp`))} ${w}w`).join() + `,${esc(file)} 1728w`;
const room = (r, low) => `(max-aspect-ratio:1/1) ${low ? Math.round(58 * r) + 'vw' : Math.round(80 * r) + 'vh'},${Math.round((low ? 42 : 100) * r)}vh`;   // how wide an open photo gets
const strips = (all, name) => `
  <div class="series" style="--n:${all.length};--gaps:${Math.max(1, all.length - 1)};--parts:${new Set(all.map(p => p.id)).size - 1}"><div class="fan">${all.map(({ id, first, file, x, y, alt, set, i, of }, k) => `
    ${first ? `<h3 class="sr" data-genre="${id}"></h3>` : ''}<button class="leaf${first && k ? ' next' : ''}" type="button" data-genre="${id || ''}" data-set="${set ?? ''}" aria-expanded="${!k}" style="--x:${x};--y:${y};--i:${i ?? k}"><img src="${esc(file)}" srcset="${copies(file)}" sizes="${room(.75, name)}" alt="${esc(say(alt) || of || name && `${name}, ${k + 1} / ${all.length}`)}" loading="${name && k < 3 ? 'eager' : 'lazy'}" decoding="async"></button>`).join('')}</div>
  </div>`;
const themes = SERIES.map(s => s.id).filter(plate);
const part = $('#photography'), stage = $('#series', part);
stage.innerHTML = `${rows.map(r => `<div class="panel" data-themes="${[...new Set(r.all.map(p => p.id))].join(' ')}" hidden>${strips(r.all)}</div>`).join('')}
  <div class="panel long" hidden><div class="series" style="--gaps:${rows.flatMap(r => r.all).length - 1}"><div class="fan"></div></div></div>
  <div class="over"><nav class="tabs">${themes.map(id => `<a href="#${id}" style="--c:${plate(id).color}"></a>`).join('')}</nav></div>`;
stage.hidden = !themes.length; $('.lineup', part).hidden = !SHOWS.length;
const panels = $$('.panel', stage), long = panels.at(-1), panelOf = id => themes.includes(id) ? joined ? long : panels.find(p => p.dataset.themes?.split(' ').includes(id)) : null;
let joined = false;
function join() {   // on a phone all themes stand in one row: after the last photo of a theme comes the first one of the next
  if (joined === narrow.matches) return;
  const now = opened(stage); joined = narrow.matches;
  panels.slice(0, -1).forEach((p, i) => {
    if (joined) { const all = [...$('.fan', p).children]; all.forEach(e => { e.dataset.row = i; }); $('.fan', long).append(...all); }
    else $('.fan', p).append(...$$(`[data-row="${i}"]`, long));
  });
  if (now) show(now);
  if (album) show(opened(album.e));
}
narrow.addEventListener('change', join);

// a photo without copies in sizes/ uses the big file; the strip takes the proportion of the photo once it is known
part.addEventListener('error', e => { if (e.target.srcset) e.target.removeAttribute('srcset'); }, true);
part.addEventListener('load', e => fit(e.target), true);
function fit(img) {
  const leaf = img.closest('.leaf'), r = +(img.naturalWidth / img.naturalHeight).toFixed(3);
  if (!leaf || !r || Math.abs((leaf.style.getPropertyValue('--r') || .75) - r) < .01) return;
  leaf.style.setProperty('--r', r); img.sizes = room(r, leaf.closest('.album'));
  if (leaf.getAttribute('aria-expanded') === 'true') leaf.closest('.series').style.setProperty('--now', r);
}
const TINTS = ['#ff5c88', '#ff9430', '#ffd000', '#ff4b3e', '#ff9ed8', '#3fd0ff', '#2fd37a', '#6b8bff'];   // the names take turns
const called = a => L < 2 && a.latin || a.name;
const dated = (a, years = a.date.slice(0, 4)) => esc(called(a)).replace(/-/g, '-\u2060') + (years && `<time datetime="${esc(a.date)}">${esc(years)}</time>`);   // no line break inside "90-x"
const lineup = () => SHOWS.map((a, k) => {   // one list, newest first, the year behind every name
  const inner = dated(a, a.years), style = `--c:${TINTS[k % TINTS.length]}`;
  return `<li>${a.sets.length ? `<button class="act" type="button" data-act="${k}" aria-expanded="false" style="${style}">${inner}</button>` : tag(a.link, 'act', inner, style)}</li>`;
}).join('');

onWords.push(() => {
  $$('.fan h3', stage).forEach(e => { e.textContent = plate(e.dataset.genre).name[L]; });
  const all = rows.flatMap(r => r.all); $$('.panel>.series img', stage).forEach((m, k) => { m.alt = say(all[k].alt); });
  $('.tabs', stage).setAttribute('aria-label', T.photography[L]); $$('.tabs a', stage).forEach((a, i) => { a.textContent = plate(themes[i]).name[L]; });
  const was = album?.b.dataset.act; album = null; made = {};
  $('.names', part).innerHTML = lineup();
  if (was) unroll($(`[data-act="${was}"]`));
});

/* ---------- a name with photos of its own opens them right below: the same strips as in the genres, only lower ---------- */
let album = null, made = {};   // the open one: { b: its name, e: its row }; the rows that are ready
const slot = document.createElement('li'); slot.className = 'slot';
function place() {   // right under the line with the name
  const { b, e } = album; slot.remove(); e.remove();
  let li = b.closest('li'); const low = li.getBoundingClientRect().bottom;
  while (li.nextElementSibling?.getBoundingClientRect().top < low - 4) li = li.nextElementSibling;
  slot.replaceChildren(e); li.after(slot);
}
const takeOut = e => { e.remove(); if (!slot.firstChild) slot.remove(); };
function make(k) {
  if (made[k]) return made[k];
  const a = SHOWS[k], e = made[k] = document.createElement('div'), many = a.sets.length > 1;   // several galleries get buttons over the row, like the themes
  const all = a.sets.flatMap((s, set) => s.photos.map((p, i) => many ? { ...p, set, i, of: `${[called(a), called(s), s.date.slice(0, 4)].filter(Boolean).join(' ')}, ${i + 1} / ${s.photos.length}` } : p));
  e.className = 'album';
  e.innerHTML = `<div class="roll">${many ? `<div class="tabs" role="group" aria-label="${esc(called(a))}">${a.sets.map((s, set) => `<button type="button" data-set="${set}">${called(s) ? dated(s) : esc(s.date.slice(0, 4))}</button>`).join('')}</div>` : ''}${strips(all, called(a))}</div>`;
  show(opened(e));
  return e;
}
function unroll(b) {
  const e = make(b.dataset.act), y = b.getBoundingClientRect().top;
  if (album) { album.b.setAttribute('aria-expanded', false); album.e.classList.remove('on'); takeOut(album.e); }
  album = { b, e }; b.setAttribute('aria-expanded', true);
  e.style.setProperty('--c', b.style.getPropertyValue('--c')); place(); show(opened(e));
  $$('img', e).forEach(m => m.complete && fit(m));
  scrollBy({ top: b.getBoundingClientRect().top - y, behavior: 'instant' });   // the name stays under the hand when a row above it closes
  const below = e.getBoundingClientRect().top + ($('.tabs', e)?.offsetHeight || 0) + $('.fan', e).offsetHeight + 2 * edge - innerHeight;   // how much of the row does not fit into the window
  e.classList.add('on');
  const top = b.getBoundingClientRect().top - 90, by = below > 0 || top < 0 ? Math.min(Math.max(below, 0), top) : 0;   // the name never ends up under the buttons at the top
  if (by) scrollBy({ top: by, behavior: calm.matches ? 'instant' : 'smooth' });
}
function rollup() {
  const { b, e } = album; album = null;
  b.setAttribute('aria-expanded', false); e.classList.remove('on');
  setTimeout(() => { if (album?.e !== e) takeOut(e); }, calm.matches ? 0 : 650);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) album?.b === b ? rollup() : unroll(b); });
let wish = 0;   // the first photos start loading before the click, but only when the pointer rests on a name
for (const type of ['pointerover', 'focusin']) document.addEventListener(type, e => {
  clearTimeout(wish); const b = e.target.closest?.('[data-act]'); if (b) wish = setTimeout(() => make(b.dataset.act), 150);
});

/* ---------- one theme at a time; the open strip tells which tab is the current one ---------- */
let W = 0, H = 0, edge = 16, names = '';
onMeasure.push(() => {
  const before = W; W = document.documentElement.clientWidth; H = innerHeight; edge = $('header').getBoundingClientRect().left;
  const nav = $('.tabs', stage), size = stage.style; size.removeProperty('--t');   // on a computer all the tabs fit into the window
  for (let i = 0; W > 800 && W > H && i < 3 && nav.scrollWidth > nav.clientWidth; i++) size.setProperty('--t', Math.max(30, nav.offsetHeight * (nav.clientWidth - 2 * edge) / (nav.scrollWidth - 2 * edge) - 1) + 'px');
  const key = W + ' ' + nav.scrollWidth, now = $('[aria-current=true]', nav);   // the names change their width with the language and the font; otherwise the row of tabs stays where the finger left it
  if (now && key !== names) { names = key; middle(now, 'instant'); }
  if (album && before !== W) place();
});
function reveal(panel) { if (panel?.hidden) for (const p of panels) p.hidden = p !== panel; }
const middle = (tab, behavior) => { const nav = tab.parentNode; nav.scrollTo({ left: tab.offsetLeft - (nav.clientWidth - tab.offsetWidth) / 2, behavior }); };   // the neighbours on both sides stay in reach
function mark(leaf) {   // the button of the theme, or of the gallery of a show, that this photo belongs to
  const { genre, set } = leaf.dataset, tab = genre ? $(`.tabs a[href="#${genre}"]`, stage) : set && $(`.tabs [data-set="${set}"]`, leaf.closest('.album'));
  if (!tab || tab.getAttribute('aria-current') === 'true') return;
  [...tab.parentNode.children].forEach(a => a.toggleAttribute('aria-current', false)); tab.setAttribute('aria-current', 'true');
  middle(tab, calm.matches ? 'instant' : 'smooth');
}
function show(leaf) {
  const box = leaf.closest('.series'), css = box.style, set = leaf.dataset.set; box.classList.remove('whole');
  const all = $$('.leaf', leaf.parentNode), row = set && !narrow.matches ? all.filter(e => e.dataset.set === set) : all;
  all.forEach(e => { e.setAttribute('aria-expanded', e === leaf); });
  if (set) { all.forEach(e => { e.hidden = !row.includes(e); }); css.setProperty('--n', row.length); css.setProperty('--gaps', Math.max(1, row.length - 1)); }   // a computer shows one gallery of a show at a time, on a phone they follow one another
  css.setProperty('--k', row.indexOf(leaf)); css.setProperty('--now', leaf.style.getPropertyValue('--r') || .75);
  if (leaf.dataset.genre) reveal(leaf.closest('.panel'));
  mark(leaf);
  if (joined && box.parentNode === long) near(leaf);
}
function near(leaf) {   // the long row loads the photos around the open one, not all of them
  const all = $$('.leaf', long), k = all.indexOf(leaf);
  all.forEach((e, i) => { if (Math.abs(i - k) < 5) e.classList.add('near'); });
}
theme = id => {   // tells the page if there is such a theme
  const panel = panelOf(id); if (!panel) return false;
  show($(`.leaf[data-genre="${id}"]`, panel)); return true;
};
join(); theme(themes[0]);
$$('h3+.leaf', stage).forEach(e => e.classList.add('near'));   // the first photo of a theme is ready before its button is pressed

/* ---------- a theme answers to the pointer and to a click; the photos open under the pointer, with a tap, a swipe or the arrow keys ---------- */
let soon = 0, aim = null;
const calmDown = () => { clearTimeout(soon); aim = null; };
const photosOf = a => a.hash ? $$('.leaf', panelOf(a.hash.slice(1))).filter(e => e.dataset.genre === a.hash.slice(1)) : $$(`.leaf[data-set="${a.dataset.set}"]`, a.closest('.album'));
part.addEventListener('pointermove', e => {   // the hand has to move onto the tab, a tab that slides under a resting pointer does nothing
  if (e.pointerType !== 'mouse') return;
  const a = e.target.closest('.tabs>*'); if (a === aim || a && !e.movementX && !e.movementY) return;
  calmDown(); aim = a; if (!a) return;
  if (!joined) photosOf(a).forEach(leaf => { $('img', leaf).loading = 'eager'; });
  if (a.getAttribute('aria-current') !== 'true') soon = setTimeout(() => show(photosOf(a)[0]), 130);
});
part.addEventListener('pointerleave', calmDown);
part.addEventListener('click', e => {
  const a = e.target.closest('.tabs>*'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault(); calmDown(); show(photosOf(a)[0]); if (!a.hash) return;
  history.replaceState(history.state, '', a.hash);
  const off = stage.getBoundingClientRect().top; if (Math.abs(off) > 2) scrollBy({ top: off, behavior: calm.matches ? 'instant' : 'smooth' });
});
function opened(row) { const box = row === stage ? panels.find(p => !p.hidden) : row; return box && $('.leaf[aria-expanded=true]', box); }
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
// on a phone the photos follow the finger: at is the place in the row, 2.4 = the third photo is on its way out, the fourth on its way in
let drag = null, dropped = 0;
const ratio = leaf => +(leaf.style.getPropertyValue('--r') || .75);
function hold(at) {
  const { row, all, cap, lit } = drag, end = all.length - 1; let now = 0;
  drag.at = at = at < 0 ? at * .25 : at > end ? end + (at - end) * .25 : at;
  for (let i = Math.max(0, Math.floor(at)); i <= Math.min(end, Math.ceil(at)); i++) lit.add(i);
  for (const i of lit) { const on = Math.max(0, 1 - Math.abs(i - at)); all[i].style.setProperty('--on', on.toFixed(4)); now += on * Math.min(ratio(all[i]), cap); }
  mark(all[Math.round(clamp(at, 0, end))]);   // the button changes as soon as the next theme takes over
  row.style.setProperty('--k', clamp(at, 0, end)); row.style.setProperty('--now', now);
}
function drop() {
  const d = drag; drag = null; if (!d?.on) return;
  const to = Math.abs(d.v) > .3 ? (d.v < 0 ? Math.max(d.k + 1, Math.ceil(d.at)) : Math.min(d.k - 1, Math.floor(d.at))) : Math.round(d.at);   // a flick turns at least one photo over
  dropped = performance.now(); d.row.classList.remove('held'); for (const i of d.lit) d.all[i].style.removeProperty('--on');
  show(d.all[clamp(to, 0, d.all.length - 1)]);
}
part.addEventListener('touchstart', e => {
  const row = e.target.closest('.series'), t = e.touches[0]; drop();
  if (row && narrow.matches && e.touches.length === 1) drag = { row, x: t.clientX, y: t.clientY, px: t.clientX, pt: e.timeStamp, v: 0 };
}, { passive: true });
part.addEventListener('touchmove', e => {
  if (!drag) return; if (e.touches.length > 1) return drop();
  const t = e.touches[0], x = t.clientX - drag.x, y = t.clientY - drag.y;
  if (!drag.on) {
    if (Math.abs(y) > 8 && Math.abs(y) >= Math.abs(x)) { drag = null; return; }   // this finger scrolls the page
    if (Math.abs(x) < 8) return;
    const all = $$('.leaf', drag.row), leaf = opened(drag.row);
    drag.row.classList.remove('whole'); drag.row.classList.add('held');
    const k = all.indexOf(leaf); Object.assign(drag, { on: true, all, k, lit: new Set([k]), x: t.clientX, wide: W * .7, cap: W * .86 / leaf.offsetHeight });
  }
  const dt = e.timeStamp - drag.pt; if (dt > 0) { drag.v = drag.v * .4 + (t.clientX - drag.px) / dt * .6; drag.px = t.clientX; drag.pt = e.timeStamp; }
  hold(drag.k - (t.clientX - drag.x) / drag.wide);
}, { passive: true });
part.addEventListener('touchend', e => { if (drag && e.timeStamp - drag.pt > 90) drag.v = 0; drop(); }, { passive: true });
part.addEventListener('touchcancel', () => { if (drag) drag.v = 0; drop(); }, { passive: true });
let swipe = null;   // a tablet on its side
part.addEventListener('touchstart', e => { swipe = !narrow.matches && e.touches.length === 1 && e.target.closest('.leaf') ? e.touches[0] : null; }, { passive: true });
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
part.addEventListener('click', e => {
  const leaf = e.target.closest('.leaf'); if (!leaf || performance.now() - dropped < 350) return;
  const box = leaf.closest('.series'), again = leaf.getAttribute('aria-expanded') === 'true', whole = box.classList.contains('whole');
  show(leaf);
  if (again && !whole && narrow.matches && stage.contains(leaf) && ratio(leaf) * leaf.offsetHeight > leaf.offsetWidth + 2) box.classList.add('whole');
});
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
