// Keep production canonical URLs stable even with a legacy Pages SITE_URL.
const production = 'https://a-chang.org';
const configured = process.env.CF_PAGES_BRANCH === 'main' ? production : process.env.SITE_URL || production;
const site = new URL(configured);
if (site.protocol !== 'https:' || site.username || site.password || site.pathname !== '/' || site.search || site.hash) {
  throw new Error('SITE_URL must be an HTTPS origin');
}
export const origin = site.origin;
