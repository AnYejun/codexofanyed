import { illustrations } from './illus.js';

const root = document.documentElement;
const lang = root.lang || 'ko';

// theme
document.querySelector('.theme-toggle')?.addEventListener('click', () => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  root.dataset.theme = next;
  localStorage.setItem('theme', next);
  document.dispatchEvent(new CustomEvent('themechange'));
});

// language menu: remember choice, close on outside click
document.querySelectorAll('.lang-menu a').forEach((a) =>
  a.addEventListener('click', () => localStorage.setItem('lang', a.dataset.lang))
);
document.addEventListener('click', (e) => {
  document.querySelectorAll('details.lang[open]').forEach((d) => { if (!d.contains(e.target)) d.open = false; });
});

// mount every interactive illustration on the page
document.querySelectorAll('[data-illus]').forEach((el) => {
  const fn = illustrations[el.dataset.illus];
  if (!fn) return console.warn('unknown illustration', el.dataset.illus);
  try { fn(el, lang); } catch (err) { console.error(err); }
});
