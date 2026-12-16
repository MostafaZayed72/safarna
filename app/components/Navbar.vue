<script setup lang="ts">
import { Download, Globe, Menu, X } from 'lucide-vue-next'

const { t, locale, setLocale } = useI18n()
const { isInstalled, triggerInstall } = usePwaInstall()
const isScrolled = ref(false)
const mobileOpen = ref(false)

const toggleLocale = async () => {
  const next = locale.value === 'ar' ? 'en' : 'ar'
  await setLocale(next)
}

const navLinks = computed(() => [
  { href: '/#hero', label: t('nav.home'), isRoute: false },
  { href: '/#fleet', label: t('nav.fleet'), isRoute: false },
  { href: '/#services', label: t('nav.services'), isRoute: false },
  { href: '/#routes', label: t('nav.routes'), isRoute: false },
  { href: '/gallery', label: t('nav.gallery'), isRoute: true },
  { href: '/#booking', label: t('nav.book'), isRoute: false }
])

const onScroll = () => {
  isScrolled.value = window.scrollY > 30
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
})
</script>

<template>
  <header
    :class="[
      'fixed inset-x-0 top-0 z-40 transition-all duration-500',
      isScrolled
        ? 'bg-white/90 py-3 shadow-[0_10px_40px_rgba(15,23,42,0.1)] backdrop-blur-2xl border-b border-gold-500/25 dark:bg-navy-950/85 dark:shadow-[0_10px_40px_rgba(0,0,0,0.6)]'
        : 'bg-gradient-to-b from-navy-950/90 to-transparent py-5'
    ]"
  >
    <div class="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
      <!-- Brand Logo -->
      <a href="#hero" class="group flex items-center">
        <div class="relative overflow-hidden rounded-xl border border-gold-500/25 bg-white px-2.5 py-1.5 shadow-md transition-transform duration-300 group-hover:scale-105">
          <img
            src="/images/safarna-logo.png"
            alt="Safarna Logo"
            class="h-10 w-auto object-contain sm:h-11"
          />
        </div>
      </a>

      <!-- Desktop Nav -->
      <nav class="hidden items-center gap-7 lg:flex">
        <template v-for="link in navLinks" :key="link.href">
          <NuxtLink
            v-if="link.isRoute"
            :to="link.href"
            :class="[
              'text-sm font-semibold transition-colors hover:text-gold-500 dark:hover:text-gold-400',
              isScrolled ? 'text-navy-900 dark:text-slate-200' : 'text-slate-200'
            ]"
          >
            {{ link.label }}
          </NuxtLink>
          <a
            v-else
            :href="link.href"
            :class="[
              'text-sm font-semibold transition-colors hover:text-gold-500 dark:hover:text-gold-400',
              isScrolled ? 'text-navy-900 dark:text-slate-200' : 'text-slate-200'
            ]"
          >
            {{ link.label }}
          </a>
        </template>
      </nav>

      <!-- Actions -->
      <div class="hidden items-center gap-2.5 lg:flex">
        <ThemeToggle />

        <button
          v-if="!isInstalled"
          type="button"
          class="flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-extrabold text-emerald-600 transition hover:bg-emerald-500/20 dark:text-emerald-400"
          @click="triggerInstall"
        >
          <Download class="h-4 w-4" />
          <span>{{ locale === 'ar' ? 'حمّل التطبيق' : 'Install App' }}</span>
        </button>

        <button
          type="button"
          class="flex items-center gap-2 rounded-xl border border-gold-500/30 bg-white/80 px-3.5 py-2 text-xs font-bold text-navy-900 transition hover:border-gold-400 hover:bg-white dark:bg-navy-800/70 dark:text-gold-300 dark:hover:bg-navy-700"
          @click="toggleLocale"
        >
          <Globe class="h-4 w-4" />
          <span>{{ locale === 'ar' ? 'English' : 'العربية' }}</span>
        </button>

        <a
          href="#booking"
          class="gold-btn rounded-xl px-5 py-2.5 text-sm font-extrabold"
        >
          {{ t('nav.bookNow') }}
        </a>
      </div>

      <!-- Mobile Controls -->
      <div class="flex items-center gap-2 lg:hidden">
        <ThemeToggle />
        <button
          type="button"
          class="rounded-lg border border-gold-500/30 bg-white/80 px-2.5 py-2 text-xs font-bold text-navy-900 dark:bg-navy-800/80 dark:text-gold-300"
          @click="toggleLocale"
        >
          {{ locale === 'ar' ? 'EN' : 'ع' }}
        </button>
        <button
          type="button"
          class="rounded-lg border border-slate-700 bg-navy-800/80 p-2 text-slate-200"
          aria-label="Toggle Menu"
          @click="mobileOpen = !mobileOpen"
        >
          <X v-if="mobileOpen" class="h-6 w-6" />
          <Menu v-else class="h-6 w-6" />
        </button>
      </div>
    </div>

    <!-- Mobile Drawer -->
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="opacity-0 -translate-y-4"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-4"
    >
      <div
        v-if="mobileOpen"
        class="mx-4 mt-3 rounded-2xl border border-gold-500/25 bg-white/95 p-5 shadow-2xl backdrop-blur-2xl dark:bg-navy-900/95 lg:hidden"
      >
        <div class="flex flex-col gap-3">
          <template v-for="link in navLinks" :key="link.href">
            <NuxtLink
              v-if="link.isRoute"
              :to="link.href"
              class="rounded-xl px-3 py-2.5 text-base font-bold text-navy-900 hover:bg-slate-100 hover:text-gold-600 dark:text-slate-100 dark:hover:bg-navy-800 dark:hover:text-gold-400"
              @click="mobileOpen = false"
            >
              {{ link.label }}
            </NuxtLink>
            <a
              v-else
              :href="link.href"
              class="rounded-xl px-3 py-2.5 text-base font-bold text-navy-900 hover:bg-slate-100 hover:text-gold-600 dark:text-slate-100 dark:hover:bg-navy-800 dark:hover:text-gold-400"
              @click="mobileOpen = false"
            >
              {{ link.label }}
            </a>
          </template>
          <button
            v-if="!isInstalled"
            type="button"
            class="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 py-2.5 text-sm font-extrabold text-emerald-600 dark:text-emerald-400"
            @click="triggerInstall(); mobileOpen = false"
          >
            <Download class="h-4 w-4" />
            <span>{{ locale === 'ar' ? 'حمّل التطبيق كموبايل أب' : 'Install Mobile App' }}</span>
          </button>
          <a
            href="#booking"
            class="gold-btn mt-1 rounded-xl py-3 text-center text-sm font-extrabold"
            @click="mobileOpen = false"
          >
            {{ t('nav.bookNow') }}
          </a>
        </div>
      </div>
    </Transition>
  </header>
</template>
