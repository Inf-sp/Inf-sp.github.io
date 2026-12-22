// What the main page (app.js) and the gallery (gallery.js) share: language, menu, the window that opens over the page.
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

const box = $('#case');
let words, measure, wake = () => {};   // each page fills in its own texts and goes on with its own work when the window closes
function translate() {
  document.documentElement.lang = LANGS[L];
  $$('[data-t]').forEach(e => e.textContent = T[e.dataset.t][L]);
  $$('[data-alt]').forEach(e => e.alt = T[e.dataset.alt][L]);
  $$('[data-l]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.l === L));
  words();
}
$('.langs').onclick = e => {
  const b = e.target.closest('[data-l]'); if (!b) return;
  L = +b.dataset.l; try { localStorage.setItem('lang', L); } catch {}
  translate();
};
$('#sheet').onclick = e => { if (e.target.closest('a')) $('#sheet').hidePopover(); };

function raise(look = '') {
  box.className = look;
  document.documentElement.style.overflow = 'hidden';
  box.showModal(); box.scrollTop = 0;
  $('#shut').onclick = () => box.close();
  history.pushState({ box: 1 }, '');   // the back button of the browser closes the window too
}
box.addEventListener('close', () => { document.documentElement.style.overflow = ''; if (history.state?.box) history.back(); wake(); });
addEventListener('popstate', () => { if (box.open && !history.state?.box) box.close(); });
if (history.state?.box) history.replaceState(null, '');

// the page is built after loading, so the browser cannot find the old place or the address after # by itself
const placeKey = 'y:' + location.pathname;
addEventListener('pagehide', () => { try { sessionStorage.setItem(placeKey, scrollY); } catch {} });
function arrive(go) {
  const how = performance.getEntriesByType('navigation')[0]?.type, y = how === 'back_forward' || how === 'reload' ? +sessionStorage.getItem(placeKey) : 0;
  const land = () => y ? scrollTo({ top: y, behavior: 'instant' }) : location.hash ? go() : 0;
  land();
  const settle = new ResizeObserver(land); settle.observe($('main'));   // fonts and pictures still change the height, so stay on the spot until the visitor moves
  const done = () => { settle.disconnect(); document.documentElement.classList.add('ready'); };   // from here on scrolling is smooth; before, the browser would glide to an old spot
  for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(type, done, { once: true, passive: true });
  setTimeout(done, 2500);
  document.fonts?.ready.then(() => measure());
}
