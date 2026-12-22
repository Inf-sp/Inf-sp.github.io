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
const room = r => `(max-aspect-ratio:1/1) min(100vw,${Math.round(80 * r)}vh),${Math.round(100 * r)}vh`;   // how wide an open photo gets
const strips = all => `
  <section class="series" style="--n:${all.length};--gaps:${Math.max(1, all.length - 1)};--parts:${new Set(all.map(p => p.id)).size - 1}">${all.map(({ id, first }, k) => first ? `<span class="spot" id="${id}" style="--at:${k}"></span>` : '').join('')}<div class="fan">${all.map(({ id, first, file, x, y, alt }, k) => `
    ${first ? `<h3 class="sr" data-genre="${id}"></h3>` : ''}<button class="leaf${first && k ? ' next' : ''}" type="button" data-genre="${id || ''}" aria-expanded="${!k}" style="--x:${x};--y:${y}"><img src="${esc(file)}" srcset="${copies(file)}" sizes="${room(.75)}" alt="${esc(say(alt))}" loading="lazy" decoding="async"></button>`).join('')}</div>
  </section>`;
const tabs = [...SERIES.map(s => plate(s.id)), ...['concerts', 'reportage'].map(plate).filter(Boolean)];
$('#series').innerHTML = `<div class="over"><nav class="tabs">${tabs.map((g, i) => `<a href="${g.url}" style="--c:${g.color}"${i ? '' : ' aria-current="true"'}></a>`).join('')}</nav></div><div>${screens.map(s => strips(s.all)).join('')}</div>`;

