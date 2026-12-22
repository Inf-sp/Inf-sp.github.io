// The gallery: photography.html
{
// photos stand in rows of narrow strips, the open strip shows its photo whole; genres with the same screen number share a row
const screens = [];
for (const { id, screen, photos } of SERIES) {
  const own = photos.map((p, i) => ({ ...p, id, first: !i })), row = screens.find(s => s.screen === screen && screen < Infinity);
  if (row) row.all.push(...own); else screens.push({ screen, all: own });
}
const plate = id => GENRES.find(g => g.url === '#' + id);
const copies = file => [540, 810, 1080, 1440].map(w => `${esc(file.replace(/^.*\/|\.\w+$/g, m => m.endsWith('/') ? 'sizes/' : `-${w}.webp`))} ${w}w`).join() + `,${esc(file)} 1728w`;
const room = (r, low) => `(max-aspect-ratio:1/1) min(100vw,${Math.round(80 * r)}vh),${Math.round((low ? 42 : 100) * r)}vh`;   // how wide an open photo gets
const strips = (all, name) => `
  <section class="series" style="--n:${all.length};--gaps:${Math.max(1, all.length - 1)};--parts:${new Set(all.map(p => p.id)).size - 1}">${all.map(({ id, first }, k) => first ? `<span class="spot" id="${id}" style="--at:${k}"></span>` : '').join('')}<div class="fan">${all.map(({ id, first, file, x, y, alt }, k) => `
    ${first ? `<h3 class="sr" data-genre="${id}"></h3>` : ''}<button class="leaf${first && k ? ' next' : ''}" type="button" data-genre="${id || ''}" aria-expanded="${!k}" style="--x:${x};--y:${y}"><img src="${esc(file)}" srcset="${copies(file)}" sizes="${room(.75, name)}" alt="${esc(say(alt) || name)}" loading="${name ? 'eager' : 'lazy'}" decoding="async"></button>`).join('')}</div>
  </section>`;
const tabs = [...SERIES.map(s => plate(s.id)), ...['concerts', 'reportage'].map(plate).filter(Boolean)];
$('#series').innerHTML = `<div class="over"><nav class="tabs">${tabs.map((g, i) => `<a href="${g.url}" style="--c:${g.color}"${i ? '' : ' aria-current="true"'}></a>`).join('')}</nav></div><div>${screens.map(s => strips(s.all)).join('')}</div>`;

// a photo without copies in sizes/ uses the big file; the strip takes the proportion of the photo once it is known
const main = $('main');
main.addEventListener('error', e => { if (e.target.srcset) e.target.removeAttribute('srcset'); }, true);
main.addEventListener('load', e => fit(e.target), true);
function fit(img) {
  const leaf = img.closest('.leaf'), r = +(img.naturalWidth / img.naturalHeight).toFixed(3);
  if (!leaf || !r || Math.abs((leaf.style.getPropertyValue('--r') || .75) - r) < .01) return;
  leaf.style.setProperty('--r', r); img.sizes = room(r, leaf.closest('.album'));
  if (leaf.getAttribute('aria-expanded') === 'true') leaf.closest('.series').style.setProperty('--now', r);
}
function lineup(list) {   // albums by year, newest first; the ones without a date close the list
  const years = new Map(), day0 = a => a[2].split('.').reverse().join('');
  for (const a of [...list].sort((a, b) => day0(b).localeCompare(day0(a)))) {
    const y = a[2].split('.')[2] || '';
    if (!years.has(y)) years.set(y, []);
    years.get(y).push(a);
  }
  let n = 0;
  return [...years].map(([y, acts]) => `<section class="year"><h4>${y || T.undated[L]}</h4><ul>${acts.map(a => {
    const inner = esc(called(a)) + when(a), style = `--c:${GENRES[n++ % GENRES.length].color}`;
    return `<li>${a[4].length ? `<button class="act" type="button" data-act="${[...ACTS, ...REPORTS].indexOf(a)}" aria-expanded="false" style="${style}">${inner}</button>` : tag(a[3], 'act', inner, style)}</li>`;
  }).join('')}</ul></section>`).join('');
}
const called = a => L < 2 && a[1] || a[0];
function when(a) {
  const iso = a[2].split('.').reverse().join('-'); if (!iso) return '';
  const day = new Intl.DateTimeFormat(L ? LANGS[L] : 'en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(iso)).replace('.', '');
  return `<time datetime="${iso}">${day}</time>`;
}

words = () => {
  $$('#series .fan h3').forEach(e => { e.textContent = plate(e.dataset.genre).name[L]; });
  $$('#series .leaf img').forEach((m, k) => { m.alt = say(screens.flatMap(s => s.all)[k].alt); });
  $('.tabs').setAttribute('aria-label', T.photography[L]); $$('#series .tabs a').forEach((a, i) => { a.textContent = say(tabs[i].name); });
  const was = album?.b.dataset.act; album = null; made = {};
  $('#acts').innerHTML = lineup(ACTS); $('#reports').innerHTML = lineup(REPORTS);
  if (was) unroll($(`[data-act="${was}"]`));
  measure();
};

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

/* ---------- opening the strips: the pointer, a tap or the arrow keys; on a phone also the scroll ---------- */
let W = 0, H = 0, edge = 16, fans = [];
measure = () => {
  W = document.documentElement.clientWidth; H = innerHeight; edge = $('header').getBoundingClientRect().left;
  const narrow = W <= 800 || W <= H;
  const nav = $('.tabs'), size = $('#series').style; size.removeProperty('--t');   // on a computer all the tabs fit into the window
  for (let i = 0; !narrow && i < 3 && nav.scrollWidth > nav.clientWidth; i++) size.setProperty('--t', Math.max(30, (nav.offsetHeight - 28) * (nav.clientWidth - 2 * edge) / (nav.scrollWidth - 2 * edge) - 1) + 'px');
  fans = $$('#series .series').map(e => ({ e, top: areaTop(e), run: e.offsetHeight - $('.fan', e).offsetHeight, all: $$('.leaf', e), step: -1 }));
  mark();
};
const show = leaf => {
  const row = leaf.closest('.series').style;
  $$('.leaf', leaf.parentNode).forEach((e, i) => { e.setAttribute('aria-expanded', e === leaf); if (e === leaf) row.setProperty('--k', i); });
  row.setProperty('--now', leaf.style.getPropertyValue('--r') || .75);
  mark();
};
function turn(f, y) {   // the photo that belongs to this scroll position
  const step = clamp(Math.floor((y - f.top) / f.run * f.all.length), 0, f.all.length - 1);
  if (step !== f.step) { if (f.step >= 0 || step) show(f.all[step]); f.step = step; }
}
function unfold(y) {
  for (const f of fans) if (f.run && Math.abs(y - f.top) <= f.run + H * 1.5) turn(f, y);
  mark();
}
function mark() {   // the tab of the genre that the open strip belongs to
  const f = fans.findLast(f => f.top <= scrollY + H * .5) || fans[0], tab = f && $(`.tabs a[href="#${f.all.find(e => e.getAttribute('aria-expanded') === 'true').dataset.genre}"]`);
  if (!tab || tab.getAttribute('aria-current') === 'true') return;
  $$('#series .tabs a').forEach(a => a.toggleAttribute('aria-current', false)); tab.setAttribute('aria-current', 'true');
  $('.tabs').scrollTo({ left: tab.offsetLeft - edge, behavior: calm.matches ? 'instant' : 'smooth' });
}
const areaTop = e => e.getBoundingClientRect().top + scrollY;
function open(id) {   // straight to a genre or a list, without running past the others
  const to = document.getElementById(id); if (!to) return;
  scrollTo({ top: areaTop(to), behavior: 'instant' }); unfold(scrollY);
  const leaf = $(`#series .leaf[data-genre="${id}"]`); if (leaf) show(leaf);
}
document.addEventListener('click', e => {
  const a = e.target.closest?.('.tabs a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  const id = a.hash.slice(1);
  if (document.startViewTransition && !calm.matches) document.startViewTransition(() => open(id)).ready.catch(() => {}); else open(id);
  history.replaceState(null, '', a.hash);
});
document.addEventListener('keydown', e => {   // the arrows go along the row
  const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('[role=group]')) return;
  const all = fans.find(f => Math.abs(f.top - scrollY) < H * .5)?.all || (album ? $$('.leaf', album.e) : []);
  const next = all[all.findIndex(l => l.getAttribute('aria-expanded') === 'true') + d]; if (!next) return;
  e.preventDefault(); show(next); if (document.activeElement?.matches('.leaf')) next.focus({ preventScroll: true });
});
let rest = 0, way = 99;   // how far the hand moved inside this strip, and since the last strip opened
main.addEventListener('pointermove', e => {   // a strip opens when the hand crosses into it, not when it slides under a resting pointer
  if (e.pointerType !== 'mouse') return;
  const leaf = e.target.closest('.leaf'), step = Math.abs(e.movementX) + Math.abs(e.movementY);
  way += step;
  if (!leaf || !step || leaf.getAttribute('aria-expanded') === 'true') { rest = 0; return; }
  const b = leaf.getBoundingClientRect(), x = e.clientX - e.movementX, y = e.clientY - e.movementY;
  const crossed = x < b.left || x > b.right || y < b.top || y > b.bottom;
  rest = crossed ? 0 : rest + step;
  if (crossed && way > 14 || rest > 40) { rest = way = 0; show(leaf); }
});
main.addEventListener('click', e => { const leaf = e.target.closest('.leaf'); if (leaf) show(leaf); });
main.addEventListener('focusin', e => { if (e.target.matches('.leaf:focus-visible')) show(e.target); });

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
for (const type of ['contextmenu', 'dragstart']) main.addEventListener(type, e => {
  const leaf = e.target.closest('.leaf'); if (!leaf) return;
  e.preventDefault(); byline(leaf, e.clientX, e.clientY);
});
main.addEventListener('touchstart', e => {   // an iPhone has no contextmenu event
  const leaf = e.target.closest('.leaf'), p = e.touches[0]; clearTimeout(press); if (!leaf || e.touches.length > 1) return;
  spot = [p.clientX, p.clientY]; press = setTimeout(() => byline(leaf, ...spot), 550);
}, { passive: true });
main.addEventListener('touchmove', e => { if (spot && Math.hypot(e.touches[0].clientX - spot[0], e.touches[0].clientY - spot[1]) > 10) clearTimeout(press); }, { passive: true });
for (const type of ['touchend', 'touchcancel']) main.addEventListener(type, () => clearTimeout(press));
for (const type of ['pointerdown', 'scroll', 'keydown']) addEventListener(type, unsay, { capture: true, passive: true });

addEventListener('scroll', () => unfold(scrollY), { passive: true });
translate();
arrive(() => open(location.hash.slice(1)));
addEventListener('hashchange', () => open(location.hash.slice(1)));
addEventListener('resize', measure);
}
