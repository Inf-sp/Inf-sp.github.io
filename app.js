{
const pics = a => `<div class="rows">${a.map(([src, alt]) => `<figure style="--r:1.4"><img src="${esc(src)}" alt="${esc(say(alt))}"></figure>`).join('')}</div>`;

$('#work').innerHTML = PROJECTS.map((p, i) => `
  <article class="scene project ${p.cut}" id="${p.id}" style="--ink:${p.ink}"><div class="pin">
    <h2>${p.hang ? p.name.replace(/(\S+) (\S+)/, '<span>$1</span> <span>$2<i class="base"></i></span>') : esc(p.name)}</h2>
    <img class="work" src="${esc(p.poster)}" alt="">
    <div class="cap"><p></p><button class="btn" type="button" data-case="${i}"></button></div>
  </div></article>`).join('');

const bar = $('#bar'), me = $('#me'), ME = [200, 240, 280, 320, 360, 400, 440, 480, 500, 540, 580, 624, 660, 700, 750, 800, 850, 900, 950, 1000, 1060, 1120, 1250, 1400, 1500];

$('#about').innerHTML = ABOUT.map(b => `<div class="row"><h2></h2><p></p><p class="kit">${esc(b.kit)}</p></div>`).join('');

onWords.push(() => {
  $$('.project').forEach((a, i) => { const p = PROJECTS[i]; $('p', a).textContent = p.line[L]; $('.btn', a).textContent = T.open[L]; $('.work', a).alt = p.alt[L]; });
  $$('.row').forEach((e, i) => {
    const b = ABOUT[i], h = $('h2', e); h.setAttribute('aria-label', b.line[L]);
    h.innerHTML = `<span aria-hidden="true">${b.line[L].split(' ').map(w => `<b>${[...w].map(c => `<i>${esc(c)}</i>`).join('')}</b>`).join(' ')}</span>`;
    $('p', e).textContent = b.text[L];
  });
  $('#about').setAttribute('aria-label', T.about[L]);
  bar.setAttribute('aria-label', T.bar[L]);
});
const box = $('#case');   // the window of one project
function raise() {
  document.documentElement.style.overflow = 'hidden';
  box.showModal(); box.scrollTop = 0;
  $('#shut').onclick = () => box.close();
  history.pushState({ box: 1 }, '');   // the back button of the browser closes the window too
}
box.addEventListener('close', () => { document.documentElement.style.overflow = ''; if (history.state?.box) history.back(); kick(); });
addEventListener('popstate', () => { if (box.open && !history.state?.box) box.close(); });
if (history.state?.box) history.replaceState(null, '');
document.addEventListener('click', e => {
  const b = e.target.closest('[data-case]'); if (!b) return;
  const p = PROJECTS[+b.dataset.case];
  $('#cbody').innerHTML = `<div class="ctop"><button class="btn" type="button" id="shut">${T.close[L]}</button></div>
    <div class="chead"><h2 id="ct">${esc(p.name)}</h2><p>${esc(say(p.text))}</p>
    <dl>${[[T.role[L], p.role[L]], ...p.extra.map(e => e.map(say)), [T.tools[L], p.tools]].filter(e => e[1]).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}${p.link ? `<dt>${T.site[L]}</dt><dd><a href="${esc(p.link)}">${esc(p.link.replace(/^https?:\/\/(www\.)?|\/$/g, ''))}</a></dd>` : ''}</dl></div>
    ${pics(p.images)}`;
  box.style.setProperty('--c', p.fill[0]); box.style.setProperty('--ink', p.ink); box.style.setProperty('--h', p.row);
  raise();
  $$('.rows img', box).forEach(m => m.onload = () => m.parentNode.style.setProperty('--r', (m.naturalWidth / m.naturalHeight).toFixed(3)));
});
$('#copy').onclick = async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText('inf_sp@icloud.com'); b.textContent = T.copied[L]; } catch { b.textContent = 'inf_sp@icloud.com'; }
  setTimeout(() => b.textContent = T.copy[L], 2200);
};

