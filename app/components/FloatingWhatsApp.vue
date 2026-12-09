<script setup lang="ts">
const config = useRuntimeConfig()
const { t } = useI18n()

const whatsappNumber = ref(config.public.contactWhatsApp || '201212403884')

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
    class="group fixed bottom-6 start-6 z-50 flex items-center gap-3 rounded-full bg-[#25D366] p-3.5 text-white shadow-[0_10px_30px_rgba(37,211,102,0.5)] transition-all duration-300 hover:scale-110 hover:bg-[#20BD5A] hover:shadow-[0_15px_40px_rgba(37,211,102,0.7)]"
  >
    <span class="absolute inset-0 -z-10 animate-ping rounded-full bg-[#25D366]/45" />
    <!-- Authentic WhatsApp SVG Logo -->
    <svg
      viewBox="0 0 32 32"
      class="h-7 w-7 fill-current text-white"
      aria-hidden="true"
    >
      <path
        d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16.004c0 2.353.615 4.648 1.784 6.673L2.667 29.333l6.827-1.789a13.27 13.27 0 0 0 6.51 1.727h.006c7.36 0 13.323-5.973 13.323-13.337 0-3.56-1.387-6.907-3.903-9.423a13.246 13.246 0 0 0-9.426-3.844Zm0 24.336h-.005a11.04 11.04 0 0 1-5.631-1.543l-.404-.24-4.051 1.061 1.081-3.949-.263-.419a11.024 11.024 0 0 1-1.693-5.909c0-6.103 4.965-11.068 11.072-11.068 2.957 0 5.736 1.153 7.826 3.246a11 11 0 0 1 3.241 7.829c0 6.107-4.969 10.997-11.173 10.997Zm6.073-8.288c-.333-.167-1.969-.972-2.275-1.083-.305-.111-.527-.167-.749.167-.222.333-.86 1.083-1.055 1.305-.194.222-.388.25-.721.083-.333-.167-1.406-.518-2.679-1.653-.99-.883-1.659-1.974-1.853-2.307-.194-.333-.021-.513.146-.679.15-.149.333-.388.5-.583.166-.194.222-.333.333-.555.111-.222.055-.417-.028-.583-.083-.167-.749-1.805-1.027-2.471-.27-.65-.544-.561-.749-.571-.194-.01-.416-.012-.638-.012a1.22 1.22 0 0 0-.888.416c-.305.333-1.166 1.139-1.166 2.777s1.194 3.221 1.36 3.443c.167.222 2.349 3.586 5.691 5.029.795.343 1.416.548 1.9.701.798.254 1.524.218 2.098.132.64-.096 1.969-.805 2.247-1.583.277-.777.277-1.444.194-1.583-.083-.139-.305-.222-.638-.389Z"
      />
    </svg>
    <span class="hidden max-w-0 overflow-hidden whitespace-nowrap text-sm font-bold transition-all duration-300 group-hover:max-w-xs group-hover:pe-2 md:inline-block">
      {{ t('common.whatsappTooltip') }}
    </span>
  </a>
</template>
