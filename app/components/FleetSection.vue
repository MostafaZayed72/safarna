<script setup lang="ts">
import { CheckCircle2, Sparkles, Users } from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'select-vehicle', id: 'limousine' | 'hiace' | 'coaster' | 'coach50'): void
}>()

const { t, tm, rt } = useI18n()

type VehicleId = 'limousine' | 'hiace' | 'coaster' | 'coach50'

const vehicles: { id: VehicleId; image: string; accent: string; delay: number }[] = [
  { id: 'limousine', image: '/images/fleet/limousine.jpg', accent: 'from-gold-500/30 to-amber-600/10', delay: 50 },
  { id: 'hiace', image: '/images/fleet/hiace.jpg', accent: 'from-sapphire-500/30 to-cyan-500/10', delay: 150 },
  { id: 'coaster', image: '/images/fleet/coaster.jpg', accent: 'from-gold-400/30 to-sapphire-500/10', delay: 250 },
  { id: 'coach50', image: '/images/fleet/coach50.jpg', accent: 'from-indigo-500/30 to-gold-500/10', delay: 350 }
]

const tiltStyles = reactive<Record<string, string>>({})

const onMouseMove = (e: MouseEvent, id: string) => {
  const card = e.currentTarget as HTMLElement
  const rect = card.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  const centerX = rect.width / 2
  const centerY = rect.height / 2
  const rotateX = ((y - centerY) / centerY) * -8
  const rotateY = ((x - centerX) / centerX) * 8

  tiltStyles[id] = `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.025, 1.025, 1.025)`
}

const onMouseLeave = (id: string) => {
  tiltStyles[id] = 'perspective(1200px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)'
}

const getFeatures = (id: VehicleId): string[] => {
  const raw = tm(`fleet.vehicles.${id}.features`) as unknown[]
  return Array.isArray(raw) ? raw.map((item) => rt(item as string)) : []
}

const handleSelect = (id: VehicleId) => {
  emit('select-vehicle', id)
  const el = document.getElementById('booking')
  if (el) el.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <section id="fleet" class="relative overflow-hidden bg-slate-100/80 py-24 dark:bg-navy-900/50">
    <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.06),transparent_65%)]" />

    <div class="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <!-- Header -->
      <div class="mx-auto max-w-3xl text-center" data-aos="fade-up">
        <span class="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-white px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-gold-600 shadow-sm dark:border-gold-400/35 dark:bg-navy-800/80 dark:text-gold-300">
          <Sparkles class="h-3.5 w-3.5" />
          {{ t('fleet.sectionBadge') }}
        </span>
        <h2 class="mt-4 text-3xl font-black text-navy-900 dark:text-white sm:text-4xl lg:text-5xl">
          {{ t('fleet.sectionTitle') }}
        </h2>
        <p class="mt-4 text-base text-slate-600 dark:text-slate-300 sm:text-lg">
          {{ t('fleet.sectionSubtitle') }}
        </p>
      </div>

      <!-- 3D Fleet Grid -->
      <div class="mt-14 grid gap-8 md:grid-cols-2">
        <div
          v-for="v in vehicles"
          :key="v.id"
          data-aos="fade-up"
          :data-aos-delay="v.delay"
          class="perspective-1500"
        >
          <div
            :style="{ transform: tiltStyles[v.id] || 'perspective(1200px) rotateX(0deg) rotateY(0deg)' }"
            class="glass-card-3d group relative flex h-full flex-col overflow-hidden rounded-3xl transition-transform duration-200 ease-out"
            @mousemove="onMouseMove($event, v.id)"
            @mouseleave="onMouseLeave(v.id)"
          >
            <!-- Top Image with 3D Depth Overlay -->
            <div class="relative h-64 overflow-hidden bg-navy-950">
              <img
                :src="v.image"
                :alt="t(`fleet.vehicles.${v.id}.name`)"
                loading="lazy"
                decoding="async"
                class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div :class="['absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/30 to-transparent', v.accent]" />

              <!-- Floating Tag -->
              <div class="absolute top-4 start-4 rounded-full border border-gold-400/40 bg-navy-950/80 px-3.5 py-1.5 text-xs font-bold text-gold-300 backdrop-blur-md">
                {{ t(`fleet.vehicles.${v.id}.tag`) }}
              </div>

              <!-- Capacity Badge -->
              <div class="absolute bottom-4 end-4 flex items-center gap-1.5 rounded-xl border border-white/15 bg-navy-950/85 px-3 py-1.5 text-xs font-extrabold text-white backdrop-blur-md">
                <Users class="h-4 w-4 text-sapphire-400" />
                <span>{{ t(`fleet.vehicles.${v.id}.capacity`) }}</span>
              </div>
            </div>

            <!-- Card Body -->
            <div class="flex flex-1 flex-col justify-between p-7">
              <div>
                <h3 class="text-2xl font-black gold-gradient-text">
                  {{ t(`fleet.vehicles.${v.id}.name`) }}
                </h3>
                <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {{ t(`fleet.vehicles.${v.id}.desc`) }}
                </p>

                <!-- Features -->
                <ul class="mt-5 grid grid-cols-2 gap-2.5">
                  <li
                    v-for="(feat, i) in getFeatures(v.id)"
                    :key="i"
                    class="flex items-center gap-2 text-xs font-semibold text-navy-800 dark:text-slate-200"
                  >
                    <CheckCircle2 class="h-4 w-4 shrink-0 text-gold-500 dark:text-gold-400" />
                    <span>{{ feat }}</span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                class="gold-btn mt-7 w-full rounded-2xl py-3.5 text-sm font-extrabold"
                @click="handleSelect(v.id)"
              >
                {{ t('fleet.selectBtn') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
