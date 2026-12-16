// Ambiente Oasis site builder.
// Copies the static site into out/ and builds the blog (English + Spanish).
// Posts in content/posts.json go live on their date (Europe/Madrid). Set SHOW_FUTURE=1 to preview all.
const fs = require('fs'), path = require('path');
const ROOT = __dirname, OUT = path.join(ROOT, 'out'), SITE = 'https://www.ambienteoasismx.com';
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(new Date());
const showAll = process.env.SHOW_FUTURE === '1';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const SKIP = new Set(['out', 'content', 'node_modules', '.git', '.github', 'build.js', 'README.md', 'vercel.json', 'package.json']);
for (const f of fs.readdirSync(ROOT)) {
  if (SKIP.has(f) || f.startsWith('.') || f.startsWith('_')) continue;
  fs.cpSync(path.join(ROOT, f), path.join(OUT, f), { recursive: true });
}

const posts = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/posts.json'), 'utf8'))
  .filter(p => showAll || p.date <= today)
  .sort((a, b) => b.date.localeCompare(a.date));
const slugs = new Set();
for (const p of posts) for (const s of [p.en.slug, p.es.slug]) { if (slugs.has(s)) throw new Error('Duplicate slug ' + s); slugs.add(s); }

const T = {
  en: { blog: 'Blog', home: 'Home', villas: 'The Villas', book: 'Book direct', all: 'All posts', read: 'Read the guide',
        blogTitle: 'Bucerías & Puerto Vallarta Travel Blog · Ambiente Oasis',
        blogDesc: 'Where to eat, what to do and day trips around Bucerías and Puerto Vallarta, from the host of Ambiente Oasis, a private villa with a pool in Bucerías.',
        h1: 'Bucerías &amp; Puerto Vallarta <em>guides</em>', lede: 'Where to eat, what to do and the day trips I recommend to every guest, from our home base in Bucerías.',
        cta: 'Stay with us in Bucerías', ctaP: 'Ambiente Oasis is a private five-bedroom villa with a pool on the golf course, minutes from Puerto Vallarta. Book direct and save 10%.',
        other: 'Leer en español', base: '/blog', lang: 'en', loc: 'en_US' },
  es: { blog: 'Blog', home: 'Inicio', villas: 'Las villas', book: 'Reserva directa', all: 'Todas las guías', read: 'Leer la guía',
        blogTitle: 'Blog de viajes de Bucerías y Puerto Vallarta · Ambiente Oasis',
        blogDesc: 'Dónde comer, qué hacer y excursiones por Bucerías y Puerto Vallarta, de la anfitriona de Ambiente Oasis, una villa privada con alberca en Bucerías.',
        h1: 'Guías de Bucerías y <em>Puerto Vallarta</em>', lede: 'Dónde comer, qué hacer y las excursiones que recomiendo a cada huésped, desde nuestra casa en Bucerías.',
        cta: 'Hospédate con nosotros en Bucerías', ctaP: 'Ambiente Oasis es una villa privada de cinco recámaras con alberca en el campo de golf, a minutos de Puerto Vallarta. Reserva directo y ahorra 10%.',
        other: 'Read in English', base: '/es/blog', lang: 'es', loc: 'es_MX' },
};

