{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const say = t => Array.isArray(t) ? t[L] ?? t[0] : t;   // text in the chosen language

/* ---------- language and content ---------- */
const LANGS = ['en', 'nl', 'ru'];
let L = 0;
try { L = +(localStorage.getItem('lang') ?? LANGS.indexOf(navigator.language.slice(0, 2))); } catch {}
if (!LANGS[L]) L = 0;
const pics = a => `<div class="rows">${a.map(([f, w, h, alt]) => `<figure style="--r:${(w / h).toFixed(3)}"><img src="img/${f}" width="${w}" height="${h}" alt="${say(alt)}" loading="lazy"></figure>`).join('')}</div>`;

$('#work').innerHTML = PROJECTS.map((p, i) => `
  <article class="scene project ${p.cut}" id="${p.id}" style="--ink:${p.ink}"><div class="pin">
    <h2>${p.hang ? p.name.replace(/(\S+) (\S+)/, '<span>$1</span> <span>$2<i class="base"></i></span>') : p.name}</h2>
    <img class="work" src="img/cut-${p.cut}.webp" alt="">
    <div class="cap"><p></p><button class="btn" type="button" data-case="${i}"></button></div>
  </div></article>`).join('');

$('#about').innerHTML = ABOUT.map(b => `<div class="row"><h2></h2><p></p><p class="kit">${b.kit}</p></div>`).join('');

const bar = $('#bar'), box = $('#case'), me = $('#me');
const tag = (url, cls, inner, style) => url ? `<a class="${cls}" href="${url}"${url[0] === '#' ? '' : ' target="_blank" rel="noopener"'} draggable="false" style="${style}">${inner}</a>` : `<span class="${cls}" style="${style}">${inner}</span>`;
const stamp = (date, dash = '') => date.split('.').reverse().join(dash);   // 23.05.2026 is 20260523
function lineup(list) {   // albums by year, newest first; the ones without a date close the list
  const years = new Map();
  for (const [name, latin, date, url] of [...list].sort((a, b) => stamp(b[2]).localeCompare(stamp(a[2])))) {
    const [d, m, y = ''] = date.split('.');
    if (!years.has(y)) years.set(y, []);
    years.get(y).push({ name: L < 2 && latin || name, url, iso: y && `${y}-${m}-${d}` });
  }
  const day = new Intl.DateTimeFormat(L ? LANGS[L] : 'en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  let n = 0;
  return [...years].map(([y, acts]) => `<section class="year"><h4>${y || T.undated[L]}</h4><ul>${acts.map(a => `<li>${
    tag(a.url, 'act', `${a.name}${a.iso ? `<time datetime="${a.iso}">${day.format(new Date(a.iso)).replace('.', '')}</time>` : ''}`, `--c:${GENRES[n++ % GENRES.length].color}`)}</li>`).join('')}</ul></section>`).join('');
}
function words() {
  document.documentElement.lang = LANGS[L];
  $$('[data-t]').forEach(e => e.textContent = T[e.dataset.t][L]);
  $$('[data-alt]').forEach(e => e.alt = T[e.dataset.alt][L]);
  $$('.project').forEach((a, i) => { const p = PROJECTS[i]; $('p', a).textContent = p.line[L]; $('.btn', a).textContent = T.open[L]; $('.work', a).alt = say(p.images.find(m => m[0] === `cut-${p.cut}.webp`)?.[3] ?? p.alt); });
  $$('.row').forEach((e, i) => {
    const b = ABOUT[i], h = $('h2', e); h.setAttribute('aria-label', b.line[L]);
    h.innerHTML = `<span aria-hidden="true">${b.line[L].split(' ').map(w => `<b>${[...w].map(c => `<i>${c}</i>`).join('')}</b>`).join(' ')}</span>`;
    $('p', e).textContent = b.text[L];
  });
  $('#about').setAttribute('aria-label', T.about[L]);
  $('#plates').innerHTML = GENRES.map(g => `<li style="--c:${g.color}">${tag(g.url, 'genre', g.name[L], '')}</li>`).join('');
  $('#acts').innerHTML = lineup(ACTS); $('#reports').innerHTML = lineup(REPORTS);
  $$('[data-l]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.l === L));
  bar.setAttribute('aria-label', T.bar[L]);
}
$('.langs').onclick = e => {
  const b = e.target.closest('[data-l]'); if (!b) return;
  L = +b.dataset.l; try { localStorage.setItem('lang', L); } catch {}
  words(); measure();
};
$('#sheet').onclick = e => { if (e.target.closest('a')) $('#sheet').hidePopover(); };

document.addEventListener('click', e => {
  const b = e.target.closest('[data-case]'); if (!b) return;
  const p = PROJECTS[+b.dataset.case];
  $('#cbody').innerHTML = `<div class="ctop"><button class="btn" type="button" id="shut">${T.close[L]}</button></div>
    <div class="chead"><h2 id="ct">${p.name}</h2><p>${say(p.text)}</p>
    <dl><dt>${T.role[L]}</dt><dd>${p.role[L]}</dd><dt>${T.tools[L]}</dt><dd>${p.tools}</dd>${p.link ? `<dt>${T.site[L]}</dt><dd><a href="${p.link[1]}">${p.link[0]}</a></dd>` : ''}</dl></div>
    ${pics(p.images)}`;
  box.style.setProperty('--c', p.fill[0]); box.style.setProperty('--ink', p.ink); box.style.setProperty('--h', p.row ?? '');
  document.documentElement.style.overflow = 'hidden';
  box.showModal(); box.scrollTop = 0;
  $('#shut').onclick = () => box.close();
});
box.addEventListener('close', () => { document.documentElement.style.overflow = ''; kick(); });
$('#copy').onclick = async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText('inf_sp@icloud.com'); b.textContent = T.copied[L]; } catch { b.textContent = 'inf_sp@icloud.com'; }
  setTimeout(() => b.textContent = T.copy[L], 2200);
};

/* ---------- layout ---------- */
const cv = $('#stage'), ctx = cv.getContext('2d', { alpha: false });
let W = 0, H = 0, dpr = 1, edge = 16, marks = [], areas = [], works = [], plates = [], sea = 0, shore = 0, lift = 0, end0 = 0, headroom = 0, lines = [], hang = null;
function measure() {
  W = document.documentElement.clientWidth; H = innerHeight; edge = $('header').getBoundingClientRect().left;
  const inner = W - 2 * edge, narrow = W <= 800 || W <= H, top = e => e.getBoundingClientRect().top + scrollY;
  marks = $$('.mark').map(m => {   // as wide as the page, but never into the text above it
    m.style.width = 'max-content'; m.style.fontSize = '100px';
    const pin = m.closest('.pin'), note = $('.intro', pin), host = $('.host', pin), wide = host && !narrow ? W * .53 : inner;
    if (host) { host.style.fontSize = '100px'; host.style.fontSize = 100 * wide / host.scrollWidth + 'px'; }
    const room = pin.offsetHeight - note.offsetTop - note.offsetHeight - edge - 24 - (host ? host.offsetHeight + 8 : 0);
    const size = Math.max(60, Math.min(100 * wide / m.scrollWidth, room / (host ? 1.32 : 1)));
    m.style.fontSize = size + 'px';
    const r = $('.gap', m).getBoundingClientRect();
    return { m, x: r.left + r.width * .06, w: r.width * .88, h: size * .115, base: r.bottom + scrollY, roof: note.offsetTop + note.offsetHeight + size * .06 + 24 };
  });
  $$('.project h2, #photography h2').forEach(h => {
    h.style.fontSize = '100px';
    h.style.fontSize = Math.min(100 * inner / h.scrollWidth, H * (narrow ? .16 : h.closest('.project') ? .42 : .3)) + 'px';
  });
  const pin = $('#photography .pin'), title = $('h2', pin);
  $('.lead').style.top = title.offsetTop + title.offsetHeight + 20 + 'px';
  sea = top(pin); shore = pin.offsetHeight * (narrow ? .6 : .66);
  dock(inner, $('.lead').offsetTop + $('.lead').offsetHeight, pin.offsetHeight);
  // about: every line fills the column; the portrait stands at the bottom of the window, on a phone above the address
  const col = narrow ? inner : W * .57;
  lines = $$('.row h2').map(h => {
    const t = h.firstChild, all = $$('i', h); all.forEach(e => e.style.cssText = ''); h.style.fontSize = '100px';
    const fs = Math.min(100 * col / t.offsetWidth, H * .2); h.style.fontSize = fs + 'px';
    const r = h.getBoundingClientRect();
    return { fs, y: r.top + scrollY + r.height / 2, all: all.map(e => { const b = e.getBoundingClientRect(); return { e, x: b.left + b.width / 2, v: 0 }; }) };
  });
  const last = $('#contact .pin'), text = $('.intro', last), note = text.offsetTop + text.offsetHeight, foot = $('.mail', last).offsetTop + 40;
  const pw = narrow ? Math.min(inner * .74, (foot - note - 24) * 836 / 886) : Math.min(W * .34, 500, H * .6), ph = pw * 886 / 836;
  lift = narrow ? marks[1].h * 7.4 : 0; end0 = top(last); headroom = narrow ? 0 : H - ph - edge - 70;
  const css = $('#self').style;
  css.setProperty('--ph', ph + 'px'); css.setProperty('--pw', pw + 'px'); css.setProperty('--foot', foot + 'px'); css.setProperty('--cx', (narrow ? W / 2 : W - edge - pw / 2) + 'px');
  marks[1].roof = Math.max(marks[1].roof, narrow ? foot - ph * .38 + lift : edge + 70 + ph * .78);
  hook();
  areas = [{ top: -1e6, fill: FILL.top }, ...$$('.project').map((e, i) => ({ top: top(e), fill: PROJECTS[i].fill })),
    { top: sea, fill: FILL.photography }, { top: sea + shore, fill: FILL.concerts },
    { top: top($('#about')), fill: FILL.contact }];
  areas.push({ top: 1e9, fill: FILL.tide });   // the surface under the address
  works = $$('.work').filter(e => e !== hang?.e).map(e => ({ e, mid: top(e.closest('.pin')) + H / 2 }));
  dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = Math.round(W * dpr); cv.height = Math.round(cv.clientHeight * dpr); cv.style.width = W + 'px';
  kick();
}

/* ---------- the surface: a row of springs that the underscore floats on ---------- */
const N = 90, h = new Float32Array(N), v = new Float32Array(N);
const push = (x, f, wide = 7) => { const c = x / W * (N - 1); for (let i = 0; i < N; i++) v[i] += f * Math.exp(-(((i - c) / wide) ** 2)); };
function swell(dt) {
  for (let s = 0; s < 2; s++) {
    for (let i = 0; i < N; i++) {
      const l = h[Math.max(0, i - 1)], r = h[Math.min(N - 1, i + 1)];
      v[i] += ((l + r - 2 * h[i]) * 90 - h[i] * 9) * dt / 2;
      v[i] *= Math.exp(-dt * .85);
    }
    for (let i = 0; i < N; i++) h[i] = clamp(h[i] + v[i] * dt / 2, -H * .16, H * .16);
  }
}
let now = 0;
const wave = (x, seed) => {
  if (calm.matches) return 0;
  const c = clamp(x / W, 0, 1) * (N - 1), i = Math.min(N - 2, c | 0), a = h[i] + (h[i + 1] - h[i]) * (c - i);
  return a + Math.sin(x / W * 5 + now * .7 + seed) * H * .009 + Math.sin(x / W * 11 - now * .5 + seed * 2) * H * .004;
};
function pour(y, [deep, light], seed) {   // everything below y takes the colour
  if (y - H * .2 > cv.clientHeight) return;
  const g = ctx.createLinearGradient(0, y, 0, y + H * .75);
  g.addColorStop(0, light); g.addColorStop(1, deep);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, cv.clientHeight + 2);
  const step = Math.max(6, W / 180);
  for (let x = 0; x <= W + step; x += step) ctx.lineTo(x, y + wave(x, seed));
  ctx.lineTo(W + step, cv.clientHeight + 2); ctx.fill();
}

