import {origin} from '../site-config.mjs';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const routes = ['/', '/about/', '/products/', '/market/', '/services/', '/impact/', '/stories/', '/press/', '/faq/', '/contact/'];
const posts = JSON.parse(fs.readFileSync('articles.json','utf8'));
const articles = new Map(posts.map(a => [`/${a.section}/${a.slug}/`, a]));
routes.push('/blog/', '/news/', ...articles.keys());
if (!process.env.SITE_URL || process.env.CF_PAGES_BRANCH === 'main') assert.equal(origin,'https://a-chang.org');
const titles = new Set();
const descriptions = new Set();
for (const route of [...routes, '/404.html']) {
  const html = fs.readFileSync(path.join('dist', route === '/404.html' ? route : route + 'index.html'), 'utf8');
  const title = html.match(/<title>(.*?)<\/title>/)[1];
  const description = html.match(/<meta name="description" content="(.*?)">/)[1];
  assert(!titles.has(title), `duplicate title: ${route}`); titles.add(title);
  assert(!descriptions.has(description), `duplicate description: ${route}`); descriptions.add(description);
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `one H1: ${route}`);
  assert(html.includes(`rel="canonical" href="${origin}${route}"`), `canonical: ${route}`);
  assert(html.includes(`property="og:url" content="${origin}${route}"`));
  assert(html.includes('href="/blog/"') && html.includes('href="/news/"'));
  if (!articles.has(route)) {
    assert(html.includes('og:image:width" content="1200"'), 'OG width');
    assert(html.includes('og:image:height" content="630"'), 'OG height');
  }
  assert(html.includes('twitter:image"'), 'Twitter image');
  assert(!html.includes('href="#"'), `placeholder link: ${route}`);
  for (const [, tag] of html.matchAll(/<(img\b[^>]+)>/g)) {
    assert.equal((tag.match(/\bloading=/g)||[]).length, 1, `one loading attribute: ${route}`);
    assert(/\balt="[^"]+"/.test(tag), `image alt: ${route}`);
    assert(/\bwidth="\d+"/.test(tag) && /\bheight="\d+"/.test(tag), `image dimensions: ${route}`);
  }
  for (const [, link] of html.matchAll(/(?:href|src)="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) {
    const file = path.join('dist', link.endsWith('/') ? link + 'index.html' : link);
    assert(fs.existsSync(file), `missing local target ${link} on ${route}`);
  }
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  assert(graph.some(x => ['WebPage','AboutPage','ContactPage','CollectionPage'].includes(x['@type'])), 'page entity');
  if (route === '/blog/' || route === '/news/') {
    const items = graph.find(x=>x['@type']==='ItemList').itemListElement;
    const expected = [...articles.keys()].filter(url=>url.startsWith(route));
    assert.deepEqual(items.map(item=>item.url).sort(), expected.map(url=>origin+url).sort());
    for (const url of expected) assert(html.includes(`href="${url}"`));
  }
  if (articles.has(route)) {
    const post = articles.get(route);
    const type = post.section === 'blog' ? 'BlogPosting' : 'NewsArticle';
    const article = graph.find(x=>x['@type']===type);
    if (post.sourceUrl) {
      assert.equal(article.isBasedOn,post.sourceUrl);
      assert.equal(article.author.name,post.author);
      assert.equal(article.author['@type'],'Person');
      assert(html.includes(post.byline));
      assert.equal((html.match(/<figure>/g)||[]).length, post.photos.length);
      for (const photo of post.photos) assert(html.includes(`src="/assets/${photo.file}"`));
      for (const text of [...post.body,...post.photos.map(photo=>photo.caption)]) {
        assert(html.includes(text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')));
      }
      assert(fs.readFileSync('dist/press/index.html','utf8').includes(`href="${route}"`),route);
      for (const page of [html,fs.readFileSync('dist/press/index.html','utf8')]) {
        assert.equal(page.split(`href="${post.sourceUrl.replaceAll('&','&amp;')}"`).length,2,post.sourceUrl);
      }
    }
    assert.equal(article.headline,post.title);
    assert.equal(article.description,post.description);
    assert.equal(article.datePublished,post.published);
    assert.equal(article.dateModified,post.updated ?? post.published);
    assert.equal(article.mainEntityOfPage['@id'],origin+route+'#webpage');
    assert.equal(graph.find(x=>x['@type']==='BreadcrumbList').itemListElement.length,3);
    assert(html.includes('property="og:type" content="article"'));
    assert(article.image.startsWith(origin+'/assets/'+post.cover+'?v='));
    for (const key of ['og:image','twitter:image']) assert(html.includes(`"${key}" content="${article.image}"`));
  }
  assert(html.includes('href="/market/"'), 'market navigation');
  if (route === '/market/') {
    assert(html.includes('href="#proposal"') && html.includes('id="proposal"'));
    assert(html.includes('data-recipient="mkhsu2002@gmail.com"'));
    assert(html.includes('name="consent" required') && html.includes('type="email" name="email"'));
    assert(html.includes(process.env.WEB3FORMS_ACCESS_KEY?.trim() ? '送出商品提報' : '確認提報內容'));
    for (const item of ['籌備中','庇護工場','農會與漁會','在地小農','嚴選品牌','通路代理','電子商務','id="selection"','尚未開放訂購']) assert(html.includes(item),item);
  }
  if (route === '/faq/') {
    const faq = graph.find(x => x['@type'] === 'FAQPage');
    assert.equal(faq.mainEntity.length, (html.match(/<details>/g)||[]).length);
    for (const q of faq.mainEntity) assert(html.includes(q.name) && html.includes(q.acceptedAnswer.text), 'visible FAQ matches schema');
  }
  if (route === '/products/') {
    assert.equal((html.match(/class="product-card"/g)||[]).length, 6);
    assert.equal(graph.find(x=>x['@type']==='ItemList').itemListElement.length, 6);
  }
  if (route === '/stories/') assert.equal((html.match(/class="story-card"/g)||[]).length, 22);
  if (route === '/') assert(/fetchpriority="high" loading="eager"/.test(html), 'eager hero');
  if (route === '/404.html') assert(html.includes('noindex,follow'), '404 noindex');
}
const sitemap = fs.readFileSync('dist/sitemap.xml','utf8');
assert.equal((sitemap.match(/<loc>/g)||[]).length, routes.length);
for (const route of routes) assert(sitemap.includes(`<loc>${origin}${route}</loc>`));
for (const [route,a] of articles) assert(sitemap.includes(`<loc>${origin}${route}</loc><lastmod>${a.updated ?? a.published}</lastmod>`));
assert(!sitemap.includes('404.html'));
assert(fs.readFileSync('dist/robots.txt','utf8').includes(`${origin}/sitemap.xml`));
console.log(`Validated ${routes.length} pages + 404: metadata, schema, FAQ, products, stories, image attributes and local links.`);
