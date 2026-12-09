<script setup lang="ts">
import { Moon, Sun } from 'lucide-vue-next'

const { isDark, toggleTheme } = useTheme()
const { locale } = useI18n()
</script>

<template>
  <button
    type="button"
    :title="isDark ? (locale === 'ar' ? 'الوضع النهاري' : 'Light Mode') : (locale === 'ar' ? 'الوضع الليلي' : 'Dark Mode')"
    aria-label="Toggle Theme"
    class="flex items-center justify-center rounded-xl border border-gold-500/30 bg-white/80 p-2.5 text-navy-900 shadow-sm backdrop-blur-md transition-all duration-300 hover:border-gold-400 hover:bg-white dark:bg-navy-800/70 dark:text-gold-300 dark:hover:bg-navy-700"
    @click="toggleTheme"
  >
    <Sun v-if="isDark" class="h-4 w-4 text-gold-400 transition-transform duration-500 hover:rotate-90" />
    <Moon v-else class="h-4 w-4 text-navy-800 transition-transform duration-500 hover:-rotate-12" />
  </button>
</template>