/* ---------- the mascot hangs from the title by both hands and swings ---------- */
function hook() {
  const i = PROJECTS.findIndex(p => p.hang); if (i < 0) return;
  const { width, hands: [l, r], hold } = PROJECTS[i].hang, art = $$('.project')[i], pin = $('.pin', art), e = $('.work', art), title = $('h2', art), name = $('span:last-child', title).firstChild;
  const box = pin.getBoundingClientRect(), base = $('.base', art).getBoundingClientRect().bottom - box.top, fs = parseFloat(title.style.fontSize);
  const grip = ([n, d]) => { const g = document.createRange(); g.setStart(name, n); g.setEnd(name, n + 1); const b = g.getBoundingClientRect(); return (d < 0 ? b.right : b.left) + fs * d - box.left; };
  const [a, b] = hold.map(grip), k = (b - a) / Math.hypot(r[0] - l[0], r[1] - l[1]), tilt = Math.atan2(l[1] - r[1], r[0] - l[0]);
  Object.assign(e.style, { width: width * k + 'px', left: a - l[0] * k + 'px', top: base - fs * .045 - l[1] * k + 'px', transformOrigin: `${l[0] * k}px ${l[1] * k}px`, rotate: tilt + 'rad' });
  if (hang?.e !== e) {
    hang = { e, a: 0, v: 0 };
    e.addEventListener('pointermove', m => { if (!calm.matches) hang.v += clamp(m.movementX, -30, 30) * .012; });
    e.addEventListener('click', () => { if (!calm.matches) hang.v += (hang.a > 0 ? 1 : -1) * 1.5; });
  }
  hang.top = areaTop(art);
}
const areaTop = e => e.getBoundingClientRect().top + scrollY;
function swing(dt, y, moved) {   // a skew keeps both hands exactly where they are
  if (!hang || calm.matches || Math.abs(hang.top - y) > H * 1.2) return;
  hang.v += (-hang.a * 9 - hang.v * .55 + Math.sin(now * 2.6) * .16 + moved * .035) * dt;
  hang.a = clamp(hang.a + hang.v * dt, -.42, .42);
  hang.e.style.transform = `skewX(${hang.a.toFixed(4)}rad)`;
}