const CSS = `:root{--sand:#f4eee4;--sand-2:#ebe2d3;--ink:#2a2620;--muted:#6f665a;--palm:#2f4a3a;--palm-2:#3d5e4a;--terracotta:#b8673f;--line:rgba(42,38,32,.14);--serif:'Cormorant Garamond',Georgia,serif;--sans:'Jost',system-ui,sans-serif}
*{box-sizing:border-box;margin:0;padding:0}body{background:var(--sand);color:var(--ink);font:300 18px/1.7 var(--sans);-webkit-font-smoothing:antialiased}img{display:block;max-width:100%}a{color:inherit}
.wrap{max-width:1180px;margin:0 auto;padding:0 28px}.narrow{max-width:760px;margin:0 auto;padding:0 28px}
.eyebrow{font:500 12px/1 var(--sans);letter-spacing:.22em;text-transform:uppercase;color:var(--terracotta)}
h1,h2,h3{font-family:var(--serif);font-weight:500;line-height:1.1;letter-spacing:-.01em}
.bar{position:sticky;top:0;z-index:20;background:rgba(244,238,228,.94);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
.bar .wrap{display:flex;align-items:center;justify-content:space-between;height:72px;gap:20px}
.logo{font:600 25px/1 var(--serif);text-decoration:none}.logo span{font-style:italic;font-weight:500}
.bar nav{display:flex;gap:24px;align-items:center;flex-wrap:wrap}.bar nav a{font:400 13px/1 var(--sans);letter-spacing:.14em;text-transform:uppercase;text-decoration:none}
.bar nav a.on{color:var(--terracotta)}.btn{display:inline-flex;padding:13px 22px;border-radius:999px;background:var(--palm);color:#fff!important;text-decoration:none;font:500 12px/1 var(--sans);letter-spacing:.1em;text-transform:uppercase}.btn:hover{background:var(--palm-2)}
@media(max-width:720px){.bar .wrap{height:auto;padding-top:14px;padding-bottom:14px;flex-direction:column;align-items:flex-start;gap:12px}.bar nav{gap:16px}.bar nav .btn{display:none}}
.head{padding:80px 0 40px}.head h1{font-size:clamp(44px,6vw,76px);margin:14px 0 16px}.head h1 em{font-style:italic}.head p{color:var(--muted);max-width:620px}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:30px;padding-bottom:100px}
.card{text-decoration:none;display:flex;flex-direction:column;gap:14px}.card img{aspect-ratio:4/3;object-fit:cover;width:100%;border-radius:4px}.card h3{font-size:28px}.card p{color:var(--muted);font-size:16px}
.post-head{padding:70px 0 30px}.post-head h1{font-size:clamp(40px,5.4vw,66px);margin:14px 0 14px}.post-head .meta{color:var(--muted);font-size:15px}
.cover{max-width:1180px;margin:0 auto 50px;padding:0 28px}.cover img{width:100%;max-height:640px;object-fit:cover;object-position:center 60%;border-radius:4px}.cover figcaption,figure figcaption{font-size:13px;color:var(--muted);margin-top:8px}
article{padding-bottom:40px}article h2{font-size:40px;margin:56px 0 16px}article h3{font-size:28px;margin:34px 0 10px}article p{margin:0 0 18px}article ul,article ol{margin:0 0 20px 22px}article li{margin:6px 0}
article a{color:var(--palm);text-underline-offset:3px}article figure{margin:30px 0}article figure img{border-radius:4px;width:100%}article figure.tall img{max-width:460px;margin:0 auto}
article table{width:100%;border-collapse:collapse;margin:10px 0 26px;font-size:16px}article th,article td{text-align:left;padding:10px 12px;border-bottom:1px solid var(--line);vertical-align:top}article th{font-weight:500;background:var(--sand-2)}
.tbl{overflow-x:auto}.lang{margin:10px 0 0;font-size:15px}
.stay{background:var(--palm);color:#f4eee4;padding:70px 0;margin-top:40px}.stay h2{font-size:44px;margin-bottom:12px}.stay p{opacity:.85;max-width:620px;margin-bottom:24px}.stay .btn{background:#f4eee4;color:var(--ink)!important}
footer{padding:40px 0;border-top:1px solid var(--line);font-size:14px;color:var(--muted)}footer .wrap{display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap}`;

