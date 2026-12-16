<script setup lang="ts">
import { ChevronLeft, ChevronRight, ImageIcon, Sparkles, X } from 'lucide-vue-next'

interface GalleryPhoto {
  id: string
  title: string
  category: string
  imageData: string
  createdAt: string
}

interface GalleryCategory {
  id: string
  nameAr: string
  nameEn: string
  sortOrder: number
}

const { t, locale } = useI18n()

useHead({
  title: () => `${t('nav.gallery')} | ${t('brand.fullName')}`
})

const activeCategory = ref<string>('all')
const photos = ref<GalleryPhoto[]>([])
const categories = ref<GalleryCategory[]>([])
const isLoading = ref(true)
const lightboxIdx = ref<number | null>(null)

const defaultShowcase: GalleryPhoto[] = [
  { id: 'default-1', title: t('fleet.vehicles.limousine.name'), category: 'fleet', imageData: '/images/fleet/limousine.jpg', createdAt: '' },
  { id: 'default-2', title: t('fleet.vehicles.hiace.name'), category: 'employees', imageData: '/images/fleet/hiace.jpg', createdAt: '' },
  { id: 'default-3', title: t('fleet.vehicles.coaster.name'), category: 'trips', imageData: '/images/fleet/coaster.jpg', createdAt: '' },
  { id: 'default-4', title: t('fleet.vehicles.coach50.name'), category: 'events', imageData: '/images/fleet/coach50.jpg', createdAt: '' }
]

onMounted(async () => {
  try {
    const [pRes, cRes] = await Promise.all([
      $fetch<{ photos: GalleryPhoto[] }>('/api/gallery'),
      $fetch<{ categories: GalleryCategory[] }>('/api/gallery/categories')
    ])
    photos.value = pRes.photos || []
    categories.value = cRes.categories || []
  } catch {
    photos.value = []
  } finally {
    isLoading.value = false
  }
})

const getCategoryLabel = (catId: string) => {
  const found = categories.value.find((c) => c.id === catId)
  if (!found) return catId
  return locale.value === 'ar' ? found.nameAr : found.nameEn
}

const displayPhotos = computed(() => {
  const source = photos.value.length > 0 ? photos.value : defaultShowcase
  if (activeCategory.value === 'all') return source
  return source.filter((p) => p.category === activeCategory.value)
})

const openLightbox = (idx: number) => {
  lightboxIdx.value = idx
}

const nextPhoto = () => {
  if (lightboxIdx.value === null || displayPhotos.value.length === 0) return
  lightboxIdx.value = (lightboxIdx.value + 1) % displayPhotos.value.length
}

const prevPhoto = () => {
  if (lightboxIdx.value === null || displayPhotos.value.length === 0) return
  lightboxIdx.value = (lightboxIdx.value - 1 + displayPhotos.value.length) % displayPhotos.value.length
}
</script>