/* ---------- the three lines about me: letters swell under the pointer, a slow wave runs through them ---------- */
function letters(y) {
  if (calm.matches) return;
  lines.forEach(({ fs, y: ly, all }, r) => {
    const sy = ly - y; if (sy < -fs || sy > H + fs) return;
    const near = mouse === null ? 0 : Math.exp(-(((mouse - sy) / (fs * .9)) ** 2));
    let sum = 0;
    for (const [i, l] of all.entries()) sum += l.g = Math.sin(i * .5 - now * 1.5 + r * 1.9) * .42 + near * 2.6 * Math.exp(-(((mouseX - l.x) / (fs * 1.05)) ** 2));
    for (const l of all) {   // what one letter gains, the others give back, so the line keeps its length
      l.v += (l.g - sum / all.length - l.v) * .16;
      const s = L === 2 ? clamp(Math.round((690 + l.v * 210) / 30) * 30, 260, 900) : clamp(Math.round((110 + l.v * 30) / 3) * 3, 56, 150);
      if (l.s !== s) { l.s = s; if (L === 2) l.e.style.fontWeight = s; else l.e.style.fontStretch = s + '%'; }
    }
  });
}

/* ---------- genre plates: they float, bump into each other, and can be thrown ---------- */
let grip = null, dropped = false, beat = 0;
function dock(inner, roof, floor) {   // a place for each plate along the shore; what does not fit goes one row deeper
  const box = $('#plates'), els = $$('li', box), fresh = plates.length !== els.length || plates[0]?.e !== els[0];
  let list, rows, h, low, step;
  for (let z = 1; z > .5; z -= .06) {   // in a low window the plates get smaller until the rows stop touching
    box.style.setProperty('--z', z); rows = []; h = els[0].offsetHeight; low = floor - h * .95;
    list = els.map((e, i) => { const w = e.offsetWidth; let k = rows.findIndex(r => r + w + 10 <= inner); if (k < 0) k = rows.push(0) - 1; rows[k] += w + 10; return { e, w, h, row: k, x: i }; });
    step = Math.min(h * 1.65, (low - roof - h) / Math.max(1, rows.length - 1));
    if (step >= h * 1.3) break;
  }
  shore = Math.min(shore, low - (rows.length - 1) * step);
  for (const p of list) p.deep = p.row * step - h * .1;
  berth(list, inner);
  plates = list.map((p, i) => Object.assign(p, !fresh || plates[i] ? { x: p.home, y: plates[i].y, vx: 0, vy: 0, a: 0, va: 0, wet: plates[i].wet } : { x: p.home, y: shore + p.deep, vx: 0, vy: 0, a: 0, va: 0, wet: true }));
}
function berth(list, inner = W - 2 * edge) {   // whoever ends up further left gets the place on the left
  for (const k of new Set(list.map(p => p.row))) {
    const row = list.filter(p => p.row === k).sort((a, b) => a.x - b.x), gap = (inner - row.reduce((a, p) => a + p.w, 0)) / (row.length + 1);
    let x = edge;
    for (const p of row) { x += gap; p.home = x + p.w / 2; x += p.w; }
  }
}
const SEED = 7 * 1.7;   // concerts is the seventh fill, plates must ride the same wave
function floatPlates(dt, y) {
  const off = sea - y;
  if (off > H || off < -H) return;
  if (calm.matches) { for (const p of plates) { p.x = p.home; p.y = shore + p.deep; p.a = 0; place(p); } return; }
  if (!dropped && off < H * .55) { dropped = true; plates.forEach((p, i) => { p.y = -p.h * (1 + i * 1.4); p.a = (i % 2 ? 1 : -1) * .35; p.wet = false; }); }
  if (!dropped) { for (const p of plates) { p.y = -p.h * 2; place(p); } return; }
  if (now > beat) {   // the bass: every now and then something kicks a plate from below
    beat = now + .35 + Math.random() * .7;
    const p = plates[Math.random() * plates.length | 0];
    if (p !== grip?.p && p.wet) { p.vy -= 150; p.va += (Math.random() < .5 ? -1 : 1) * (2 + Math.random() * 3) * Math.min(1, (W < 800 ? 1.8 : 3) * p.h / p.w); push(p.x, 230, 4); }
  }
  berth(plates);
  const s = dt / 2;
  for (let n = 0; n < 2; n++) {
    for (const p of plates) {
      if (grip?.p === p && grip.moved) continue;
      const ride = 1 / (1 + p.row * .7), tilt = Math.atan2(wave(p.x + p.w / 2, SEED) - wave(p.x - p.w / 2, SEED), p.w);   // the deeper, the calmer
      const want = shore + wave(p.x, SEED) * ride + p.deep, slope = clamp(tilt * ride, -.4, .4);
      if (p.y < want - p.h * .55) { p.vy += H * 3.2 * s; p.wet = false; }
      else {
        if (!p.wet) { p.wet = true; push(p.x, clamp(p.vy, 0, 1500) * .3, 6); }
        p.vy += ((want - p.y) * 70 - p.vy * 5.5) * s;
        p.va += ((slope * .9 - p.a) * 90 - p.va * 5) * s;
      }
      p.vx += ((p.home - p.x) * 5 - p.vx * 2.2) * s;
      p.x += p.vx * s; p.y += p.vy * s; p.a += p.va * s;
      const side = p.w / 2 + 4;
      if (p.x < side || p.x > W - side) { p.x = clamp(p.x, side, W - side); p.vx *= -.6; }
    }
    for (let i = 0; i < plates.length; i++) for (let j = i + 1; j < plates.length; j++) {
      const a = plates[i], b = plates[j], dx = b.x - a.x, lap = (a.w + b.w) / 2 + 8 - Math.abs(dx);
      if (lap <= 0 || Math.abs(a.y - b.y) > (a.h + b.h) * .42) continue;
      const d = dx < 0 ? -1 : 1, fa = grip?.p === a ? 0 : grip?.p === b ? 1 : .5, hit = (a.vx - b.vx) * d;
      a.x -= d * lap * fa * .5; b.x += d * lap * (1 - fa) * .5;
      if (hit > 0) { a.vx -= d * hit * fa * 1.5; b.vx += d * hit * (1 - fa) * 1.5; a.va -= hit * .004; b.va += hit * .004; }
    }
  }
  for (const p of plates) place(p);
}
const place = p => p.e.style.transform = `translate(${(p.x - p.w / 2).toFixed(1)}px,${(p.y - p.h / 2).toFixed(1)}px) rotate(${p.a.toFixed(4)}rad)`;
$('#plates').addEventListener('pointerdown', e => {
  const p = plates.find(p => p.e.contains(e.target)); if (!p || e.button || calm.matches) return;
  grip = { p, id: e.pointerId, x: e.clientX, y: e.clientY, dx: p.x - e.clientX, dy: p.y - e.clientY, t: e.timeStamp, moved: false };
});
addEventListener('pointermove', e => {
  if (grip?.id !== e.pointerId) return;
  if (!grip.moved && Math.hypot(e.clientX - grip.x, e.clientY - grip.y) < 6) return;
  const p = grip.p, dt = Math.max(.004, (e.timeStamp - grip.t) / 1000), x = e.clientX + grip.dx, y = clamp(e.clientY + grip.dy, p.h / 2, shore + Math.max(...plates.map(q => q.deep)) + p.h * .6);
  if (grip.moved) { p.vx = p.vx * .6 + .4 * (x - p.x) / dt; p.vy = p.vy * .6 + .4 * (y - p.y) / dt; }
  if (Math.abs(y - shore) < p.h) push(x, clamp(y - p.y, -40, 40) * 9, 5);
  p.a = clamp(p.vx * .0002, -.35, .35); p.x = x; p.y = y; grip.t = e.timeStamp; grip.moved = true; kick();
});
const drop = e => {
  if (grip?.id !== e.pointerId) return;
  const { p, moved } = grip;
  if (moved) { p.vx = clamp(p.vx, -2600, 2600); p.vy = clamp(p.vy, -1900, 1900); p.wet = p.y > shore - p.h * .5; p.e.dataset.thrown = 1; setTimeout(() => delete p.e.dataset.thrown); }
  grip = null; kick();
};
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
$('#plates').addEventListener('click', e => {
  const li = e.target.closest('li'), p = plates.find(p => p.e === li); if (!p) return;
  if (li.dataset.thrown) return e.preventDefault();
  if (calm.matches) return;
  p.vy = -H * 1.15; p.va = (Math.random() < .5 ? -1 : 1) * 5; push(p.x, 520, 5); kick();
});

