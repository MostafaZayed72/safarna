import { ARTICLES } from '../../data/articles'

export default defineEventHandler((event) => {
  const query = getQuery(event)
  const includeScheduled = query.includeScheduled === 'true'
  const category = typeof query.category === 'string' ? query.category : 'all'
  const now = Date.now()

  const enriched = ARTICLES.map((article) => {
    const publishTimestamp = new Date(article.publishedAt).getTime()
    const isPublished = publishTimestamp <= now
    return {
      ...article,
      isPublished,
      status: isPublished ? ('published' as const) : ('scheduled' as const)
    }
  })

  const filtered = enriched
    .filter((a) => (includeScheduled ? true : a.isPublished))
    .filter((a) => (category === 'all' ? true : a.category === category))
    .sort((a, b) => {
      if (includeScheduled) {
        return new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime()
      }
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    })

  return {
    articles: filtered,
    totalPublished: enriched.filter((a) => a.isPublished).length,
    totalScheduled: enriched.filter((a) => !a.isPublished).length,
    serverTime: new Date(now).toISOString()
  }
})
