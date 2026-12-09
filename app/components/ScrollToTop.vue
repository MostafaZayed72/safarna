<script setup lang="ts">
import { ArrowUp } from 'lucide-vue-next'

const { t } = useI18n()
const isVisible = ref(false)
const scrollProgress = ref(0)

const handleScroll = () => {
  const scrollTop = window.scrollY
  const docHeight = document.documentElement.scrollHeight - window.innerHeight
  isVisible.value = scrollTop > 280
  scrollProgress.value = docHeight > 0 ? Math.min(100, Math.round((scrollTop / docHeight) * 100)) : 0
}

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true })
  handleScroll()
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<template>
  <Transition
    enter-active-class="transition duration-300 ease-out"
    enter-from-class="opacity-0 translate-y-6 scale-75"
    enter-to-class="opacity-100 translate-y-0 scale-100"
    leave-active-class="transition duration-200 ease-in"
    leave-from-class="opacity-100 translate-y-0 scale-100"
    leave-to-class="opacity-0 translate-y-6 scale-75"
  >
    <button
      v-if="isVisible"
      type="button"
      :aria-label="t('common.scrollTop')"
      :title="t('common.scrollTop')"
      class="fixed bottom-6 end-6 z-50 flex h-13 w-13 items-center justify-center rounded-full bg-navy-800/90 p-3 text-gold-400 shadow-[0_10px_30px_rgba(0,0,0,0.6)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:bg-navy-700 hover:text-gold-300"
      @click="scrollToTop"
    >
      <svg class="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 48 48">
        <circle
          cx="24"
          cy="24"
          r="21"
          fill="none"
          stroke="rgba(220,38,38,0.22)"
          stroke-width="2.5"
        />
        <circle
          cx="24"
          cy="24"
          r="21"
          fill="none"
          stroke="#EF4444"
          stroke-width="2.5"
          stroke-linecap="round"
          :stroke-dasharray="131.95"
          :stroke-dashoffset="131.95 - (131.95 * scrollProgress) / 100"
        />
      </svg>
      <ArrowUp class="relative z-10 h-5 w-5" />
    </button>
  </Transition>
</template>
