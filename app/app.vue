<script setup lang="ts">
const { locale } = useI18n()
const { initTheme } = useTheme()
const { initPwa } = usePwaInstall()

onMounted(() => {
  initTheme()
  initPwa()
})

useHead({
  htmlAttrs: {
    lang: () => locale.value,
    dir: () => (locale.value === 'ar' ? 'rtl' : 'ltr')
  }
})
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-navy-900 transition-colors duration-300 antialiased selection:bg-gold-500/30 dark:bg-navy-950 dark:text-slate-100">
    <NuxtPage />
    <PwaInstallModal />
  </div>
</template>
