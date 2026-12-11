type SeoValue = string | null | undefined
type SeoType = 'website' | 'article'

function resolveValue(value: SeoValue | Ref<SeoValue> | ComputedRef<SeoValue>) {
  return computed(() => {
    const raw = unref(value)
    return (raw || '').trim()
  })
}

export function useSiteUrl() {
  return useRuntimeConfig().public.siteUrl.replace(/\/$/, '')
}

export function usePageSeo(options: {
  title: SeoValue | Ref<SeoValue> | ComputedRef<SeoValue>
  description: SeoValue | Ref<SeoValue> | ComputedRef<SeoValue>
  path?: string
  image?: SeoValue | Ref<SeoValue> | ComputedRef<SeoValue>
  imageAlt?: SeoValue | Ref<SeoValue> | ComputedRef<SeoValue>
  type?: SeoType
  noindex?: boolean
}) {
  const siteUrl = useSiteUrl()
  const route = useRoute()
  const title = resolveValue(options.title)
  const description = resolveValue(options.description)
  const image = resolveValue(options.image)
  const imageAlt = resolveValue(options.imageAlt)
  const path = options.path || route.path
  const localePath = useLocalePath()
  const canonical = computed(() => `${siteUrl}${localePath(path)}`)
  const alternateLinks = computed(() => {
    const locales = ['en', 'zh', 'ru', 'es'] as const
    return [
      ...locales.map((locale) => ({
        rel: 'alternate' as const,
        type: 'text/html',
        hreflang: locale === 'zh' ? 'zh-CN' : locale === 'ru' ? 'ru-RU' : locale === 'es' ? 'es-ES' : 'en',
        href: `${siteUrl}${localePath(path, locale)}`
      })),
      { rel: 'alternate' as const, type: 'text/html', hreflang: 'x-default', href: `${siteUrl}${localePath(path, 'en')}` }
    ]
  })
  const absoluteImage = computed(() => {
    const value = image.value
    if (!value) return `${siteUrl}/images/logo.webp`
    if (value.startsWith('http://') || value.startsWith('https://')) return value
    return `${siteUrl}${value.startsWith('/') ? value : `/${value}`}`
  })

  useSeoMeta({
    title: () => title.value,
    description: () => description.value,
    ogTitle: () => title.value,
    ogDescription: () => description.value,
    ogType: options.type || 'website',
    ogSiteName: 'Cerotd',
    ogUrl: () => canonical.value,
    ogImage: () => absoluteImage.value,
    ogImageAlt: () => imageAlt.value || title.value,
    twitterCard: 'summary_large_image',
    twitterTitle: () => title.value,
    twitterDescription: () => description.value,
    twitterImage: () => absoluteImage.value,
    robots: options.noindex ? 'noindex, nofollow' : 'index, follow'
  })

  useHead({
    title: () => title.value,
    link: [
      {
        rel: 'canonical',
        href: () => canonical.value
      },
      ...alternateLinks.value
    ]
  })
}
