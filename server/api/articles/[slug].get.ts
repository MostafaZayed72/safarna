import { ARTICLES } from '../../data/articles'

export default defineEventHandler((event) => {
  const slug = getRouterParam(event, 'slug')
  const query = getQuery(event)
  const preview = query.preview === 'true'
  const now = Date.now()

  const article = ARTICLES.find((a) => a.slug === slug)
  if (!article) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Article not found'
    })
  }

  const isPublished = new Date(article.publishedAt).getTime() <= now
  if (!isPublished && !preview) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Article not yet published'
    })
  }

  const related = ARTICLES
    .filter((a) => a.slug !== slug && new Date(a.publishedAt).getTime() <= now)
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, 2)

  return {
    article: {
      ...article,
      isPublished,
      status: isPublished ? ('published' as const) : ('scheduled' as const)
    },
    related
  }
})
