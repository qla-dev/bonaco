// Posle vite builda: za svaku rutu napravi dist/<ruta>/index.html sa tačnim title/description/OG tagovima,
// tako da Google, Facebook, WhatsApp... vide pravi pregled stranice bez izvršavanja JavaScripta.
// Podaci se čitaju iz istih TS fajlova koje koristi aplikacija (bundlovano preko esbuilda).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const DIST = path.join(ROOT, 'dist');
const SITE = 'https://bonacomedia.com';
const NAME = 'Bonaco Media';

const entry = path.join(ROOT, 'scripts/.prerender-data.ts');
fs.writeFileSync(entry, `
export { PROJECTS } from '../data/projects';
export { POSTS } from '../data/posts.generated';
export { HERO_MEDIA, HERO_PORTRAIT, HERO_COMPACT, COMPACT_POSTER } from '../data/heroMedia';
`);
const out = path.join(ROOT, 'scripts/.prerender-data.mjs');
await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error' });
const { PROJECTS, POSTS, HERO_MEDIA, HERO_PORTRAIT, HERO_COMPACT, COMPACT_POSTER } = await import(pathToFileURL(out).href + `?t=${Date.now()}`);
fs.rmSync(entry); fs.rmSync(out);

const BS_DESC = 'Bonaco Media je full-service marketinška agencija iz Sarajeva: strategija i kampanje, društvene mreže, dizajn i branding, foto i video, web dizajn, OOH. Uz Bonexis AI rješenja.';
const EN_DESC = 'Bonaco Media is a full-service marketing agency from Sarajevo: strategy and campaigns, social media, design and branding, photo and video, web design, OOH. Plus Bonexis AI solutions.';

// Parovi stranica: [bs, en] (isto kao lib/i18n.ts). alt = putanja na drugom jeziku za hreflang.
const pair = (bs, en) => [{ ...bs, lang: 'bs', alt: en.path }, { ...en, lang: 'en', alt: bs.path }];
const routes = [
  ...pair(
    { path: '/sta-nudimo/', title: `Šta nudimo | ${NAME}`, description: 'Bonaco marketing, Bonexis AI i partnerska platforma Poslovni oglasi.' },
    { path: '/en/services/', title: `Services | ${NAME}`, description: 'Bonaco marketing, Bonexis AI and our partner platform Poslovni oglasi.' }),
  ...pair(
    { path: '/', title: `${NAME} – full-service marketinška agencija, Sarajevo`, description: BS_DESC },
    { path: '/en/', title: `${NAME} – full-service marketing agency, Sarajevo`, description: EN_DESC }),
  ...pair(
    { path: '/nase-usluge/', title: `Marketing | ${NAME}`, description: 'Strategija i kampanje, društvene mreže, grafički dizajn i branding, foto i video, web dizajn, OOH/DOOH oglašavanje. Full-service marketing za vaš brend.' },
    { path: '/en/marketing/', title: `Marketing | ${NAME}`, description: 'Strategy and campaigns, social media, graphic design and branding, photo and video, web design, OOH/DOOH advertising. Full-service marketing for your brand.' }),
  ...pair(
    { path: '/bonexis/', title: `Bonexis – Uskoro sa vama | ${NAME}`, description: 'Poslovna AI rješenja u saradnji s qla.dev. Bonexis — uskoro sa vama.' },
    { path: '/en/bonexis/', title: `Bonexis – Coming soon | ${NAME}`, description: 'Business AI solutions with qla.dev. Bonexis — coming soon.' }),
  ...pair(
    { path: '/poslovni-oglasi/', title: `Poslovni Oglasi – pronađite posao ili radnike u BiH | ${NAME}`, description: 'Poslovni Oglasi je platforma za oglašavanje poslova u Bosni i Hercegovini. Povežite se s pravim kandidatima brže i efikasnije.' },
    { path: '/en/poslovni-oglasi/', title: `Poslovni Oglasi – find a job or workers in BiH | ${NAME}`, description: 'Poslovni Oglasi is a job advertising platform in Bosnia and Herzegovina. Connect with the right candidates faster and more efficiently.' }),
  ...pair(
    { path: '/portfolio/', title: `Radovi | ${NAME}`, description: 'Odabrani radovi Bonaco Media: društvene mreže, web stranice, grafički dizajn, fotografija, video i eventi.' },
    { path: '/en/work/', title: `Work | ${NAME}`, description: 'Selected work by Bonaco Media: social media, websites, graphic design, photography, video and events.' }),
  ...pair(
    { path: '/o-nama/', title: `O nama | ${NAME}`, description: 'Bonaco Media je full-service marketinška agencija iz Sarajeva, osnovana 2021. Uz marketing razvijamo Bonexis AI rješenja.' },
    { path: '/en/about/', title: `About us | ${NAME}`, description: 'Bonaco Media is a full-service marketing agency from Sarajevo, founded in 2021. Alongside marketing we build Bonexis AI solutions.' }),
  ...pair(
    { path: '/kontakt/', title: `Kontakt | ${NAME}`, description: 'Kontaktirajte Bonaco Media: Hiseta br. 11, Sarajevo, +387 33 258 900, bonacomedia@gmail.com. Upit za marketing ili Bonexis.' },
    { path: '/en/contact/', title: `Contact | ${NAME}`, description: 'Contact Bonaco Media: Hiseta br. 11, Sarajevo, +387 33 258 900, bonacomedia@gmail.com. Inquiries for marketing or Bonexis.' }),
  ...pair(
    { path: '/politika-privatnosti/', title: `Politika privatnosti | ${NAME}`, description: 'Kako Bonaco Media prikuplja i koristi lične podatke posjetilaca web stranice.' },
    { path: '/en/privacy-policy/', title: `Privacy policy | ${NAME}`, description: 'How Bonaco Media collects and uses the personal data of website visitors.' }),
  ...PROJECTS.flatMap(p => pair(
    { path: `/portfolio/${p.slug}/`, title: `${p.client} – ${p.title} | ${NAME}`, description: p.summary, image: p.cover },
    { path: `/en/work/${p.slug}/`, title: `${p.client} – ${p.en?.title ?? p.title} | ${NAME}`, description: p.en?.summary ?? p.summary, image: p.cover })),
  { path: '/vijesti/', lang: 'bs', title: `Vijesti | ${NAME}`, description: 'Novosti, savjeti i trendovi iz digitalnog marketinga: društvene mreže, SEO, dizajn i nove tehnologije.' },
  ...POSTS.map(p => ({ path: `/${p.slug}/`, lang: 'bs', title: `${p.title} | ${NAME}`, description: p.description, image: p.cover, type: 'article' })),
];

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const BASE = process.argv[2] || '/';
const posterUrl = poster => esc(BASE + poster.slice(1));
// Match the video framing before React mounts, using only the poster for this viewport.
const homePoster = `<div id="root"><div class="bonaco-creative" aria-hidden="true"><div class="hv creative-reel">
  <picture><source media="${HERO_COMPACT}" srcset="${posterUrl(COMPACT_POSTER)}">
    <source media="${HERO_PORTRAIT}" srcset="${posterUrl(HERO_MEDIA.mobile.poster)}">
    <img class="reel-picture" src="${posterUrl(HERO_MEDIA.desktop.poster)}" alt="" fetchpriority="high">
  </picture>
</div></div></div>`;
const START = '<!-- meta:start', END = '<!-- meta:end -->';
if (!template.includes(START) || !template.includes(END)) throw new Error('index.html nema meta:start/meta:end blok');

