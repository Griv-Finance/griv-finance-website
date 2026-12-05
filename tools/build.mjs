// Builds every page in src/pages/ into src/partials/layout.html, using src/site.config.json.
//   Each page starts with <!--page {"out": "about/index.html", "path": "/about/", "title": "...", ...} -->
//   {{a.b}}          -> escaped config value
//   {{@name}}        -> generated block (see blocks below)
//   <!--if:name-->…<!--/if:name-->  -> kept only when cond(name) is true
// Run: node tools/build.mjs
import { readFileSync, writeFileSync, rmSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(root, 'src/site.config.json'), 'utf8'));
const layout = readFileSync(join(root, 'src/partials/layout.html'), 'utf8');

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const get = (path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), cfg);
const site = (cfg.siteUrl || '').replace(/\/+$/, '');
const mark = (cls = '') => `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#mark"/></svg>`;

const icons = {
  x: '<path d="M4 4l16 16M20 4L4 20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  instagram: '<rect x="4" y="4" width="16" height="16" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3.6" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="16.8" cy="7.2" r="1.1" fill="currentColor"/>',
  linkedin: '<path d="M6.5 9.5V18M6.5 6.2v.1M10.5 18v-4.8c0-2 1.2-3.4 3-3.4s2.8 1.2 2.8 3.4V18M10.5 9.5V18" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>',
  facebook: '<path d="M13.5 20v-7h2.4l.4-2.8h-2.8V8.5c0-.8.3-1.4 1.4-1.4h1.5V4.6c-.3 0-1.1-.1-2.2-.1-2.2 0-3.6 1.3-3.6 3.8v1.9H8.2V13h2.4v7z" fill="currentColor"/>',
};
const socialNames = { x: 'X', instagram: 'Instagram', linkedin: 'LinkedIn', facebook: 'Facebook' };

const tickerItems = (cfg.ticker?.items || []).filter(Boolean);
const stats = (cfg.stats?.items || []).filter((s) => s.value && s.label);
const quotes = (cfg.testimonials?.items || []).filter((t) => t.quote && t.name);
const socials = Object.keys(icons).filter((k) => cfg.social?.[k]);
const hasApps = Boolean(cfg.apps?.ios || cfg.apps?.android);

const tickerRun = () => tickerItems.map((t) => `<span class="tk-item">${esc(t)}</span>`).join('');
const tints = ['t-cream', 't-peri', 't-yellow', 't-tile'];

const blocks = {
  ticker: () => `<div class="tk-track">${tickerRun()}</div><div class="tk-track" aria-hidden="true">${tickerRun()}</div>`,
  stats: () => stats.map((s) => `<div class="stat"><p class="stat-v">${esc(s.value)}</p><p class="stat-l">${esc(s.label)}</p></div>`).join('\n      '),
  testimonials: () => {
    const card = (t, i) => `<figure class="tcard ${tints[i % tints.length]}"><blockquote>${esc(t.quote)}</blockquote><figcaption>${t.photo ? `<img src="${esc(t.photo)}" alt="" width="43" height="43" loading="lazy">` : ''}<span>${esc(t.name)}</span></figcaption></figure>`;
    const run = quotes.map(card).join('');
    return `<div class="t-track">${run}</div><div class="t-track" aria-hidden="true">${run}</div>`;
  },
  appCta: () => hasApps
    ? [
        cfg.apps.android && `<a class="store" href="${esc(cfg.apps.android)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3.5v17l9.2-8.5z" fill="#34A853"/><path d="M4 3.5l12.4 6.9-3.2 2.1z" fill="#FBBC04"/><path d="M4 20.5l9.2-8.5 3.2 2.1z" fill="#EA4335"/><path d="M16.4 10.4l3.6 2-3.6 2-3.2-2.4z" fill="#4285F4"/></svg><span><small>GET IT ON</small>Google Play</span></a>`,
        cfg.apps.ios && `<a class="store" href="${esc(cfg.apps.ios)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M16.4 12.6c0-2.4 2-3.5 2-3.6-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.2-2.8.8-3.5.8s-1.8-.8-3-.8c-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.3.9-1.3 1.3-2.6 1.3-2.6s-2.5-1-2.5-3.6zM14.1 5.6c.6-.8 1.1-1.8 1-2.9-.9 0-2 .6-2.7 1.4-.6.7-1.1 1.7-1 2.8 1 .1 2-.5 2.7-1.3z"/></svg><span><small>Download on the</small>App Store</span></a>`,
      ].filter(Boolean).join('')
    : `<a class="btn" href="${esc(cfg.signup)}">Get started <svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><use href="#i-out"/></svg></a>`,
  social: () => socials.map((k) => `<a class="soc" href="${esc(cfg.social[k])}" aria-label="${socialNames[k]}"><svg viewBox="0 0 24 24" aria-hidden="true">${icons[k]}</svg></a>`).join(''),
  seo: (pg) => site
    ? `<link rel="canonical" href="${site}${pg.path}" />\n  <meta property="og:url" content="${site}${pg.path}" />\n  <meta property="og:image" content="${site}/assets/og.png" />\n  <meta name="twitter:image" content="${site}/assets/og.png" />`
    : '',
  contactHref: () => (cfg.contactEmail ? `mailto:${esc(cfg.contactEmail)}` : '/#faq'),
  mark: () => mark(),
};

