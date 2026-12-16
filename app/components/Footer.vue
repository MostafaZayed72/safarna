<script setup lang="ts">
import { Facebook, Mail, Phone } from 'lucide-vue-next'

const { t } = useI18n()
const config = useRuntimeConfig()

const phone = ref(config.public.contactPhone || '01212403884')
const facebookUrl = ref(config.public.facebookUrl || 'https://www.facebook.com/share/1Hr1VmMPCA/')

onMounted(async () => {
  try {
    const res = await $fetch<{ settings?: { contactPhone?: string; facebookUrl?: string } }>('/api/settings')
    if (res?.settings?.contactPhone) phone.value = res.settings.contactPhone
    if (res?.settings?.facebookUrl) facebookUrl.value = res.settings.facebookUrl
  } catch {
    // Fallback
  }
})
</script>

<template>
  <footer class="border-t border-gold-500/20 bg-slate-100 pt-16 pb-8 text-navy-900 dark:bg-navy-950 dark:text-slate-100">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="grid gap-10 md:grid-cols-12">
        <!-- Brand -->
        <div class="md:col-span-5">
          <a href="#hero" class="inline-block rounded-2xl border border-gold-500/25 bg-white px-4 py-2.5 shadow-md">
            <img
              src="/images/safarna-logo.png"
              alt="Safarna Logo"
              class="h-14 w-auto object-contain"
            />
          </a>
          <p class="mt-4 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {{ t('footer.about') }}
          </p>
        </div>

        <!-- Quick Links -->
        <div class="md:col-span-3">
          <h4 class="text-sm font-extrabold text-navy-900 dark:text-white">{{ t('footer.quickLinks') }}</h4>
          <ul class="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
            <li><NuxtLink to="/#hero" class="hover:text-gold-500 dark:hover:text-gold-400">{{ t('nav.home') }}</NuxtLink></li>
            <li><NuxtLink to="/#fleet" class="hover:text-gold-500 dark:hover:text-gold-400">{{ t('nav.fleet') }}</NuxtLink></li>
            <li><NuxtLink to="/#services" class="hover:text-gold-500 dark:hover:text-gold-400">{{ t('nav.services') }}</NuxtLink></li>
            <li><NuxtLink to="/gallery" class="hover:text-gold-500 dark:hover:text-gold-400">{{ t('nav.gallery') }}</NuxtLink></li>
            <li><NuxtLink to="/articles" class="hover:text-gold-500 dark:hover:text-gold-400">{{ t('nav.articles') }}</NuxtLink></li>
            <li><NuxtLink to="/#booking" class="hover:text-gold-500 dark:hover:text-gold-400">{{ t('nav.book') }}</NuxtLink></li>
          </ul>
        </div>

        <!-- Contact -->
        <div class="md:col-span-4">
          <h4 class="text-sm font-extrabold text-navy-900 dark:text-white">{{ t('footer.contactUs') }}</h4>
          <div class="mt-4 space-y-3 text-sm text-slate-700 dark:text-slate-300">
            <a
              :href="`tel:${phone}`"
              class="flex items-center gap-2.5 hover:text-gold-500 dark:hover:text-gold-400"
            >
              <Phone class="h-4 w-4 text-gold-500 dark:text-gold-400" />
              <span dir="ltr" class="font-bold">{{ phone }}</span>
            </a>

            <a
              :href="facebookUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2.5 rounded-xl border border-sapphire-500/35 bg-sapphire-500/10 px-4 py-2.5 text-xs font-bold text-sapphire-600 transition hover:bg-sapphire-500/20 dark:text-sapphire-400"
            >
              <Facebook class="h-4 w-4" />
              <span>{{ t('footer.followFacebook') }}</span>
            </a>

            <a
              href="#booking"
              class="flex items-center gap-2.5 text-slate-600 hover:text-gold-500 dark:text-slate-400 dark:hover:text-gold-400"
            >
              <Mail class="h-4 w-4 text-gold-500 dark:text-gold-400" />
              <span>{{ t('booking.submitBtn') }}</span>
            </a>
          </div>
        </div>
      </div>

      <!-- Bottom Copyright & Powered by Zaydex -->
      <div class="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-300/80 pt-6 text-xs text-slate-600 dark:border-slate-800/80 dark:text-slate-400 sm:flex-row">
        <p>© {{ new Date().getFullYear() }} {{ t('footer.rights') }}</p>

        <div class="flex items-center gap-2.5" dir="ltr">
          <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">Powered by</span>
          <div class="flex items-center rounded-xl border border-slate-200 bg-white px-2.5 py-1 shadow-sm dark:border-slate-700/80">
            <img
              src="/images/zaydex-logo.png"
              alt="Zaydex"
              class="h-7 w-auto object-contain"
            />
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>
