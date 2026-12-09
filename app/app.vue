<script setup lang="ts">
const { locale } = useI18n()

useHead({
  htmlAttrs: {
    lang: () => locale.value,
    dir: () => (locale.value === 'ar' ? 'rtl' : 'ltr')
  }
})
</script>

<template>
  <div class="min-h-screen bg-navy-950 text-slate-100 antialiased selection:bg-gold-500/30 selection:text-gold-200">
    <NuxtPage />
  </div>
</template>