const conds = {
  ticker: tickerItems.length > 0,
  stats: stats.length > 0,
  testimonials: quotes.length > 0,
  social: socials.length > 0,
};

const fill = (str, pg) => {
  let out = str.replace(/<!--if:(\w+)-->([\s\S]*?)<!--\/if:\1-->/g, (_, k, body) => {
    if (!(k in conds)) throw new Error(`Unknown condition: ${k}`);
    return conds[k] ? body : '';
  });
  out = out.replace(/\{\{@(\w+)\}\}/g, (_, k) => {
    if (k in pg) return k === 'content' ? pg.content : esc(fill(String(pg[k]), {}));
    if (!blocks[k]) throw new Error(`Unknown block: ${k}`);
    return blocks[k](pg);
  });
  return out.replace(/\{\{([\w.]+)\}\}/g, (_, k) => {
    const v = get(k);
    if (v === undefined) throw new Error(`Missing config value: ${k}`);
    return esc(v);
  });
};

const pages = readdirSync(join(root, 'src/pages')).filter((f) => f.endsWith('.html')).map((f) => {
  const raw = readFileSync(join(root, 'src/pages', f), 'utf8');
  const m = raw.match(/^<!--page (\{[\s\S]*?\}) -->\n/);
  if (!m) throw new Error(`${f}: missing <!--page {...} --> header`);
  const meta = JSON.parse(m[1]);
  return { ...meta, ogTitle: meta.ogTitle || meta.title, bodyClass: meta.bodyClass || '', content: raw.slice(m[0].length) };
});

const built = [];
for (const pg of pages) {
  pg.content = fill(pg.content, pg);
  const out = fill(layout, pg).replace(/\n{3,}/g, '\n\n');
  const dest = join(root, pg.out);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, out);
  built.push([pg, out]);
}

// Sitemap + robots only make sense once the domain is known.
if (site) {
  writeFileSync(join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${site}${p.path}</loc></url>`).join('\n')}\n</urlset>\n`);
  writeFileSync(join(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
} else {
  if (existsSync(join(root, 'sitemap.xml'))) rmSync(join(root, 'sitemap.xml'));
  writeFileSync(join(root, 'robots.txt'), 'User-agent: *\nAllow: /\n');
}

// Basic link check: every local src/href must exist.
const missing = built.flatMap(([, out]) => [...out.matchAll(/(?:src|href)="(\/[^"#?]*)"/g)].map((m) => m[1]))
  .filter((p) => p !== '/' && !existsSync(join(root, p)));
if (missing.length) { console.error('Missing local files:\n  ' + [...new Set(missing)].join('\n  ')); process.exit(1); }
console.log(`Built ${built.map(([p, o]) => `${p.out} (${(o.length / 1024).toFixed(1)} KB)`).join(', ')}${site ? ' + sitemap.xml' : ''}`);
