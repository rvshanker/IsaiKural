/**
 * Build step: one real, search-engine-readable page per Kural.
 *
 *  dist/kural/<n>.html  → served at https://isaikural.com/kural/<n>
 *  dist/sitemap.xml, dist/robots.txt
 *
 * Each page is the normal site (same scripts) plus its own title, description,
 * share preview and the Kural text and commentaries as plain HTML inside #root.
 * When the app starts it replaces that HTML and opens the same Kural.
 */
import fs from 'fs';
import path from 'path';
import type { Plugin } from 'vite';
import allKurals from '../src/data/allKurals.json';
import { KURAL_MEDIA } from '../src/data/kuralMedia';
import { IOS_APP_ID, IOS_APP_URL } from '../src/data/site';

const WORDS: Record<string, [string, string][]> = {};
for (let g = 1; g <= 14; g++) {
  const f = path.resolve(__dirname, `../src/data/words/${g}.json`);
  if (fs.existsSync(f)) Object.assign(WORDS, JSON.parse(fs.readFileSync(f, 'utf8')));
}

const SITE = 'https://isaikural.com';

const esc = (s: string) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const cut = (s: string, n: number) => {
  const t = String(s ?? '').replace(/\s+/g, ' ').trim();
  return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t;
};

export function youtubeId(url?: string): string | null {
  if (!url) return null;
  const m = url.match(/(?:shorts\/|youtu\.be\/|[?&]v=|embed\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

type K = (typeof allKurals)[number] & { number: number | string; athikaramNumber: number | string };

function pageFor(k: K, template: string, total: number) {
  const n = Number(k.number);
  const c = (k as any).commentaries || {};
  const media = KURAL_MEDIA[n];
  const vid = youtubeId(media?.youtubeUrl);
  const kural = `${k.line1} ${k.line2}`.replace(/\.$/, '');
  const url = `${SITE}/kural/${n}`;
  // People search in English letters ("yagavarayinum naa kaakka kural", "thirukkural 481 meaning"), so the
  // title leads with "Thirukkural N" and the transliteration, then the Tamil.
  const tr = String((k as any).transliteration || '').split(/\s+/).slice(0, 4).join(' ');
  const title = `Thirukkural ${n}: ${tr} | குறள் ${n}: ${k.line1} — பொருள் | இசையில் திருக்குறள்`;
  const desc = cut(
    `Thirukkural ${n} (${k.athikaramEnglish}) meaning in Tamil and English, with song: ${(k as any).transliteration || ''}. ${c.english || ''} திருக்குறள் ${n} (${k.athikaramTamil}): ${kural}. பொருள்: ${c.muVa || ''}`,
    300,
  );
  const image = vid ? `https://i.ytimg.com/vi/${vid}/hqdefault.jpg` : `${SITE}/hero-valluvar.jpg`;
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: `திருக்குறள் ${n}`,
    headline: title,
    text: `${k.line1}\n${k.line2}`,
    inLanguage: 'ta',
    url,
    author: { '@type': 'Person', name: 'திருவள்ளுவர் (Thiruvalluvar)' },
    isPartOf: { '@type': 'Book', name: 'திருக்குறள் (Thirukkural)' },
    about: `${k.athikaramTamil} (${k.athikaramEnglish})`,
    description: desc,
    ...(vid ? { video: { '@type': 'VideoObject', name: media?.youtubeTitle || `இசையில் குறள் ${n}`, description: kural, thumbnailUrl: image, embedUrl: `https://www.youtube.com/embed/${vid}`, contentUrl: media?.youtubeUrl } } : {}),
  };

  const head = [
    `<title>${esc(title)}</title>`,
    `<link rel="canonical" href="${url}" />`,
    `<meta name="description" content="${esc(desc)}" />`,
    `<meta property="og:title" content="${esc(`குறள் ${n}: ${k.line1} ${k.line2}`)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:site_name" content="இசையில் திருக்குறள்" />`,
    `<meta property="og:description" content="${esc(cut(c.muVa || desc, 200))}" />`,
    `<meta property="og:type" content="article" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ');

  const rows: [string, string][] = [
    ['மு. வரதராசனார் உரை', c.muVa],
    ['கலைஞர் உரை', c.karunanidhi],
    ['சாலமன் பாப்பையா உரை', c.solomon],
    ['பரிமேலழகர் உரை', c.parimelazhagar],
    ['English (G.U. Pope)', c.english],
    ['Explanation', c.englishExplanation],
  ];
  const words: [string, string][] | undefined = WORDS[String(n)];
  const prev = n > 1 ? `<a href="/kural/${n - 1}">← குறள் ${n - 1}</a>` : '';
  const next = n < total ? `<a href="/kural/${n + 1}">குறள் ${n + 1} →</a>` : '';
  const chapterStart = (Number(k.athikaramNumber) - 1) * 10 + 1;
  const chapterLinks = Array.from({ length: 10 }, (_, i) => chapterStart + i)
    .map((m) => (m === n ? `<strong>${m}</strong>` : `<a href="/kural/${m}">${m}</a>`))
    .join(' · ');
  const body = `
      <main class="seo-kural" lang="ta">
        <p class="seo-crumb"><a href="/">இசையில் திருக்குறள்</a> › ${esc(k.paal)} › அதிகாரம் ${k.athikaramNumber}: ${esc(k.athikaramTamil)}</p>
        <h1>திருக்குறள் ${n} · Thirukkural ${n} (Tirukkural)</h1>
        <blockquote class="seo-couplet">${esc(k.line1)}<br />${esc(k.line2)}</blockquote>
        ${k.transliteration ? `<p class="seo-tr">${esc(k.transliteration)}</p>` : ''}
        <p>அதிகாரம் ${k.athikaramNumber}: ${esc(k.athikaramTamil)} (${esc(k.athikaramEnglish)}) · ${esc(k.iyalTamil)} · ${esc(k.paal)}</p>
        ${vid ? `<p class="seo-video">🎵 இந்தக் குறளின் பாடல்: <a href="${esc(media!.youtubeUrl!)}">${esc(media?.youtubeTitle || `இசையில் குறள் ${n}`)}</a></p>` : ''}
        ${words ? `<section><h2>சொற்பொருள்</h2><ul>${words.map(([w, m]) => `<li><strong>${esc(w)}</strong> — ${esc(m)}</li>`).join('')}</ul></section>` : ''}
        ${rows.filter(([, t]) => t).map(([h, t]) => `<section><h2>${esc(h)}</h2><p>${esc(t)}</p></section>`).join('\n        ')}
        <nav class="seo-nav">${prev} ${next}</nav>
        <p class="seo-chapter">இந்த அதிகாரத்தின் குறள்கள்: ${chapterLinks}</p>
        ${IOS_APP_URL ? `<p><a href="${IOS_APP_URL}">iPhone செயலி — App Store</a></p>` : ''}
      </main>`;

  let html = template
    .replace(/<title>[\s\S]*?<\/title>\s*/, '')
    .replace(/<link rel="canonical"[^>]*>\s*/, '')
    .replace(/<meta name="description"[^>]*>\s*/, '')
    .replace(/<meta property="og:[^>]*>\s*/g, '')
    .replace(/<meta name="twitter:card"[^>]*>\s*/, '');
  html = html.replace('<head>', `<head>\n    ${head}`);
  if (IOS_APP_ID) {
    html = html.replace(/\s*<meta name="apple-itunes-app"[^>]*>/, '');
    html = html.replace('</head>', `  <meta name="apple-itunes-app" content="app-id=${IOS_APP_ID}, app-argument=${url}" />\n  </head>`);
  }
  html = html.replace(
    '</head>',
    `  <style>.seo-kural{max-width:720px;margin:0 auto;padding:24px 18px;font-family:'Noto Sans Tamil',sans-serif;line-height:1.7;color:#24211D}.seo-kural h1{font-size:22px}.seo-couplet{font-size:20px;font-weight:600;color:#1D4234;margin:12px 0}.seo-kural h2{font-size:15px;margin:18px 0 4px;color:#1D4234}.seo-kural a{color:#1D5A43}.seo-tr,.seo-crumb{color:#6D766F;font-size:14px}</style>\n  </head>`,
  );
  html = html.replace('<div id="root"></div>', `<div id="root">${body}\n    </div>`);
  return html;
}

export function kuralPages(): Plugin {
  let outDir = 'dist';
  return {
    name: 'isaikural-kural-pages',
    apply: 'build',
    configResolved(c) {
      outDir = path.resolve(c.root, c.build.outDir);
    },
    closeBundle() {
      const indexPath = path.join(outDir, 'index.html');
      if (!fs.existsSync(indexPath)) return;
      let template = fs.readFileSync(indexPath, 'utf8');
      if (IOS_APP_ID && !template.includes('apple-itunes-app')) {
        template = template.replace('</head>', `  <meta name="apple-itunes-app" content="app-id=${IOS_APP_ID}" />\n  </head>`);
        fs.writeFileSync(indexPath, template);
      }
      const dir = path.join(outDir, 'kural');
      fs.mkdirSync(dir, { recursive: true });
      const list = allKurals as K[];
      for (const k of list) fs.writeFileSync(path.join(dir, `${Number(k.number)}.html`), pageFor(k, template, list.length));

      const today = new Date().toISOString().slice(0, 10);
      const urls = [`${SITE}/`, `${SITE}/about.html`, ...list.map((k) => `${SITE}/kural/${Number(k.number)}`)];
      fs.writeFileSync(
        path.join(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
          .map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`)
          .join('\n')}\n</urlset>\n`,
      );
      fs.writeFileSync(path.join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`);
    },
  };
}
