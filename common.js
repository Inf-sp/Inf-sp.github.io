// What the gallery (gallery.js) and the rest of the page (app.js) share: language, menu, the place on the page.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
const say = t => Array.isArray(t) ? t[L] ?? t[0] : t;   // text in the chosen language

/* ---------- language and content ---------- */
const LANGS = ['en', 'nl', 'ru'];
let L = 0;
try { L = +(localStorage.getItem('lang') ?? LANGS.indexOf(navigator.language.slice(0, 2))); } catch {}
if (!LANGS[L]) L = 0;
const tag = (url, cls, inner, style) => url ? `<a class="${cls}" href="${esc(url)}"${/^https?:/.test(url) ? ' target="_blank" rel="noopener"' : ''} draggable="false" style="${style}">${inner}</a>` : `<span class="${cls}" style="${style}">${inner}</span>`;

const onWords = [], onMeasure = [];   // gallery.js and app.js add their own
const measure = () => onMeasure.forEach(run => run()), words = () => { onWords.forEach(run => run()); measure(); };
let theme = () => false;   // shows a theme of the gallery, comes from gallery.js
function translate() {
  document.documentElement.lang = LANGS[L];
  $$('[data-t]').forEach(e => { if (e.dataset.t in T || !e.textContent) e.textContent = T[e.dataset.t][L]; });
  $$('[data-alt]').forEach(e => { if (e.dataset.alt in T) e.alt = T[e.dataset.alt][L]; });
  $$('[data-l]').forEach(b => { const on = +b.dataset.l === L; b.setAttribute('aria-pressed', on); if (on) { $('#lang').textContent = b.textContent; $('#lang').ariaLabel = `${b.textContent}, language: ${b.ariaLabel}`; } });
  words();
}
const langs = $('#langs');
langs.addEventListener('beforetoggle', () => { const b = $('#lang').getBoundingClientRect(); langs.style.cssText = `left:${b.left}px;top:${b.bottom}px;width:${b.width}px;font-size:${getComputedStyle($('#lang')).fontSize}`; });
addEventListener('resize', () => { if (langs.matches(':popover-open')) langs.hidePopover(); });
langs.onclick = e => {
  const b = e.target.closest('[data-l]'); if (!b) return;
  langs.hidePopover();
  L = +b.dataset.l; try { localStorage.setItem('lang', L); } catch {}
  translate();
};
$('#sheet').onclick = e => { if (e.target.closest('a')) $('#sheet').hidePopover(); };

// the page is built after loading, so the browser cannot find the old place or the address after # by itself
const placeKey = 'y:' + location.pathname;
addEventListener('pagehide', () => { try { sessionStorage.setItem(placeKey, scrollY); } catch {} });
function arrive(go) {
  const how = performance.getEntriesByType('navigation')[0]?.type; let y = 0;
  if (how === 'back_forward' || how === 'reload') try { y = +sessionStorage.getItem(placeKey); } catch {}   // a browser without cookies refuses
  const land = () => y ? scrollTo({ top: y, behavior: 'instant' }) : location.hash ? go() : 0;
  land();
  const settle = new ResizeObserver(land); settle.observe($('main'));   // fonts and pictures still change the height, so stay on the spot until the visitor moves
  const done = () => { settle.disconnect(); document.documentElement.classList.add('ready'); };   // from here on scrolling is smooth; before, the browser would glide to an old spot
  for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(type, done, { once: true, passive: true });
  setTimeout(done, 2500);
  document.fonts?.ready.then(() => measure());
}