for (const r of routes) {
  const url = SITE + r.path;
  const img = r.image ? (r.image.startsWith('http') ? r.image : SITE + r.image) : `${SITE}/og-default.jpg`;
  const block = [
    ...((r.path === '/' || r.path === '/en/') ? [
      `<link rel="preload" as="image" fetchpriority="high" media="${HERO_COMPACT}" href="${posterUrl(COMPACT_POSTER)}" />`,
    ] : []),
    `<title>${esc(r.title)}</title>`,
    `<meta name="description" content="${esc(r.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="${r.type ?? 'website'}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${esc(r.title)}" />`,
    `<meta property="og:description" content="${esc(r.description)}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta property="og:locale" content="${r.lang === 'en' ? 'en_US' : 'bs_BA'}" />`,
    ...(r.alt ? [
      `<link rel="alternate" hreflang="${r.lang}" href="${url}" />`,
      `<link rel="alternate" hreflang="${r.lang === 'en' ? 'bs' : 'en'}" href="${SITE + r.alt}" />`,
      `<link rel="alternate" hreflang="x-default" href="${SITE + (r.lang === 'en' ? r.alt : r.path)}" />`,
    ] : []),
  ].join('\n    ');
  let html = template.slice(0, template.indexOf(START)) + block + template.slice(template.indexOf(END) + END.length);
  if (r.lang === 'en') html = html.replace('<html lang="bs">', '<html lang="en">');
  if (r.path === '/' || r.path === '/en/') html = html.replace('<div id="root"></div>', homePoster);
  const file = path.join(DIST, r.path, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

// dist/.htaccess: radi i kad je dist servirán ispod podputanje (qla.dev/bonaco) i na rootu.
// Folder bez kose crte dobija je ovdje (sa base), prije nego mod_dir doda internu dist/ putanju.
fs.writeFileSync(path.join(DIST, '.htaccess'), `Options -Indexes
DirectoryIndex index.html

<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteCond %{REQUEST_FILENAME} -d
  RewriteRule ^(.*[^/])$ ${BASE}$1/ [R=301,L]
  RewriteCond %{REQUEST_FILENAME} -f [OR]
  RewriteCond %{REQUEST_FILENAME} -d
  RewriteRule ^ - [L]
  # Klijentske rute aplikacije
  RewriteRule ^ index.html [L]
</IfModule>

<IfModule mod_headers.c>
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
</IfModule>
`);

// sitemap.xml
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  routes.map(r => `  <url><loc>${SITE}${r.path}</loc><lastmod>${today}</lastmod></url>`).join('\n') +
  `\n</urlset>\n`);
console.log(`Prerenderovano ${routes.length} ruta + sitemap.xml`);
