<script setup lang="ts">
import { ArrowDownLeft, ArrowUpRight, MapPin, Shield, Sparkles, Timer } from 'lucide-vue-next'

const { t, locale } = useI18n()

const videoUrl = ref('https://assets.mixkit.co/videos/preview/mixkit-highway-traffic-at-night-from-above-42404-large.mp4')

onMounted(async () => {
  try {
    const res = await $fetch<{ settings?: { heroVideoUrl?: string } }>('/api/settings')
    if (res?.settings?.heroVideoUrl) {
      videoUrl.value = res.settings.heroVideoUrl
    }
  } catch {
    // Fallback to default video
  }
})
</script>

<template>
  <section
    id="hero"
    class="relative flex min-h-screen items-center overflow-hidden bg-navy-950 pt-24 pb-16"
  >
    <!-- Professional Video Background -->
    <video
      :src="videoUrl"
      poster="/images/fleet/limousine.jpg"
      autoplay
      muted
      loop
      playsinline
      class="absolute inset-0 h-full w-full scale-105 object-cover opacity-40"
    />

    <!-- Cinematic Multi-Layer Gradient Overlays -->
    <div class="absolute inset-0 bg-gradient-to-b from-navy-950/90 via-navy-900/70 to-navy-950" />
    <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(220,38,38,0.22),transparent_55%)]" />
    <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(239,68,68,0.14),transparent_55%)]" />

    <!-- Interactive 3D Particle & Route Canvas -->
    <Hero3DCanvas />

    <div class="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
      <!-- Hero Text Content -->
      <div class="lg:col-span-7" data-aos="fade-up" data-aos-duration="900">
        <div class="mb-6 inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-navy-800/80 px-4 py-2 text-xs font-bold text-gold-300 shadow-lg backdrop-blur-xl sm:text-sm">
          <Sparkles class="h-4 w-4 text-gold-400" />
          <span>{{ t('hero.pill') }}</span>
        </div>

        <h1 class="text-4xl font-black leading-tight text-white sm:text-5xl lg:text-6xl">
          {{ t('hero.titleLine1') }}
          <span class="mt-2 block gold-gradient-text">
            {{ t('hero.titleHighlight') }}
          </span>
        </h1>

        <p class="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
          {{ t('hero.subtitle') }}
        </p>

        <!-- Primary & Secondary CTAs -->
        <div class="mt-9 flex flex-wrap items-center gap-4">
          <a
            href="#booking"
            class="gold-btn animate-pulse-glow inline-flex items-center gap-2.5 rounded-2xl px-8 py-4 text-base font-extrabold"
          >
            <span>{{ t('hero.ctaPrimary') }}</span>
            <ArrowDownLeft v-if="locale === 'ar'" class="h-5 w-5" />
            <ArrowUpRight v-else class="h-5 w-5" />
          </a>

          <a
            href="#fleet"
            class="inline-flex items-center gap-2 rounded-2xl border border-gold-500/35 bg-navy-800/60 px-7 py-4 text-base font-bold text-white backdrop-blur-xl transition-all hover:border-gold-400 hover:bg-navy-700/80"
          >
            <span>{{ t('hero.ctaSecondary') }}</span>
          </a>
        </div>

        <!-- Quick Stats Bar -->
        <div class="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div class="rounded-2xl border border-gold-500/25 bg-navy-900/80 p-4 text-center backdrop-blur-xl" data-aos="zoom-in" data-aos-delay="100">
            <p class="text-2xl font-black text-gold-400 sm:text-3xl">+120</p>
            <p class="mt-1 text-xs font-semibold text-slate-200">{{ t('hero.stats.vehicles') }}</p>
          </div>
          <div class="rounded-2xl border border-sapphire-400/25 bg-navy-900/80 p-4 text-center backdrop-blur-xl" data-aos="zoom-in" data-aos-delay="200">
            <p class="text-2xl font-black text-sapphire-400 sm:text-3xl">27</p>
            <p class="mt-1 text-xs font-semibold text-slate-200">{{ t('hero.stats.governorates') }}</p>
          </div>
          <div class="rounded-2xl border border-gold-500/25 bg-navy-900/80 p-4 text-center backdrop-blur-xl" data-aos="zoom-in" data-aos-delay="300">
            <p class="text-2xl font-black text-gold-400 sm:text-3xl">24/7</p>
            <p class="mt-1 text-xs font-semibold text-slate-200">{{ t('hero.stats.support') }}</p>
          </div>
          <div class="rounded-2xl border border-emerald-400/25 bg-navy-900/80 p-4 text-center backdrop-blur-xl" data-aos="zoom-in" data-aos-delay="400">
            <p class="text-2xl font-black text-emerald-400 sm:text-3xl">100%</p>
            <p class="mt-1 text-xs font-semibold text-slate-200">{{ t('hero.stats.safety') }}</p>
          </div>
        </div>
      </div>

      <!-- 3D Floating Emblem & Showcase Card -->
      <div class="perspective-1500 lg:col-span-5" data-aos="fade-left" data-aos-duration="1000">
        <div class="relative mx-auto max-w-md preserve-3d">
          <!-- Main 3D Card -->
          <div class="animate-float-slow relative overflow-hidden rounded-3xl border border-gold-500/25 bg-gradient-to-br from-navy-800/90 to-navy-950/95 p-6 shadow-2xl backdrop-blur-xl">
            <div class="absolute -top-24 -end-24 h-48 w-48 rounded-full bg-gold-500/20 blur-3xl" />
            <div class="absolute -bottom-24 -start-24 h-48 w-48 rounded-full bg-sapphire-500/25 blur-3xl" />

            <div class="relative overflow-hidden rounded-2xl border border-gold-500/30 bg-white p-6 text-center shadow-[0_0_40px_rgba(220,38,38,0.22)]">
              <img
                src="/images/safarna-logo.png"
                alt="Safarna Transportation"
                class="mx-auto h-40 w-auto object-contain"
              />
              <div class="mt-4 text-center">
                <span class="inline-block rounded-full bg-gold-500/10 px-4 py-1.5 text-xs font-extrabold text-gold-600">
                  {{ t('brand.badge') }}
                </span>
              </div>
            </div>

            <!-- Floating Mini Card 1 -->
            <div class="mt-4 flex items-center gap-3 rounded-2xl border border-sapphire-400/25 bg-navy-900/80 p-3.5 backdrop-blur-md">
              <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sapphire-500/20 text-sapphire-400">
                <Shield class="h-5 w-5" />
              </div>
              <div>
                <p class="text-sm font-bold text-white">{{ t('hero.floatingCard1Title') }}</p>
                <p class="text-xs text-slate-400">{{ t('hero.floatingCard1Desc') }}</p>
              </div>
            </div>

            <!-- Floating Mini Card 2 -->
            <div class="mt-3 flex items-center gap-3 rounded-2xl border border-gold-400/25 bg-navy-900/80 p-3.5 backdrop-blur-md">
              <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-500/20 text-gold-400">
                <Timer class="h-5 w-5" />
              </div>
              <div>
                <p class="text-sm font-bold text-white">{{ t('hero.floatingCard2Title') }}</p>
                <p class="text-xs text-slate-400">{{ t('hero.floatingCard2Desc') }}</p>
              </div>
            </div>
          </div>

          <!-- Floating 3D Badge -->
          <div
            style="transform: translateZ(40px);"
            class="animate-float-delayed absolute -bottom-6 -start-3 z-20 hidden items-center gap-2 rounded-2xl border border-gold-400/60 bg-navy-900 px-4 py-2.5 shadow-2xl sm:flex"
          >
            <MapPin class="h-4 w-4 text-gold-400" />
            <span class="text-xs font-extrabold text-white">27 {{ t('hero.stats.governorates') }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
