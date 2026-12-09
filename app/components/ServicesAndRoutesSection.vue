<script setup lang="ts">
import { Building2, Clock, Compass, Headphones, MapPin, ShieldCheck } from 'lucide-vue-next'
import { POPULAR_ROUTES } from '~/composables/useGovernorates'

const { t, locale } = useI18n()

const features = [
  { key: 'corporate', icon: Building2, delay: 50 },
  { key: 'trips', icon: Compass, delay: 150 },
  { key: 'punctuality', icon: ShieldCheck, delay: 250 },
  { key: 'support', icon: Headphones, delay: 350 }
]
</script>

<template>
  <div>
    <!-- Why Safarna Section -->
    <section id="services" class="relative overflow-hidden bg-slate-100/70 py-24 dark:bg-navy-900/40">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-3xl text-center" data-aos="fade-up">
          <span class="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-white px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-gold-600 shadow-sm dark:border-gold-400/35 dark:bg-navy-800/80 dark:text-gold-300">
            {{ t('services.badge') }}
          </span>
          <h2 class="mt-4 text-3xl font-black text-navy-900 dark:text-white sm:text-4xl lg:text-5xl">
            {{ t('services.title') }}
          </h2>
          <p class="mt-4 text-base text-slate-600 dark:text-slate-300">
            {{ t('services.subtitle') }}
          </p>
        </div>

        <div class="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div
            v-for="item in features"
            :key="item.key"
            data-aos="fade-up"
            :data-aos-delay="item.delay"
            class="glass-card-3d group rounded-3xl p-7 transition-all duration-300 hover:-translate-y-2 hover:border-gold-400/50"
          >
            <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-400/20 to-sapphire-500/20 text-gold-600 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6 dark:text-gold-400">
              <component :is="item.icon" class="h-7 w-7" />
            </div>
            <h3 class="mt-5 text-lg font-extrabold text-navy-900 dark:text-white">
              {{ t(`services.items.${item.key}.title`) }}
            </h3>
            <p class="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {{ t(`services.items.${item.key}.desc`) }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Routes & 27 Governorates Section -->
    <section id="routes" class="relative overflow-hidden bg-white py-24 dark:bg-navy-950">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="grid items-center gap-12 lg:grid-cols-12">
          <div class="lg:col-span-5" data-aos="fade-right">
            <span class="inline-flex items-center gap-2 rounded-full border border-sapphire-400/40 bg-slate-100 px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-sapphire-600 dark:bg-navy-800/80 dark:text-sapphire-400">
              <Compass class="h-3.5 w-3.5" />
              {{ t('routes.badge') }}
            </span>
            <h2 class="mt-4 text-3xl font-black text-navy-900 dark:text-white sm:text-4xl">
              {{ t('routes.title') }}
            </h2>
            <p class="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {{ t('routes.subtitle') }}
            </p>
          </div>

          <div class="lg:col-span-7" data-aos="fade-left">
            <div class="glass-card-3d rounded-3xl p-6 sm:p-8">
              <h3 class="mb-5 text-sm font-extrabold uppercase tracking-wider text-gold-600 dark:text-gold-300">
                {{ t('routes.popularTitle') }}
              </h3>
              <div class="grid gap-4 sm:grid-cols-2">
                <a
                  v-for="(route, i) in POPULAR_ROUTES"
                  :key="i"
                  href="#booking"
                  class="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white/80 p-4 transition-all hover:-translate-y-1 hover:border-gold-400/60 hover:bg-amber-50/60 dark:border-slate-700/70 dark:bg-navy-900/70 dark:hover:bg-navy-800"
                >
                  <div class="flex items-center gap-3">
                    <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-500/15 text-gold-600 dark:text-gold-400">
                      <MapPin class="h-5 w-5" />
                    </div>
                    <div>
                      <p class="text-sm font-extrabold text-navy-900 dark:text-white">
                        {{ locale === 'ar' ? `${route.fromAr} ⬅ ${route.toAr}` : `${route.fromEn} → ${route.toEn}` }}
                      </p>
                      <p class="text-xs text-slate-500 dark:text-slate-400">
                        {{ locale === 'ar' ? route.durationAr : route.durationEn }}
                      </p>
                    </div>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
