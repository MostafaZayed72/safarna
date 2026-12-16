import { ARTICLES } from '../data/articles'

export default defineEventHandler((event) => {
  const host = getHeader(event, 'x-forwarded-host') || getHeader(event, 'host') || 'safarna.vercel.app'
  const proto = getHeader(event, 'x-forwarded-proto') || 'https'
  const baseUrl = `${proto}://${host}`
  const now = Date.now()

  const publishedArticles = ARTICLES.filter(
    (article) => new Date(article.publishedAt).getTime() <= now
  )

  const urls = [
    {
      loc: `${baseUrl}/`,
      lastmod: new Date().toISOString(),
      changefreq: 'daily',
      priority: '1.0'
    },
    {
      loc: `${baseUrl}/articles`,
      lastmod: new Date().toISOString(),
      changefreq: 'daily',
      priority: '0.9'
    },
    {
      loc: `${baseUrl}/gallery`,
      lastmod: new Date().toISOString(),
      changefreq: 'weekly',
      priority: '0.85'
    },
    ...publishedArticles.map((art) => ({
      loc: `${baseUrl}/articles/${art.slug}`,
      lastmod: new Date(art.publishedAt).toISOString(),
      changefreq: 'weekly',
      priority: '0.85'
    }))
  ]

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return xml
})
