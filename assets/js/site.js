// Interações globais do site. Sem dependências.
const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Tema ----------
const themeBtn = document.querySelector('.theme-toggle');
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
function currentTheme() {
  return root.getAttribute('data-theme') || (systemDark.matches ? 'dark' : 'light');
}
function setTheme(t) {
  root.setAttribute('data-theme', t);
  try { localStorage.setItem('theme', t); } catch (e) { /* modo privado */ }
  window.dispatchEvent(new CustomEvent('themechange', { detail: t }));
}
if (themeBtn) {
  const label = () => themeBtn.setAttribute('aria-label', currentTheme() === 'dark' ? 'Usar tema claro' : 'Usar tema escuro');
  label();
  themeBtn.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    if (document.startViewTransition && !reduceMotion) {
      document.startViewTransition(() => setTheme(next));
    } else {
      setTheme(next);
    }
    label();
  });
  systemDark.addEventListener('change', () => { if (!localStorage.getItem('theme')) window.dispatchEvent(new CustomEvent('themechange')); label(); });
}

// ---------- Cabeçalho e menu ----------
const header = document.querySelector('.site-header');
const menuBtn = document.querySelector('.menu-btn');
if (menuBtn && header) {
  menuBtn.addEventListener('click', () => {
    const open = header.classList.toggle('menu-open');
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });
}

// ---------- Rolagem: borda do cabeçalho e progresso de leitura ----------
const progress = document.querySelector('.progress');
const article = document.querySelector('.is-article .article-layout');
let ticking = false;
function onScroll() {
  ticking = false;
  const y = window.scrollY;
  if (header) header.classList.toggle('is-scrolled', y > 8);
  if (progress && article) {
    const r = article.getBoundingClientRect();
    const total = r.height - window.innerHeight * 0.6;
    const p = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
    progress.style.transform = `scaleX(${p})`;
  }
}
window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

// ---------- Revelação suave ----------
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !reduceMotion) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add('is-in'));
}

// ---------- Sumário: seção ativa ----------
const tocLinks = Array.from(document.querySelectorAll('.toc a'));
if (tocLinks.length && 'IntersectionObserver' in window) {
  const map = new Map();
  tocLinks.forEach((a) => {
    const id = decodeURIComponent(a.getAttribute('href').slice(1));
    const h = document.getElementById(id);
    if (h) map.set(h, a);
  });
  const visible = new Set();
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
    let active = null;
    map.forEach((a, h) => { if (h.getBoundingClientRect().top < window.innerHeight * 0.35) active = a; });
    tocLinks.forEach((a) => a.classList.toggle('is-active', a === active));
  }, { rootMargin: '0px 0px -60% 0px' });
  map.forEach((_, h) => spy.observe(h));
}

// ---------- Filtro do blog ----------
const filter = document.querySelector('[data-filter]');
if (filter) {
  const chips = filter.querySelectorAll('.chip');
  chips.forEach((chip) => chip.addEventListener('click', () => {
    const cat = chip.dataset.cat;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    const apply = () => {
      document.querySelectorAll('.post-item[data-cat]').forEach((li) => { li.hidden = cat !== '*' && li.dataset.cat !== cat; });
      document.querySelectorAll('[data-year]').forEach((g) => { g.hidden = !g.querySelector('.post-item:not([hidden])'); });
    };
    if (document.startViewTransition && !reduceMotion) document.startViewTransition(apply); else apply();
  }));
}

// ---------- Busca (Pagefind, carregado sob demanda) ----------
const dialog = document.getElementById('busca');
let pagefindReady = false;
function loadCSS(href) {
  return new Promise((res) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.onload = res; l.onerror = res; document.head.appendChild(l); });
}
function loadJS(src) {
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
}
async function openSearch() {
  if (!dialog) return;
  if (!dialog.open) dialog.showModal();
  if (!pagefindReady) {
    pagefindReady = true;
    try {
      await Promise.all([loadCSS('/pagefind/pagefind-ui.css'), loadJS('/pagefind/pagefind-ui.js')]);
      // eslint-disable-next-line no-undef
      new PagefindUI({
        element: '#pagefind-search', showSubResults: true, showImages: false, resetStyles: false,
        translations: { placeholder: 'Buscar textos, disciplinas e conceitos…', zero_results: 'Nenhum resultado para [SEARCH_TERM]', clear_search: 'Limpar' },
      });
    } catch (e) {
      document.getElementById('pagefind-search').innerHTML = '<p style="font-family:var(--sans)">A busca fica disponível na versão publicada do site.</p>';
    }
  }
  setTimeout(() => { const input = dialog.querySelector('input'); if (input) input.focus(); }, 60);
}
document.querySelectorAll('[data-search-open]').forEach((b) => b.addEventListener('click', openSearch));
document.querySelectorAll('[data-search-close]').forEach((b) => b.addEventListener('click', () => dialog.close()));
if (dialog) dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
  else if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
});
