// Writes the public (SEO) pages as static HTML into dist/site/, plus sitemap.xml and robots.txt.
// Runs after `vite build` (client) and `vite build --ssr src/public/entry-server.tsx --outDir dist-ssr`.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const site = (process.env.SITE_URL || 'https://english-tutor.us.ci').replace(/\/$/, '')
const today = new Date().toISOString().slice(0, 10)

const { renderPages } = await import(pathToFileURL(join(root, 'dist-ssr', 'entry-server.js')).href)
const template = readFileSync(join(dist, 'public.html'), 'utf8')

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const ogImage = `${site}/og-image.png`

function head(page) {
  const url = `${site}${page.path}`
  const ld = page.jsonLd.map((d) => `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`)
  return [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="${page.path === '/' ? 'website' : 'article'}" />`,
    `<meta property="og:site_name" content="English Tutor" />`,
    `<meta property="og:locale" content="vi_VN" />`,
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${ogImage}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    ...ld,
  ].join('\n    ')
}

const out = join(dist, 'site')
rmSync(out, { recursive: true, force: true })
const pages = renderPages(site)
for (const page of pages) {
  const html = template.replace('<!--app-head-->', head(page)).replace('<!--app-html-->', page.html)
  const file = join(out, page.path, 'index.html')
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, html)
}

const urls = pages
  .map((p) => `  <url><loc>${site}${p.path}</loc><lastmod>${today}</lastmod><priority>${p.priority}</priority></url>`)
  .join('\n')
writeFileSync(
  join(out, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
)
writeFileSync(
  join(out, 'robots.txt'),
  ['User-agent: *', 'Allow: /', 'Disallow: /api/', 'Disallow: /ws/', '', `Sitemap: ${site}/sitemap.xml`, ''].join('\n'),
)
rmSync(join(dist, 'public.html'))
rmSync(join(root, 'dist-ssr'), { recursive: true, force: true })
console.log(`prerendered ${pages.length} public pages into dist/site/`)