let line = -1, held = null, mouse = null, mouseX = 0, begun = 0, running = false, last = 0, seenY = scrollY;
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  if (mouse !== null) push(e.clientX, clamp(e.clientY - mouse, -40, 40) * 5);
  mouse = e.clientY; mouseX = e.clientX; held = null; kick();
}, { passive: true });
document.documentElement.addEventListener('pointerleave', () => mouse = null);
bar.addEventListener('pointerdown', e => { bar.setPointerCapture(e.pointerId); held = e.clientY; });
bar.addEventListener('pointermove', e => { if (!bar.hasPointerCapture(e.pointerId)) return; const y = clamp(e.clientY, 20, H - 20); push(e.clientX, clamp(y - (held ?? y), -40, 40) * 6); held = y; kick(); });
bar.addEventListener('keydown', e => {
  const s = { ArrowUp: -.05, ArrowDown: .05, PageUp: -.2, PageDown: .2 }[e.key];
  if (s) { e.preventDefault(); mouse = null; held = clamp((held ?? line) + s * H, 20, H - 20); push(marks[0].x + marks[0].w / 2, s * 1500); kick(); }
});
addEventListener('scroll', () => { if (Math.abs(scrollY - seenY) > 2) held = null; kick(); }, { passive: true });

function frame(ms) {
  running = false;
  if (box.open || album.open || document.hidden) return;
  const dt = clamp((ms - last) / 1000 || .016, .001, .04); last = ms; now = ms / 1000;
  const y = scrollY, moved = clamp(y - seenY, -120, 120); seenY = y;
  if (moved && !calm.matches) { push(W * (.5 + .45 * Math.sin(now * 2.3)), -moved * 3.2, 11); }
  if (!calm.matches) swell(dt);

  floatPlates(dt, y);

  // the level follows the pointer on the first and last screen
  const lastTop = end0, end = y > lastTop - H * .6, m = marks[end ? 1 : 0], shift = end ? lastTop - y : -y;
  const rest = m.base - y - m.h / 2;
  let want = held ?? (mouse !== null && Math.abs(shift) < H * .5 ? mouse : rest);
  if (!begun) { begun = ms; line = calm.matches ? rest : H * 1.15; if (!calm.matches) { push(W * .2, -900, 9); push(W * .75, 700, 12); } }
  want = Math.max(want, m.roof + shift);   // never over the text
  if (ms - begun < 1800 && held === null) want = rest;
  if (Math.abs(line - want) > H * 2) line = want;
  line += (want - line) * (1 - Math.exp(-dt * (ms - begun < 1800 ? 3.2 : 8)));
  if (moved && mouse === null) line = want;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // start from the lowest colour that already covers the top of the screen
  const level = i => i === 1 ? Math.min(areas[1].top - y, line - Math.max(0, y) * (mouse !== null ? 1 : 0)) : i === areas.length - 1 ? (end ? Math.max(line - lift, lastTop - y + H * .2) : 1e6) : areas[i].top - y;
  let first = 0; for (let i = 1; i < areas.length; i++) if (level(i) < -H * .2) first = i;
  const base = areas[first].fill, sky = first === 0 || first === areas.length - 2;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, base[0]); g.addColorStop(1, sky ? base[1] : base[0]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, cv.clientHeight);
  for (let i = first + 1; i < areas.length; i++) {
    pour(level(i), areas[i].fill, i * 1.7);
  }

  // the tide covers the lower part of the portrait and carries it up
  const wet = areas.length - 1, tide = level(wet), up = clamp(H - tide - me.offsetHeight * .22, 0, headroom);
  me.style.transform = up ? `translateY(${-up.toFixed(1)}px)` : '';
  let clip = 'none';
  if (end) {
    const b = me.getBoundingClientRect();
    if (tide < b.bottom + H * .2) {
      const pts = ['0 0', '100% 0'];
      for (let i = 28; i >= 0; i--) { const x = b.width * i / 28; pts.push(`${x.toFixed(1)}px ${clamp(tide + wave(b.left + x, wet * 1.7) - b.top + 1, 0, b.height).toFixed(1)}px`); }
      clip = `polygon(${pts.join()})`;
    }
  }
  if (me.style.clipPath !== clip) me.style.clipPath = clip;
  swing(dt, y, moved);
  letters(y);

  // the underscore rides the surface
  const surf = level(end ? areas.length - 1 : 1), seed = (end ? areas.length - 1 : 1) * 1.7, c = m.x + m.w / 2, sunk = end ? lift : 0;
  const by = surf + sunk + wave(c, seed), tilt = clamp(Math.atan2(wave(m.x + m.w, seed) - wave(m.x, seed), m.w), -.5, .5);
  const shown = by > -60 && by < H + 60 && (end || y < H);
  bar.classList.toggle('split', end);
  bar.style.visibility = shown ? 'visible' : 'hidden';
  bar.style.width = m.w + 'px'; bar.style.height = m.h + 'px';
  bar.style.transform = `translate(${m.x}px,${by - m.h / 2}px) rotate(${tilt}rad)`;
  bar.setAttribute('aria-valuenow', Math.round(clamp(1 - by / H, 0, 1) * 100));

  // the work drifts a little slower than its poster
  if (!calm.matches) for (const w of works) { const d = (w.mid - y - H / 2) / H; if (Math.abs(d) < 1.2) w.e.style.transform = `translateY(${d * 9}svh)`; }
  if (!calm.matches || Math.abs(want - line) > .3) kick();
}
function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }

