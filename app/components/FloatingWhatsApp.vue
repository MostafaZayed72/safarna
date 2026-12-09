<script setup lang="ts">
import { MessageCircle } from 'lucide-vue-next'

const config = useRuntimeConfig()
const { t } = useI18n()

const whatsappNumber = ref(config.public.contactWhatsApp || '201000000000')

onMounted(async () => {
  try {
    const res = await $fetch<{ settings?: { contactWhatsApp?: string } }>('/api/settings')
    if (res?.settings?.contactWhatsApp) {
      whatsappNumber.value = res.settings.contactWhatsApp
    }
  } catch {
    // Use default fallback
  }
})

const whatsappLink = computed(() => {
  const clean = whatsappNumber.value.replace(/[^0-9]/g, '')
  const text = encodeURIComponent('مرحباً شركة سفرنا للنقل السياحي، أرغب في الاستفسار عن حجز رحلة.')
  return `https://wa.me/${clean}?text=${text}`
})
</script>

<template>
  <a
    :href="whatsappLink"
    target="_blank"
    rel="noopener noreferrer"
    :aria-label="t('common.whatsappTooltip')"
    class="group fixed bottom-6 start-6 z-50 flex items-center gap-3 rounded-full bg-gradient-to-tr from-emerald-600 to-emerald-400 p-3.5 text-white shadow-[0_10px_30px_rgba(16,185,129,0.45)] transition-all duration-300 hover:scale-110 hover:shadow-[0_15px_40px_rgba(16,185,129,0.7)]"
  >
    <span class="absolute inset-0 -z-10 animate-ping rounded-full bg-emerald-400/40" />
    <MessageCircle class="h-7 w-7 fill-white/15" />
    <span class="hidden max-w-0 overflow-hidden whitespace-nowrap text-sm font-bold transition-all duration-300 group-hover:max-w-xs group-hover:pe-2 md:inline-block">
      {{ t('common.whatsappTooltip') }}
    </span>
  </a>
</template>
