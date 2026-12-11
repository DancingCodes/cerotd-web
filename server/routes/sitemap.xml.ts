import type { ApiResponse } from '../../shared/api'

type SitemapItem = {
  slug: string
  updatedAt?: string | null
  publishedAt?: string | null
  createdAt?: string | null
}
type ListResponse = { items: SitemapItem[] }

const staticPaths = ['/', '/products', '/news', '/services', '/advantages', '/about', '/contact']
const locales = [
  { code: 'en', prefix: '' },
  { code: 'zh-CN', prefix: '/zh' },
  { code: 'ru-RU', prefix: '/ru' },
  { code: 'es-ES', prefix: '/es' }
] as const

function escapeXml(value: string) {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'
  })[character]!)
}

function sitemapDate(value?: string | null) {
  if (!value) return null
  const normalized = value.includes('T') ? value : `${value.replace(' ', 'T')}Z`
  const date = new Date(normalized)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const siteUrl = config.public.siteUrl.replace(/\/$/, '')

  async function publishedSlugs(path: string) {
    const response = await $fetch<ApiResponse<ListResponse>>(`${config.adminApiOrigin}${path}`)
    if (response.code !== 200) throw createError({ statusCode: 500, message: '无法生成网站地图。' })
    return response.data.items
  }

  const [products, news] = await Promise.all([
    publishedSlugs('/api/products'),
    publishedSlugs('/api/news')
  ])
  const paths = [
    ...staticPaths.map(path => ({ path, lastmod: null })),
    ...products.map(item => ({ path: `/products/${encodeURIComponent(item.slug)}`, lastmod: sitemapDate(item.updatedAt || item.createdAt) })),
    ...news.map(item => ({ path: `/news/${encodeURIComponent(item.slug)}`, lastmod: sitemapDate(item.updatedAt || item.publishedAt || item.createdAt) }))
  ]

  const entries = paths.flatMap((entry) => locales.map((locale) => {
    const localizedPath = `${locale.prefix}${entry.path === '/' ? '' : entry.path}` || '/'
    const alternates = locales.map((alternate) => {
      const alternatePath = `${alternate.prefix}${entry.path === '/' ? '' : entry.path}` || '/'
      return `<xhtml:link rel="alternate" hreflang="${alternate.code}" href="${escapeXml(siteUrl + alternatePath)}"/>`
    }).join('') + `<xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(siteUrl + entry.path)}"/>`
    return `  <url><loc>${escapeXml(siteUrl + localizedPath)}</loc>${entry.lastmod ? `<lastmod>${entry.lastmod}</lastmod>` : ''}${alternates}</url>`
  }))

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setHeader(event, 'Cache-Control', 'public, max-age=300, s-maxage=300')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`
})
