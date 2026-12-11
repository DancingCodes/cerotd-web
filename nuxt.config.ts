const adminApiOrigin = 'https://cerotdadmin.cerotd.com'

export default defineNuxtConfig({
  compatibilityDate: '2026-09-23',
  app: { pageTransition: { name: 'page', mode: 'out-in' } },
  modules: ['@nuxt/ui', '@nuxtjs/i18n'],
  ui: { colorMode: false },
  fonts: { providers: { google: false, googleicons: false } },
  icon: { localApiEndpoint: '/_icons', fallbackToApi: false },
  runtimeConfig: {
    adminApiOrigin,
    public: { adminApiOrigin, siteUrl: 'https://www.cerotd.com' }
  },
  routeRules: {
    '/api/**': {
      proxy: `${adminApiOrigin}/api/**`
    }
  },
  nitro: {
    devProxy: { '/api': { target: `${adminApiOrigin}/api`, changeOrigin: true } }
  },
  css: ['~/assets/css/main.css'],
  typescript: { strict: true },
  i18n: {
    locales: [
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
      { code: 'zh', language: 'zh-CN', name: '中文', file: 'zh.json' },
      { code: 'ru', language: 'ru-RU', name: 'Русский', file: 'ru.json' },
      { code: 'es', language: 'es-ES', name: 'Español', file: 'es.json' }
    ],
    defaultLocale: 'en', langDir: 'locales', strategy: 'prefix_except_default',
    detectBrowserLanguage: false, vueI18n: 'i18n.config.ts'
  }
})
