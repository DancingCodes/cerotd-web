<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <UToaster />
  </UApp>
</template>

<script setup lang="ts">
const { locale } = useI18n()
const i18nHead = useLocaleHead({ dir: false, lang: true, seo: false })
useHead(() => ({
  htmlAttrs: i18nHead.value.htmlAttrs,
  link: [
    ...(i18nHead.value.link || []),
    { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }
  ]
}))
</script>
