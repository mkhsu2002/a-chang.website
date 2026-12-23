import fs from 'node:fs';
import assert from 'node:assert/strict';

export const sections = {
  blog: { name: '公益專欄', label: 'BLOG', intro: '從挑選公益紙品到安排居家清潔，分享工場的工作經驗與實用做法。' },
  news: { name: '最新消息', label: 'NEWS', intro: '工場公告、活動紀錄與媒體回顧。列表依文章發布日期排列，歷史事件年份另見標題與內文。' }
};
export const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const filled = value => typeof value === 'string' && value.trim().length > 0;
const validDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().startsWith(d);
const time = d => `<time datetime="${d}">${d.replaceAll('-', '.')}</time>`;
const pathFor = post => `/${post.section}/${post.slug}/`;

export function articlePages({root, dimensions, image, revision, reports}) {
  const posts = JSON.parse(fs.readFileSync('articles.json','utf8'));
  const paths = new Set();
  for (const a of posts) {
    const path = pathFor(a);
    assert(Object.hasOwn(sections, a.section) && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug) && filled(a.slug) && !paths.has(path), path);
    paths.add(path);
    assert([a.title,a.description,a.author,a.category,a.alt].every(filled) && Object.hasOwn(dimensions,a.cover), path);
    assert(validDate(a.published) && (a.updated === undefined || (validDate(a.updated) && a.updated >= a.published)), path);
    assert(Array.isArray(a.tags) && a.tags.every(filled), path);
    assert(Array.isArray(a.body) && a.body.length && a.body.every(pair => Array.isArray(pair) && pair.length === 2 && pair.every(filled)), path);
    assert(Array.isArray(a.links) && a.links.every(([label,url]) => filled(label) && /^(\/[^/\\]|https:\/\/)/.test(url)), path);
  }
  posts.sort((a,b) => b.published.localeCompare(a.published));
  const pages = {};
  for (const [key,section] of Object.entries(sections)) {
    const base = '/' + key + '/';
    const list = posts.filter(a => a.section === key);
    const categories = [...new Set(list.map(a => a.category))];
    pages[base] = {
      title: section.name + '｜阿昌清潔庇護工場', desc: section.intro,
      schema: { '@context':'https://schema.org', '@type':'ItemList', name:section.name,
        itemListElement:list.map((a,i) => ({'@type':'ListItem',position:i+1,name:a.title,url:root+pathFor(a)})) },
      body: `<section class="page-hero"><span class="kicker">${section.label}</span><h1>${section.name}</h1><p>${section.intro}</p></section>
      <section class="section journal" aria-label="文章列表">
        <div class="filters" hidden><select aria-label="文章分類"><option value="">全部分類</option>${categories.map(c => `<option>${esc(c)}</option>`).join('')}</select>
        <input type="search" aria-label="搜尋文章" placeholder="搜尋標題、摘要或標籤"><span role="status"></span></div>
        <div class="entries">${list.map(a => `<article class="entry" data-category="${esc(a.category)}" data-tags="${esc(a.tags.join(' '))}">
          <a href="${pathFor(a)}"><div class="entry-photo">${image(a.cover,esc(a.alt))}</div>
          <div class="media-copy"><span class="kicker">${esc(a.category)}　·　${time(a.published)}</span>
          <h2>${esc(a.title)}</h2><p>${esc(a.description)}</p><strong>閱讀全文 →</strong></div></a></article>`).join('')}</div>
      </section>`
    };
    for (const a of list) {
      const url = root + pathFor(a);
      const report = a.sourceUrl && reports.find(r => r.url === a.sourceUrl);
      assert(a.sourceUrl === undefined || report, `Unknown press source: ${a.sourceUrl}`);
      const cover = root + '/assets/' + a.cover + '?v=' + revision('assets/'+a.cover);
      const [width,height] = dimensions[a.cover];
      const related = list.filter(b => b !== a).slice(0,2);
      const modified = a.updated ?? a.published;
      pages[pathFor(a)] = {
        parent:base, heading:a.title, title:`${a.title}｜${section.name}｜阿昌清潔庇護工場`, desc:a.description,
        share:{cover,width,height,alt:a.alt}, lastmod:modified,
        meta:`<meta property="article:published_time" content="${a.published}"><meta property="article:modified_time" content="${modified}"><meta property="article:section" content="${esc(a.category)}">${a.tags.map(t=>`<meta property="article:tag" content="${esc(t)}">`).join('')}`,
        schema:{
          '@context':'https://schema.org','@type':key === 'blog' ? 'BlogPosting' : 'NewsArticle',
          '@id':url+'#article',url,mainEntityOfPage:{'@id':url+'#webpage'},inLanguage:'zh-TW',
          isBasedOn:a.sourceUrl,headline:a.title,description:a.description,image:cover,articleSection:a.category,keywords:a.tags,
          datePublished:a.published,dateModified:modified,author:{'@type':'Organization',name:a.author,url:root+'/'},
          publisher:{'@id':root+'/#organization'}
        },
        body:`<article class="reading">
          <header><span class="kicker">${section.label}　·　${esc(a.category)}</span><h1>${esc(a.title)}</h1>
          <p class="byline">${esc(a.author)}　發布 ${time(a.published)}${a.updated ? '　更新 '+time(modified) : ''}</p>
          ${report ? `<p class="byline">報導出處　${esc(report.source)}${report.date ? '　'+time(report.date) : ''}<br><a class="underlink" href="${esc(report.url)}" target="_blank" rel="noopener noreferrer">閱讀原文〈${esc(report.title)}〉 ↗</a></p>` : ''}
          <p class="lead">${esc(a.description)}</p></header>
          ${image(a.cover,esc(a.alt),'loading="eager" fetchpriority="high"')}
          ${report ? `<p class="byline">圖／工場官網資料照，非媒體原圖</p>` : ''}
          ${a.body.map(([h,p]) => `<h2>${esc(h)}</h2><p>${esc(p)}</p>`).join('')}
          <p class="topics">${a.tags.map(t => '#'+esc(t)).join('　')}</p>
          ${a.links.length ? `<h2>資料來源與相關連結</h2>${a.links.map(([label,href])=>`<a class="underlink" href="${esc(href)}">${esc(label)} ↗</a>`).join('')}` : ''}
          <nav aria-label="延伸閱讀"><h2>延伸閱讀</h2>${related.map(b=>`<a href="${pathFor(b)}">${esc(b.title)} →</a>`).join('')}
          <a href="${base}">← 返回${section.name}</a></nav></article>`
      };
    }
  }
  return pages;
}
