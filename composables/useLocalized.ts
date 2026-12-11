export function useLocalized() {
  const { locale } = useI18n()

  return (value?: { en: string; zh: string; ru: string; es: string } | null) => {
    if (!value) return ''
    return value[locale.value]
  }
}