/* ---------- albums: justified rows on white, one photo at a time on black ----------
   the address holds the state: #/<album> and #/<album>/<photo>, so Back works and every photo has its own link */
const PREVIEW = new URLSearchParams(location.search).has('gallery');   // the names open albums here only with ?gallery in the address
const album = $('#album'), shot = $('#shot'), strip = $('#strip');
const folder = url => url?.match(/folders\/([\w-]+)/)?.[1];
const ALBUMS = [ACTS, REPORTS, GENRES.filter(g => folder(g.url)).map(g => [g.name, '', '', g.url])].flatMap(list => {
  const byId = new Map();   // two evenings can share one folder
  for (const [name, latin, date, url] of [...list].sort((a, b) => stamp(b[2]).localeCompare(stamp(a[2])))) {
    const id = folder(url), a = byId.get(id);
    if (a) a.dates.unshift(date); else byId.set(id, { id, url, name, latin, dates: date ? [date] : [] });
  }
  const all = [...byId.values()];
  return all.map((a, i) => ({ ...a, next: all[(i + 1) % all.length] }));
});
const title = a => Array.isArray(a.name) ? a.name[L] : L < 2 && a.latin || a.name;
const wide = a => /[а-яё]/i.test(title(a)) ? ' cyr' : '';   // Cyrillic has no condensed cut
const photo = (id, size) => `https://lh3.googleusercontent.com/d/${id}=${size}-rw`;
const thumb = id => photo(id, 'h' + (devicePixelRatio > 1.2 ? 480 : 300));
let set = null, at = 0, resting = 0, folding = false;   // the open album, the photo on screen