<template>
  <div>
    <Navbar />

    <main class="min-h-screen bg-slate-50 pt-32 pb-24 dark:bg-navy-950">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <!-- Header -->
        <div class="mx-auto max-w-3xl text-center" data-aos="fade-up">
          <span class="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-white px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-gold-600 shadow-sm dark:border-gold-400/35 dark:bg-navy-800/80 dark:text-gold-300">
            <Sparkles class="h-3.5 w-3.5" />
            {{ t('gallery.badge') }}
          </span>
          <h1 class="mt-4 text-3xl font-black text-navy-900 dark:text-white sm:text-5xl">
            {{ t('gallery.title') }}
          </h1>
          <p class="mt-4 text-base text-slate-600 dark:text-slate-300">
            {{ t('gallery.subtitle') }}
          </p>
        </div>

        <!-- Dynamic Category Filters -->
        <div class="mt-10 flex flex-wrap justify-center gap-2.5" data-aos="fade-up" data-aos-delay="100">
          <button
            type="button"
            :class="[
              'rounded-full px-5 py-2.5 text-xs font-extrabold transition-all',
              activeCategory === 'all'
                ? 'gold-btn'
                : 'border border-slate-300 bg-white text-navy-800 hover:border-gold-400 dark:border-slate-700 dark:bg-navy-900 dark:text-slate-300'
            ]"
            @click="activeCategory = 'all'"
          >
            {{ t('gallery.all') }}
          </button>

          <button
            v-for="cat in categories"
            :key="cat.id"
            type="button"
            :class="[
              'rounded-full px-5 py-2.5 text-xs font-extrabold transition-all',
              activeCategory === cat.id
                ? 'gold-btn'
                : 'border border-slate-300 bg-white text-navy-800 hover:border-gold-400 dark:border-slate-700 dark:bg-navy-900 dark:text-slate-300'
            ]"
            @click="activeCategory = cat.id"
          >
            {{ locale === 'ar' ? cat.nameAr : cat.nameEn }}
          </button>
        </div>

        <!-- Loading -->
        <div v-if="isLoading" class="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div v-for="n in 6" :key="n" class="h-72 animate-pulse rounded-3xl bg-slate-200 dark:bg-navy-900" />
        </div>

        <!-- Gallery Grid -->
        <div v-else-if="displayPhotos.length > 0" class="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="(photo, idx) in displayPhotos"
            :key="photo.id"
            data-aos="zoom-in"
            :data-aos-delay="(idx % 3) * 80"
            class="glass-card-3d group relative cursor-pointer overflow-hidden rounded-3xl transition-all duration-300 hover:-translate-y-2"
            @click="openLightbox(idx)"
          >
            <div class="aspect-[16/11] overflow-hidden bg-navy-950">
              <img
                :src="photo.imageData"
                :alt="photo.title || t('nav.gallery')"
                loading="lazy"
                decoding="async"
                class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
            </div>
            <div class="flex items-center justify-between p-4">
              <p class="truncate text-sm font-extrabold text-navy-900 dark:text-white">
                {{ photo.title || getCategoryLabel(photo.category) }}
              </p>
              <span class="shrink-0 rounded-full bg-gold-500/15 px-3 py-1 text-[11px] font-bold text-gold-600 dark:text-gold-300">
                {{ getCategoryLabel(photo.category) }}
              </span>
            </div>
          </div>
        </div>

        <!-- Empty -->
        <div v-else class="mt-16 text-center">
          <ImageIcon class="mx-auto h-12 w-12 text-slate-400" />
          <p class="mt-3 text-sm font-bold text-slate-500">{{ t('gallery.empty') }}</p>
        </div>
      </div>
    </main>

    <!-- Lightbox Modal -->
    <div
      v-if="lightboxIdx !== null && displayPhotos[lightboxIdx]"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
      @click.self="lightboxIdx = null"
    >
      <button
        type="button"
        class="absolute top-6 end-6 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
        @click="lightboxIdx = null"
      >
        <X class="h-6 w-6" />
      </button>

      <button
        type="button"
        class="rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
        @click="prevPhoto"
      >
        <ChevronRight class="h-6 w-6" />
      </button>

      <div class="mx-4 max-h-[85vh] max-w-4xl text-center">
        <img
          :src="displayPhotos[lightboxIdx]!.imageData"
          :alt="displayPhotos[lightboxIdx]!.title"
          class="max-h-[75vh] w-auto rounded-2xl object-contain shadow-2xl"
        />
        <p v-if="displayPhotos[lightboxIdx]!.title" class="mt-4 text-base font-bold text-white">
          {{ displayPhotos[lightboxIdx]!.title }}
        </p>
      </div>

      <button
        type="button"
        class="rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
        @click="nextPhoto"
      >
        <ChevronLeft class="h-6 w-6" />
      </button>
    </div>

    <Footer />
    <FloatingWhatsApp />
    <ScrollToTop />
  </div>
</template>