const page = ({ L, title, desc, canon, alt, body, img, schema }) => {
  const t = T[L];
  return `<!DOCTYPE html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${canon}">
${alt ? `<link rel="alternate" hreflang="${t.lang}" href="${SITE}${canon}"><link rel="alternate" hreflang="${L === 'en' ? 'es' : 'en'}" href="${SITE}${alt}"><link rel="alternate" hreflang="x-default" href="${SITE}${L === 'en' ? canon : alt}">` : ''}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="article"><meta property="og:locale" content="${t.loc}">
${img ? `<meta property="og:image" content="${SITE}/images/${img}">` : ''}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Jost:wght@300;400;500&display=swap" rel="stylesheet">
<style>${CSS}</style>
${schema ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>` : ''}
<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};</script>
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body>
<header class="bar"><div class="wrap"><a href="/" class="logo">Ambiente <span>Oasis</span></a>
<nav><a href="/#villas">${t.villas}</a><a href="${t.base}" class="on">${t.blog}</a><a href="${L === 'en' ? '/es/blog' : '/blog'}">${L === 'en' ? 'Español' : 'English'}</a><a href="/#book" class="btn">${t.book}</a></nav></div></header>
<main>${body}</main>
<section class="stay"><div class="narrow"><h2>${t.cta}</h2><p>${t.ctaP}</p><a href="/#book" class="btn">${t.book}</a></div></section>
<footer><div class="wrap"><span>© ${new Date().getFullYear()} Ambiente Oasis · Bucerías, Nayarit, Mexico</span><span><a href="/">${t.home}</a> · <a href="${t.base}">${t.blog}</a></span></div></footer>
</body></html>`;
};

// FAQ structured data from "FAQ" / "Preguntas" sections: H3 question + following paragraph.
const faqSchema = html => {
  const m = html.split(/<h2[^>]*>/i).find(s => /^(?:[^<]*)(FAQ|Preguntas)/i.test(s));
  if (!m) return null;
  const qa = [...m.matchAll(/<h3>(.*?)<\/h3>\s*<p>(.*?)<\/p>/gs)].map(x => ({ '@type': 'Question', name: x[1].replace(/<[^>]+>/g, ''), acceptedAnswer: { '@type': 'Answer', text: x[2].replace(/<[^>]+>/g, '') } }));
  return qa.length ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qa } : null;
};

const write = (rel, html) => { const f = path.join(OUT, rel + '.html'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); };
const fmtDate = (d, L) => new Date(d + 'T12:00:00Z').toLocaleDateString(L === 'en' ? 'en-US' : 'es-MX', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
const urls = [];

for (const L of ['en', 'es']) {
  const t = T[L];
  const cards = posts.map(p => { const c = p[L]; return `<a class="card" href="${t.base}/${c.slug}"><img src="/images/${p.img}" alt="${esc(c.imgAlt || c.title)}" loading="lazy"><h3>${esc(c.title)}</h3><p>${esc(c.ex)}</p></a>`; }).join('');
  write(t.base.slice(1), page({ L, title: t.blogTitle, desc: t.blogDesc, canon: t.base, alt: L === 'en' ? '/es/blog' : '/blog',
    body: `<section class="head"><div class="wrap"><div class="eyebrow">Ambiente Oasis · ${t.blog}</div><h1>${t.h1}</h1><p>${t.lede}</p></div></section><div class="wrap"><div class="cards">${cards || ''}</div></div>` }));
  urls.push(t.base);
  for (const p of posts) {
    const c = p[L], o = p[L === 'en' ? 'es' : 'en'], oBase = T[L === 'en' ? 'es' : 'en'].base;
    if (/[—]/.test(c.html + c.title + c.ex)) throw new Error('Em dash in ' + c.slug);
    const credit = p.credit ? `<figcaption>${p.credit}</figcaption>` : '';
    const body = `<section class="post-head"><div class="narrow"><div class="eyebrow">${esc(p.place || 'Bucerías · Puerto Vallarta')}</div><h1>${esc(c.title)}</h1><div class="meta">${fmtDate(p.date, L)}</div><p class="lang"><a href="${oBase}/${o.slug}" hreflang="${L === 'en' ? 'es' : 'en'}">${t.other}</a></p></div></section>
<figure class="cover"><img src="/images/${p.img}" alt="${esc(c.imgAlt || c.title)}" fetchpriority="high">${credit}</figure>
<article class="narrow">${c.html.replace(/<table>/g, '<div class="tbl"><table>').replace(/<\/table>/g, '</table></div>')}</article>`;
    const schema = [{ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: c.title, description: c.ex, datePublished: p.date, inLanguage: t.lang, image: `${SITE}/images/${p.img}`, author: { '@type': 'Organization', name: 'Ambiente Oasis' }, mainEntityOfPage: `${SITE}${t.base}/${c.slug}` }];
    const fq = faqSchema(c.html); if (fq) schema.push(fq);
    write(`${t.base.slice(1)}/${c.slug}`, page({ L, title: c.title, desc: c.ex, canon: `${t.base}/${c.slug}`, alt: `${oBase}/${o.slug}`, img: p.img, body, schema }));
    urls.push(`${t.base}/${c.slug}`);
  }
}
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>${SITE}/</loc></url>\n${urls.map(u => `<url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`built ${OUT}: ${posts.length} live posts (today ${today})`);