function go(hash) { history.pushState({ in: 1 }, '', hash); route(); }
function away(hash = '') {   // one level up: back, or in place when the visitor came by a direct link
  if (history.state?.in) return history.back();
  history.replaceState(null, '', hash || location.pathname + location.search); route();
}
async function route() {
  const [, id, n] = location.hash.match(/^#\/([\w-]{20,})(?:\/(\d+))?$/) || [], a = ALBUMS.find(x => x.id === id);
  if (!a) { if (shot.open) shot.close(); if (album.open) album.close(); return; }
  if (set?.a !== a) {
    const mine = set = { a, list: null };
    const day = new Intl.DateTimeFormat(L ? LANGS[L] : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    album.innerHTML = `<div class="ctop"><button class="btn" type="button" id="leave">${T.close[L]}</button></div>
      <div class="ahead"><h2 id="at" class="tall${wide(a)}">${title(a)}</h2>${a.dates.length ? `<p>${a.dates.map(d => day.format(new Date(stamp(d, '-'))).replace(' г.', '')).join(', ')}</p>` : ''}</div>
      <div class="shots"></div>
      <div class="afoot"><a class="more" href="#/${a.next.id}"><span>${T.next[L]}</span><b class="tall${wide(a.next)}">${title(a.next)}</b></a><a href="${a.url}" target="_blank" rel="noopener">${T.drive[L]}</a></div>`;
    document.documentElement.style.overflow = 'hidden';
    if (shot.open) shot.close();
    if (!album.open) album.showModal();
    album.scrollTop = 0; $('#leave').onclick = () => away();
    try {
      const r = await fetch(`albums/${id}.json`); if (!r.ok) throw r.status;
      const list = await r.json(); if (set !== mine) return;
      set.list = list;
      $('.shots', album).innerHTML = list.map(([p, r], i) => `<a href="#/${id}/${i + 1}" style="--r:${r}"><img src="${thumb(p)}" alt="${T.photo[L]} ${i + 1}" loading="lazy" decoding="async"></a>`).join('');
    } catch { if (set === mine) $('.shots', album).innerHTML = `<p>${T.lost[L]}</p>`; return; }
  }
  if (!set.list) return;
  const i = n ? clamp(n - 1, 0, set.list.length - 1) : -1;
  if (i < 0) { if (shot.open) fold(); } else if (!shot.open) unfold(i); else if (i !== at) slide(i, false);
}

function unfold(i) {
  strip.innerHTML = set.list.map(([, r]) => `<figure style="--r:${r}"><img alt=""></figure>`).join('');
  $$('.flip', shot).forEach(b => b.setAttribute('aria-label', T[b.dataset.d > 0 ? 'after' : 'prev'][L]));
  shot.setAttribute('aria-label', title(set.a)); $('#back').textContent = T.close[L];
  at = -1; shot.showModal(); slide(i, false); grow(1);
}
async function fold() {
  if (folding) return; folding = true;
  shot.classList.add('out'); await grow(-1); shot.classList.remove('out'); folding = false;
  shot.close(); strip.innerHTML = ''; $$('.shots a', album)[at]?.focus({ preventScroll: true });
}
function slide(i, smooth = !calm.matches) {
  strip.scrollTo({ left: i * strip.clientWidth, behavior: smooth ? 'smooth' : 'instant' });
  if (!smooth) turned(i);
}
function turned(i) {
  if (i === at || !set?.list?.[i]) return;
  at = i; $('#count').textContent = `${i + 1} / ${set.list.length}`;
  const need = Math.max(innerWidth, innerHeight) * Math.min(devicePixelRatio || 1, 2), size = 's' + clamp(Math.ceil(need / 400) * 400, 800, 2400);
  const all = $$('figure img', strip);
  for (const j of [i, i + 1, i - 1, i + 2]) {   // the neighbours load before they are asked for
    const m = all[j]; if (!m || m.src) continue;
    const [p] = set.list[j];
    m.style.backgroundImage = `url("${thumb(p)}")`; m.src = photo(p, size); m.alt = `${T.photo[L]} ${j + 1}`;
  }
  $$('.flip', shot).forEach(b => { b.hidden = !set.list[i + +b.dataset.d]; });
  const hash = `#/${set.a.id}/${i + 1}`;
  if (location.hash !== hash) history.replaceState(history.state, '', hash);
}
function grow(way) {   // the photo grows out of its place in the rows and returns there
  const small = $$('.shots a', album)[at], big = $$('figure img', strip)[at];
  if (way < 0) small?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  if (calm.matches || !small || !big) return;
  const s = small.getBoundingClientRect(), b = big.getBoundingClientRect();
  const put = { transform: `translate(${s.left + s.width / 2 - b.left - b.width / 2}px,${s.top + s.height / 2 - b.top - b.height / 2}px) scale(${s.width / b.width})` };
  const move = { duration: 340, easing: 'cubic-bezier(.3,0,.1,1)', fill: 'both' }, steps = a => way < 0 ? a.reverse() : a;
  const all = [shot.animate(steps([{ backgroundColor: 'rgb(0 0 0/0)' }, { backgroundColor: '#000' }]), move), big.animate(steps([put, { transform: 'none' }]), move)];
  const done = Promise.all(all.map(a => a.finished)).catch(() => {});
  return way < 0 ? done : done.then(() => all.forEach(a => a.cancel()));
}

// a photo that is refused the first time is asked for once more at its other address
function again({ target: m }) { const id = m.src?.match(/\/d\/([\w-]+)=/)?.[1]; if (id) setTimeout(() => { m.src = `https://drive.google.com/thumbnail?id=${id}&sz=w1600`; }, 700); }
for (const e of [album, strip]) e.addEventListener('error', again, true);
album.addEventListener('load', e => e.target.classList.add('in'), true);
strip.addEventListener('scroll', () => { clearTimeout(resting); resting = setTimeout(() => { if (shot.open && !folding) turned(Math.round(strip.scrollLeft / strip.clientWidth)); }, 90); }, { passive: true });
shot.addEventListener('click', e => {
  const b = e.target.closest('.flip');
  if (b) slide(clamp(at + +b.dataset.d, 0, set.list.length - 1));
  else if (e.target.closest('#back')) away(`#/${set.a.id}`);
});
shot.addEventListener('keydown', e => {
  const i = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: set.list.length - 1 }[e.key];
  if (i === undefined) return;
  e.preventDefault(); if (set.list[i]) slide(i, false);
});
shot.addEventListener('cancel', e => { e.preventDefault(); away(`#/${set.a.id}`); });
album.addEventListener('cancel', e => { e.preventDefault(); away(); });
album.addEventListener('close', () => { document.documentElement.style.overflow = ''; set = null; kick(); });
document.addEventListener('click', e => {
  const a = e.target.closest?.('a[href]');
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.parentNode.className === 'afoot' && a.target) return;
  const href = a.getAttribute('href'), id = folder(href);
  if (a.className === 'more') { e.preventDefault(); history.replaceState(history.state, '', href); route(); }
  else if (href.startsWith('#/')) { e.preventDefault(); go(href); }
  else if (PREVIEW && ALBUMS.some(x => x.id === id)) { e.preventDefault(); go(`#/${id}`); }
});
addEventListener('popstate', route);
addEventListener('resize', () => { if (shot.open) strip.scrollTo({ left: at * strip.clientWidth, behavior: 'instant' }); });

words(); measure(); route();
document.fonts?.ready.then(measure);
new ResizeObserver(measure).observe($('main'));
addEventListener('resize', measure); document.addEventListener('visibilitychange', kick);
}
