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

const proposal = document.querySelector('#proposal form');
if (proposal) {
  const status = proposal.querySelector('[role=status]');
  const draft = proposal.querySelector('.draft');
  const preview = draft.querySelector('textarea');
  const submit = proposal.querySelector('[type=submit]');
  const {recipient} = proposal.dataset;
  const fields = proposal.querySelectorAll('fieldset [name]');
  let automatic = false;
  proposal.hidden = false;
  fetch(proposal.action, {cache:'no-store'})
    .then(response => response.ok ? response.json() : null)
    .then(config => {
      if (config?.enabled !== true || !draft.hidden) return;
      automatic = true;
      proposal.querySelector('[data-delivery]').textContent = '送出後，官網會將提報內容寄到合作信箱。';
      submit.textContent = '送出商品提報 →';
    }).catch(() => { /* Keep the manual option when offline. */ });
  proposal.addEventListener('input', event => {
    event.target.setCustomValidity('');
    draft.hidden = true;
    status.textContent = '';
  });
  draft.querySelector('button').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(preview.value);
      status.textContent = '已複製，請貼到郵件中並寄出。';
    } catch {
      preview.select();
      status.textContent = '請手動複製已選取的提報內容。';
    }
  });
  proposal.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled || proposal.elements.botcheck.checked) return;
    for (const field of fields) {
      if (field.required && !field.value.trim()) {
        field.setCustomValidity('請填寫此欄位。');
        field.reportValidity();
        return;
      }
    }
    const body = Array.from(fields, field => {
      const label = field.labels[0].firstChild.textContent.replace('（選填）','');
      return label + '：' + (field.value.trim() || '未填寫');
    }).join('\r\n');
    const values = new FormData(proposal);
    const subject = '【公益商店商品提報】' + values.get('brand') + '｜' + values.get('product');
    if (automatic) {
      const controls = proposal.querySelectorAll('fieldset, .permission input, [type=submit]');
      controls.forEach(el => el.disabled = true);
      draft.hidden = true;
      status.textContent = '正在送出，請稍候…';
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);
      try {
        const response = await fetch(proposal.action, {
          method:'POST', headers:{'Content-Type':'application/json',Accept:'application/json'},
          signal:controller.signal,
          body:JSON.stringify(Object.fromEntries(values))
        });
        if (!response.ok || (await response.json()).success !== true) throw new Error('Submission not confirmed');
        status.textContent = response.status === 202 ? '已收到提報，郵件排程寄送中。' : '提報已送出，謝謝你的分享！';
        proposal.reset();
        status.focus();
        return;
      } catch {
        status.textContent = '無法確認送出結果。資料已保留，可改用下方信箱寄送。';
      } finally {
        clearTimeout(timer);
        controls.forEach(el => el.disabled = false);
      }
    } else {
      status.textContent = '提報內容已整理好，尚未寄出。請選擇寄信方式。';
    }
    const query = 'subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    draft.querySelector('[data-mail]').href = 'mailto:' + recipient + '?' + query;
    draft.querySelector('[data-gmail]').href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(recipient) + '&' + query.replace('subject=', 'su=');
    preview.value = body;
    draft.hidden = false;
    status.focus();
  });
}