/* ---------- layout ---------- */
const cv = $('#stage'), ctx = cv.getContext('2d', { alpha: false });
let W = 0, H = 0, dpr = 1, edge = 16, marks = [], areas = [], works = [], lift = 0, end0 = 0, headroom = 0, lines = [], hang = null;
onMeasure.push(() => {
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
  $$('.project h2').forEach(h => {
    h.style.fontSize = '100px';
    h.style.fontSize = Math.min(100 * inner / h.scrollWidth, H * (narrow ? .16 : .42)) + 'px';
  });
  // about: every line fills the column; the portrait stands at the bottom of the window, on a phone above the address
  const col = narrow ? inner : W * .57;
  lines = $$('.row h2').map(h => {
    const t = h.firstChild, all = $$('i', h); all.forEach(e => e.style.cssText = ''); h.style.fontSize = '100px';
    const fs = Math.min(100 * col / t.offsetWidth, H * .2); h.style.fontSize = fs + 'px';
    const r = h.getBoundingClientRect();
    return { fs, y: r.top + scrollY + r.height / 2, all: all.map(e => { const b = e.getBoundingClientRect(); return { e, x: b.left + b.width / 2, v: 0 }; }) };
  });
  const last = $('#contact .pin'), text = $('.intro', last), note = text.offsetTop + text.offsetHeight, foot = $('.mail', last).offsetTop + 40;
  let pw = narrow ? Math.min(inner * .74, (foot - note - 24) * 836 / 886) : Math.min(W * .34, 500, H * .6);
  const px = devicePixelRatio || 1, size = ME.findLast(w => w <= pw * px) || ME[0], ph = 2 * Math.round(size * 1023 / 1932) / px; pw = size / px;   // the portrait has a file for every size, one pixel of the file is one pixel of the screen
  lift = narrow ? marks[1].h * 7.4 : 0; end0 = top(last); headroom = narrow ? 0 : H - ph - edge - 70;
  const self = $('#self'), css = self.style; css.marginTop = css.minHeight = ''; const at = self.getBoundingClientRect(), whole = v => Math.ceil(v * px - .02) / px, y0 = at.top + scrollY;
  css.marginTop = whole(y0) - y0 + 'px'; css.minHeight = whole(at.height) + 'px';   // the block starts and ends on a whole pixel, between two pixels the portrait gets soft
  css.setProperty('--ph', ph + 'px'); css.setProperty('--pw', pw + 'px'); css.setProperty('--foot', foot + 'px'); css.setProperty('--left', Math.round((narrow ? (W - pw) / 2 : W - edge - pw) * px) / px + 'px');
  if (!me.src.endsWith(`me/${size}.webp`)) me.src = `me/${size}.webp`;
  marks[1].roof = Math.max(marks[1].roof, narrow ? foot - ph * .38 + lift : edge + 70 + ph * .78);
  marks[0].floor = 1e6; marks[1].floor = narrow ? foot - 14 + lift : 1e6;   // on a phone the portrait stands still, its cut edge is the lowest the water may go
  hook();
  areas = [{ top: -1e6, fill: FILL.top }, ...$$('.project').map((e, i) => ({ top: top(e), fill: PROJECTS[i].fill })),
    { top: top($('#photography')), fill: FILL.photography }, { top: top($('#about')), fill: FILL.contact }];
  areas.push({ top: 1e9, fill: FILL.tide });   // the surface under the address
  works = $$('.work').filter(e => e !== hang?.e).map(e => ({ e, mid: top(e.closest('.pin')) + H / 2 }));
  dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = Math.round(W * dpr); cv.height = Math.round(cv.clientHeight * dpr); cv.style.width = W + 'px';
  kick();
});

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
function pour(y, [deep, light], seed, skim = s => s) {   // everything below y takes the colour
  if (y - H * .2 > cv.clientHeight) return;
  const g = ctx.createLinearGradient(0, y, 0, y + H * .75);
  g.addColorStop(0, light); g.addColorStop(1, deep);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, cv.clientHeight + 2);
  const step = Math.max(6, W / 180);
  for (let x = 0; x <= W + step; x += step) ctx.lineTo(x, skim(y + wave(x, seed)));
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
  if (box.open || document.hidden) return;
  const dt = clamp((ms - last) / 1000 || .016, .001, .04); last = ms; now = ms / 1000;
  const y = scrollY, moved = clamp(y - seenY, -120, 120); seenY = y;
  if (moved && !calm.matches) { push(W * (.5 + .45 * Math.sin(now * 2.3)), -moved * 3.2, 11); }
  if (!calm.matches) swell(dt);

  // the level follows the pointer on the first and last screen
  const lastTop = end0, end = y > lastTop - H * .6, m = marks[end ? 1 : 0], shift = end ? lastTop - y : -y;
  const rest = m.base - y - m.h / 2;
  let want = held ?? (mouse !== null && Math.abs(shift) < H * .5 ? mouse : rest);
  if (!begun) { begun = ms; line = calm.matches ? rest : H * 1.15; if (!calm.matches) { push(W * .2, -900, 9); push(W * .75, 700, 12); } }
  want = Math.max(Math.min(want, m.floor + shift), m.roof + shift);   // never over the text
  if (ms - begun < 1800 && held === null) want = rest;
  if (Math.abs(line - want) > H * 2) line = want;
  line += (want - line) * (1 - Math.exp(-dt * (ms - begun < 1800 ? 3.2 : 8)));
  if (moved && mouse === null) line = want;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // start from the lowest colour that already covers the top of the screen
  const level = i => i === 1 ? Math.min(areas[1].top - y, line - Math.max(0, y) * (mouse !== null ? 1 : 0)) : i === areas.length - 1 ? (end ? Math.max(line - lift, lastTop - y + H * .2) : 1e6) : areas[i].top - y;
  // the tide covers the lower part of the portrait and carries it up
  const wet = areas.length - 1, tide = level(wet), up = clamp(H - tide - me.offsetHeight * .22, 0, headroom);
  const px = devicePixelRatio || 1; me.style.transform = up ? `translateY(${-Math.round(up * px) / px}px)` : '';
  const b = me.getBoundingClientRect(), cut = end && b.bottom < H ? b.bottom - 3 : 1e6;   // where the photo is cut straight: no trough goes below it
  const skim = s => cut - s < 120 ? cut - 10 * Math.log1p(Math.exp((cut - s) / 10)) : s;

  let first = 0, seen = Math.abs((hang?.top ?? 1e9) - y) < H * 1.2 || lines.some(l => l.y - y > -l.fs && l.y - y < H + l.fs);   // seen = something on the screen moves by itself
  for (let i = 1; i < areas.length; i++) if (level(i) < -H * .2) first = i; else if (level(i) < H * 1.2) seen = true;
  const base = areas[first].fill, sky = first === 0 || first === areas.length - 2;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, base[0]); g.addColorStop(1, sky ? base[1] : base[0]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, cv.clientHeight);
  for (let i = first + 1; i < areas.length; i++) {
    pour(level(i), areas[i].fill, i * 1.7, i === wet ? skim : undefined);
  }

  let clip = 'none';
  if (end) {
    if (tide < b.bottom + H * .2) {
      const pts = ['0 0', '100% 0'];
      for (let i = 28; i >= 0; i--) { const x = b.width * i / 28; pts.push(`${x.toFixed(1)}px ${clamp(skim(tide + wave(b.left + x, wet * 1.7)) - b.top + 1, 0, b.height).toFixed(1)}px`); }
      clip = `polygon(${pts.join()})`;
    }
  }
  if (me.style.clipPath !== clip) me.style.clipPath = clip;
  swing(dt, y, moved);
  letters(y);

  // the underscore rides the surface
  const surf = level(end ? areas.length - 1 : 1), seed = (end ? areas.length - 1 : 1) * 1.7, c = m.x + m.w / 2, sunk = end ? lift : 0;
  const top = x => end ? skim(surf + wave(x, seed)) : surf + wave(x, seed), by = top(c) + sunk, tilt = clamp(Math.atan2(top(m.x + m.w) - top(m.x), m.w), -.5, .5);
  const shown = by > -60 && by < H + 60 && (end || y < H);
  bar.classList.toggle('split', end);
  bar.style.visibility = shown ? 'visible' : 'hidden';
  bar.style.width = m.w + 'px'; bar.style.height = m.h + 'px';
  bar.style.transform = `translate(${m.x}px,${by - m.h / 2}px) rotate(${tilt}rad)`;
  bar.setAttribute('aria-valuenow', Math.round(clamp(1 - by / H, 0, 1) * 100));

  // the work drifts a little slower than its poster
  if (!calm.matches) for (const w of works) { const d = (w.mid - y - H / 2) / H; if (Math.abs(d) < 1.2) w.e.style.transform = `translateY(${d * 9}svh)`; }
  if (calm.matches ? Math.abs(want - line) > .3 : seen || shown || ms - begun < 2500) kick();   // on a plain black screen the drawing rests until the next scroll
}
function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }

translate();
const spot = id => theme(id) ? $('#photography') : /^(shows|concerts|reportage)$/.test(id) ? $('#shows') : null;   // #nature opens the gallery on that theme; #concerts and #reportage are older addresses of the list
const go = () => { const id = location.hash.slice(1); (spot(id) || document.getElementById(id))?.scrollIntoView({ behavior: 'instant' }); };
spot(location.hash.slice(1)); arrive(go); addEventListener('hashchange', () => { if (spot(location.hash.slice(1))) go(); });
new ResizeObserver(measure).observe($('main'));
addEventListener('resize', measure); document.addEventListener('visibilitychange', kick);
}