// a photo without copies in sizes/ uses the big file; the strip takes the proportion of the photo once it is known
for (const root of [$('#series'), box]) root.addEventListener('error', e => { if (e.target.srcset) e.target.removeAttribute('srcset'); }, true);
$('#series').addEventListener('load', e => {
  const leaf = e.target.closest('.leaf'), r = +(e.target.naturalWidth / e.target.naturalHeight).toFixed(3);
  if (!leaf || !r || Math.abs((leaf.style.getPropertyValue('--r') || .75) - r) < .01) return;
  leaf.style.setProperty('--r', r); e.target.sizes = room(r);
  if (leaf.getAttribute('aria-expanded') === 'true') leaf.closest('.series').style.setProperty('--now', r);
}, true);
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
    return `<li>${a[4].length ? `<button class="act" type="button" data-act="${[...ACTS, ...REPORTS].indexOf(a)}" style="${style}">${inner}</button>` : tag(a[3], 'act', inner, style)}</li>`;
  }).join('')}</ul></section>`).join('');
}
const called = a => L < 2 && a[1] || a[0];
function when(a, year) {
  const iso = a[2].split('.').reverse().join('-'); if (!iso) return '';
  const day = new Intl.DateTimeFormat(L ? LANGS[L] : 'en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(iso)).replace('.', '');
  return `<time datetime="${iso}">${day}${year ? ' ' + iso.slice(0, 4) : ''}</time>`;
}

words = () => {
  $$('#series .fan h3').forEach(e => { e.textContent = plate(e.dataset.genre).name[L]; });
  $$('#series .leaf img').forEach((m, k) => { m.alt = say(screens.flatMap(s => s.all)[k].alt); });
  $('.tabs').setAttribute('aria-label', T.photography[L]); $$('#series .tabs a').forEach((a, i) => { a.textContent = say(tabs[i].name); });
  $('#acts').innerHTML = lineup(ACTS); $('#reports').innerHTML = lineup(REPORTS);
  measure();
};

/* ---------- a name with photos of its own opens them as a wall of tiles, all at once; concert photos are small files, so a tile never gets as big as a strip ---------- */
const GAP = 6, GROW = 1.4;   // px between the tiles; how much an open tile grows
let wall = null;   // { e, tiles, rs: proportions, the name goes first }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = [...ACTS, ...REPORTS][+b.dataset.act], name = called(a);
  $('#cbody').innerHTML = `<div class="gallery"><div class="over"><div class="ctop"><button class="btn" type="button" id="shut">${T.back[L]}</button></div></div>
    <div class="wall still"><div class="sign"><h2 id="ct">${name.split(' ').map(w => `<span>${esc(w)}</span>`).join(' ')}</h2>${when(a, true)}</div>${a[4].map(({ file, x, y, alt }) => `
    <button class="tile" type="button" aria-expanded="false" style="--x:${x};--y:${y}"><img src="${esc(file)}" srcset="${copies(file)}" sizes="(max-aspect-ratio:1/1) 100vw,36vw" alt="${esc(say(alt) || name)}" decoding="async"></button>`).join('')}</div></div>`;
  box.style.setProperty('--c', b.style.getPropertyValue('--c'));
  wall = { e: $('.wall', box), tiles: $$('.tile', box), rs: [1.5, ...a[4].map(() => 1.5)], left: a[4].length };
  raise('act-screen'); lay();
});
box.addEventListener('close', () => { wall = null; });
box.addEventListener('load', e => {
  const k = wall ? wall.tiles.indexOf(e.target.parentNode) : -1; if (k < 0) return;
  wall.rs[k + 1] = e.target.naturalWidth / e.target.naturalHeight; e.target.className = 'in'; lay();
  if (!--wall.left) requestAnimationFrame(() => requestAnimationFrame(() => wall?.e.classList.remove('still')));   // the tiles move smoothly once every proportion is known
}, true);
const sum = a => a.reduce((x, y) => x + y, 0);
function split(rs, m) {   // m rows in the given order, as even as possible; returns the numbers of the tiles in each row
  const n = rs.length, aim = sum(rs) / m, cost = [[0]], cut = [];
  for (let k = 1; k <= m; k++) {
    cost[k] = []; cut[k] = [];
    for (let j = k; j <= n; j++) for (let i = k - 1; i < j; i++) {
      const c = (cost[k - 1][i] ?? Infinity) + (sum(rs.slice(i, j)) - aim) ** 2;
      if (c < (cost[k][j] ?? Infinity)) { cost[k][j] = c; cut[k][j] = i; }
    }
  }
  const rows = [];
  for (let k = m, j = n; k; j = cut[k--][j]) rows.unshift(rs.slice(cut[k][j], j).map((_, i) => cut[k][j] + i));
  return rows;
}
function lay() {   // on a computer the wall is exactly one window, on a phone about a window and a half with the name on top
  if (!wall) return;
  const { e, tiles, rs } = wall, w = e.clientWidth, narrow = w <= 800 || w <= innerHeight, high = narrow ? innerHeight * 1.5 : Math.max(innerHeight, 560), first = +narrow;
  const natural = rows => rows.map(row => (w - GAP * (row.length - 1)) / sum(row.map(i => rs[i])));
  let rows, hs, miss = Infinity;
  for (let m = 1; m <= tiles.length; m++) {
    const at = split(rs.slice(first), m).map(row => row.map(i => i + first)), h = natural(at), off = Math.abs(Math.log((sum(h) + GAP * (m - 1)) / high));
    if (off < miss) { miss = off; rows = at; hs = h; }
  }
  if (narrow) { rows.unshift([0]); hs.unshift(Math.min(w * .56, innerHeight * .34)); }
  else { const fill = (high - GAP * (hs.length - 1)) / sum(hs); hs = hs.map(h => h * fill); }
  const open = tiles.findIndex(t => t.getAttribute('aria-expanded') === 'true') + 1, q = open ? rows.findIndex(row => row.includes(open)) : -1;
  const all = sum(hs), wide = rows.map((row, n) => row.map(i => n || i ? 0 : (w - GAP * (row.length - 1)) * rs[0] / sum(row.map(i => rs[i]))));   // the name keeps its width
  const most = n => Math.min(hs[n] * GROW, all * .72), rest = n => (all - most(n)) / (all - hs[n] || 1);   // the height of an open row, and what is left for the others
  const low = hs[0] * (narrow ? 1 : Math.min(1, ...hs.map((_, n) => n ? rest(n) : 1)));   // the lowest the name gets
  let big = 0;
  if (q >= 0) {
    if (narrow) { big = Math.min(w - (rows[q].length - 1) * (44 + GAP), innerHeight * .72 * rs[open]); hs[q] = Math.max(hs[q], big / rs[open]); }   // the neighbours stay as narrow strips
    else {
      const h = most(q), less = rest(q);
      hs = hs.map((x, n) => n === q ? h : x * less); big = Math.min(h * rs[open], w * .6);
    }
  }
  const put = (x, l, t, w, h) => { x.style.cssText += `;left:${l}px;top:${t}px;width:${w}px;height:${h}px`; };
  let t = 0;
  rows.forEach((row, n) => {
    const name = !narrow && row[0] === 0 ? wide[n][0] : 0, others = row.filter(i => !(name && !i) && !(n === q && i === open));
    const free = w - GAP * (row.length - 1) - name - (n === q ? big : 0), part = free / (sum(others.map(i => rs[i])) || 1);
    let l = 0;
    for (const i of row) {
      const tw = name && !i ? name : n === q && i === open ? (others.length ? big : big + free) : rs[i] * part;
      put(i ? tiles[i - 1] : $('.sign', e), l, t, tw, hs[n]); l += tw + GAP;
    }
    t += hs[n] + GAP;
  });
  e.style.height = t - GAP + 'px';
  const h2 = $('h2', e), room = parseFloat($('.sign', e).style.width) - 2 * edge, tall = low - 2 * edge - $('#shut').offsetHeight - ($('time', e)?.offsetHeight || 0) - 22;
  h2.style.fontSize = '100px'; h2.className = '';   // the name is as large as its tile allows, in one line or one word on a line
  const ws = $$('span', h2).map(x => x.offsetWidth), fit = (width, lines) => Math.max(18, Math.min(100 * room / width, tall / lines / .92));
  const line = fit(sum(ws) + 25 * (ws.length - 1), 1), pile = fit(Math.max(...ws), ws.length);
  h2.style.fontSize = Math.max(line, pile) + 'px'; h2.className = line > pile ? 'line' : '';
}
const grow = tile => { wall.tiles.forEach(t => t.setAttribute('aria-expanded', t === tile)); lay(); };

/* ---------- opening the strips: the pointer, a tap or the arrow keys; on a phone also the scroll ---------- */
let W = 0, H = 0, edge = 16, fans = [];
measure = () => {
  W = document.documentElement.clientWidth; H = innerHeight; edge = $('header').getBoundingClientRect().left;
  const narrow = W <= 800 || W <= H;
  const nav = $('.tabs'), size = $('#series').style; size.removeProperty('--t');   // on a computer all the tabs fit into the window
  for (let i = 0; !narrow && i < 3 && nav.scrollWidth > nav.clientWidth; i++) size.setProperty('--t', Math.max(30, (nav.offsetHeight - 28) * (nav.clientWidth - 2 * edge) / (nav.scrollWidth - 2 * edge) - 1) + 'px');
  fans = $$('#series .series').map(e => ({ e, top: areaTop(e), run: e.offsetHeight - $('.fan', e).offsetHeight, all: $$('.leaf', e), step: -1 }));
  mark(); lay();
};
const show = leaf => {
  if (wall) return grow(leaf);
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
  const all = wall ? wall.tiles : fans.find(f => Math.abs(f.top - scrollY) < H * .5)?.all || [];
  const next = all[all.findIndex(l => l.getAttribute('aria-expanded') === 'true') + d]; if (!next) return;
  e.preventDefault(); show(next); if (document.activeElement?.matches(PHOTO)) next.focus({ preventScroll: true });
});
const PHOTO = '.leaf,.tile', hand = matchMedia('(hover:hover)');
let rest = 0, way = 99;   // how far the hand moved inside this strip, and since the last strip opened
for (const root of [$('#series'), box]) {
  root.addEventListener('pointermove', e => {   // a strip opens when the hand crosses into it, not when it slides under a resting pointer
    if (e.pointerType !== 'mouse') return;
    const leaf = e.target.closest(PHOTO), step = Math.abs(e.movementX) + Math.abs(e.movementY);
    way += step;
    if (!leaf || !step || leaf.getAttribute('aria-expanded') === 'true') { rest = 0; return; }
    const b = leaf.getBoundingClientRect(), x = e.clientX - e.movementX, y = e.clientY - e.movementY;
    const crossed = x < b.left || x > b.right || y < b.top || y > b.bottom;
    rest = crossed ? 0 : rest + step;
    if (crossed && way > 14 || rest > 40) { rest = way = 0; show(leaf); }
  });
  root.addEventListener('click', e => { const leaf = e.target.closest(PHOTO); if (leaf) show(wall && !hand.matches && leaf.getAttribute('aria-expanded') === 'true' ? null : leaf); });   // a second tap makes the tile small again
  root.addEventListener('focusin', e => { if (e.target.matches(':is(.leaf,.tile):focus-visible')) show(e.target); });
}
box.addEventListener('pointerover', e => { if (wall && e.pointerType === 'mouse' && e.target.closest('.sign')) grow(null); });
box.addEventListener('pointerleave', e => { if (wall && e.pointerType === 'mouse') grow(null); });

/* ---------- saving a photo: a right click, a drag or a long press shows who made it instead of the menu ---------- */
const credit = $('#credit');
let gone = 0, press = 0, spot = null;
const unsay = () => { clearTimeout(press); if (credit.matches(':popover-open')) credit.hidePopover(); };
async function byline(leaf, x, y) {
  clearTimeout(press);
  const img = $('img', leaf), c = box.open ? box.style.getPropertyValue('--c') : plate(leaf.dataset.genre).color;
  const signed = await fetch(img.currentSrc, { cache: 'force-cache' }).then(r => r.text()).then(t => t.includes('Dmitry M.'), () => false);   // photos uploaded in the CMS may come without the author inside
  unsay(); clearTimeout(gone);
  if (credit.parentNode !== (box.open ? box : document.body)) (box.open ? box : document.body).append(credit);
  credit.style.setProperty('--c', c); credit.showPopover();
  credit.innerHTML = `<b>${esc(T.credit[L])}</b>${esc([T.terms[L], signed && T.signed[L]].filter(Boolean).join(' '))}`;
  const w = credit.offsetWidth, t = credit.offsetHeight, g = edge + 8;
  credit.style.left = clamp(x - w / 2, g, innerWidth - w - g) + 'px'; credit.style.top = clamp(y - t - 24, g + 50, innerHeight - t - g) + 'px';
  gone = setTimeout(unsay, 7000);
}
for (const root of [$('#series'), box]) {
  for (const type of ['contextmenu', 'dragstart']) root.addEventListener(type, e => {
    const leaf = e.target.closest(PHOTO); if (!leaf) return;
    e.preventDefault(); byline(leaf, e.clientX, e.clientY);
  });
  root.addEventListener('touchstart', e => {   // an iPhone has no contextmenu event
    const leaf = e.target.closest(PHOTO), p = e.touches[0]; clearTimeout(press); if (!leaf || e.touches.length > 1) return;
    spot = [p.clientX, p.clientY]; press = setTimeout(() => byline(leaf, ...spot), 550);
  }, { passive: true });
  root.addEventListener('touchmove', e => { if (spot && Math.hypot(e.touches[0].clientX - spot[0], e.touches[0].clientY - spot[1]) > 10) clearTimeout(press); }, { passive: true });
  for (const type of ['touchend', 'touchcancel']) root.addEventListener(type, () => clearTimeout(press));
}
for (const type of ['pointerdown', 'scroll', 'keydown']) addEventListener(type, unsay, { capture: true, passive: true });
box.addEventListener('close', unsay);


addEventListener('scroll', () => unfold(scrollY), { passive: true });
translate();
arrive(() => open(location.hash.slice(1)));
addEventListener('hashchange', () => open(location.hash.slice(1)));
addEventListener('resize', measure);
}
