const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#main-nav');
const mobile = window.matchMedia('(max-width: 1199px)');
function setMenu(open, restoreFocus = false) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? '關閉選單' : '開啟選單');
  nav.classList.toggle('open', open);
  if (restoreFocus) toggle.focus();
}
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') setMenu(false, true);
});
document.addEventListener('click', event => { if (!event.target.closest('.site-header')) setMenu(false); });
document.addEventListener('focusin', event => { if (!event.target.closest('.site-header')) setMenu(false); });
mobile.addEventListener('change', () => setMenu(false));
// The unenhanced navigation stays visible when JavaScript is unavailable.
document.documentElement.classList.add('js');

const filters = document.querySelector('.filters');
if (filters) {
  const category = filters.querySelector('select');
  const search = filters.querySelector('input');
  const entries = [...document.querySelectorAll('.entry')];
  function filterArticles() {
    const query = search.value.trim().toLowerCase();
    let count = 0;
    for (const entry of entries) {
      const matches = !category.value || entry.dataset.category === category.value;
      entry.hidden = !matches || !(entry.textContent + ' ' + entry.dataset.tags).toLowerCase().includes(query);
      if (!entry.hidden) count++;
    }
    filters.querySelector('[role=status]').textContent = count ? `共 ${count} 篇` : '找不到文章，請試試其他分類或關鍵字。';
  }
  category.addEventListener('change', filterArticles);
  search.addEventListener('input', filterArticles);
  filters.hidden = false;
  filterArticles();
}
