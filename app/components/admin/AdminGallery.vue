<script setup lang="ts">
import { ExternalLink, ImagePlus, Trash2, Upload } from 'lucide-vue-next'

const props = defineProps<{
  photos: {
    id: string
    title: string
    category: 'fleet' | 'trips' | 'employees' | 'events'
    imageData: string
    createdAt: string
  }[]
}>()

const emit = defineEmits<{
  (e: 'refresh'): void
}>()

const { t, locale } = useI18n()

const title = ref('')
const category = ref<'fleet' | 'trips' | 'employees' | 'events'>('fleet')
const selectedFiles = ref<File[]>([])
const isUploading = ref(false)
const statusMsg = ref('')

const compressImageToDataUrl = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const maxDim = 1280
        let { width, height } = img
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height)
          width = Math.round(width * ratio)
          height = Math.round(height * ratio)
        }
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) return reject(new Error('Canvas error'))
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      img.onerror = reject
      img.src = reader.result as string
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

const onFilesSelected = (e: Event) => {
  const input = e.target as HTMLInputElement
  if (input.files) {
    selectedFiles.value = Array.from(input.files)
  }
}

const uploadPhotos = async () => {
  if (selectedFiles.value.length === 0) return
  isUploading.value = true
  statusMsg.value = ''
  try {
    for (const file of selectedFiles.value) {
      const imageData = await compressImageToDataUrl(file)
      await $fetch('/api/gallery', {
        method: 'POST',
        body: {
          title: title.value.trim(),
          category: category.value,
          imageData
        }
      })
    }
    selectedFiles.value = []
    title.value = ''
    statusMsg.value = locale.value === 'ar' ? 'تم رفع الصور إلى المعرض بنجاح!' : 'Photos uploaded successfully!'
    emit('refresh')
  } catch (err: any) {
    statusMsg.value = err?.data?.statusMessage || 'Upload failed'
  } finally {
    isUploading.value = false
  }
}

const removePhoto = async (id: string) => {
  if (!confirm(locale.value === 'ar' ? 'هل تريد حذف هذه الصورة؟' : 'Delete this photo?')) return
  await $fetch(`/api/gallery/${id}`, { method: 'DELETE' })
  emit('refresh')
}
</script>

<template>
  <div class="space-y-6">
    <!-- Top Header -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="text-xl font-black text-navy-900 dark:text-white">{{ t('admin.galleryMgmt') }}</h2>
        <p class="text-xs text-slate-500 dark:text-slate-400">{{ t('gallery.uploadHint') }}</p>
      </div>
      <NuxtLink
        to="/gallery"
        target="_blank"
        class="flex items-center gap-2 rounded-xl border border-gold-500/35 bg-white px-4 py-2.5 text-xs font-extrabold text-navy-900 hover:border-gold-400 dark:bg-navy-900 dark:text-gold-300"
      >
        <ExternalLink class="h-4 w-4" />
        <span>{{ t('gallery.viewPublic') }}</span>
      </NuxtLink>
    </div>

    <!-- Upload Box -->
    <div class="glass-card-3d rounded-3xl p-6">
      <h3 class="mb-4 flex items-center gap-2 text-base font-black text-navy-900 dark:text-white">
        <ImagePlus class="h-5 w-5 text-gold-500" />
        <span>{{ t('gallery.uploadTitle') }}</span>
      </h3>

      <div class="grid gap-4 sm:grid-cols-3">
        <div>
          <label class="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">{{ t('gallery.photoTitle') }}</label>
          <input
            v-model="title"
            type="text"
            :placeholder="t('gallery.photoTitle')"
            class="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy-900 outline-none focus:border-gold-500 dark:border-slate-700 dark:bg-navy-900 dark:text-white"
          />
        </div>

        <div>
          <label class="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">{{ t('gallery.categoryLabel') }}</label>
          <select
            v-model="category"
            class="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-navy-900 outline-none focus:border-gold-500 dark:border-slate-700 dark:bg-navy-900 dark:text-white"
          >
            <option value="fleet">{{ t('gallery.categories.fleet') }}</option>
            <option value="employees">{{ t('gallery.categories.employees') }}</option>
            <option value="trips">{{ t('gallery.categories.trips') }}</option>
            <option value="events">{{ t('gallery.categories.events') }}</option>
          </select>
        </div>

        <div>
          <label class="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">{{ locale === 'ar' ? 'اختر الصور' : 'Select Photos' }}</label>
          <input
            type="file"
            accept="image/*"
            multiple
            class="w-full rounded-xl border border-dashed border-gold-500/50 bg-white px-3 py-2 text-xs text-slate-600 file:me-3 file:rounded-lg file:border-0 file:bg-gold-500 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white dark:bg-navy-900 dark:text-slate-300"
            @change="onFilesSelected"
          />
        </div>
      </div>

      <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p v-if="statusMsg" class="text-xs font-bold text-emerald-500">{{ statusMsg }}</p>
        <p v-else-if="selectedFiles.length > 0" class="text-xs font-bold text-gold-600 dark:text-gold-300">
          {{ selectedFiles.length }} {{ locale === 'ar' ? 'صورة جاهزة للرفع' : 'file(s) selected' }}
        </p>
        <span v-else />

        <button
          type="button"
          :disabled="isUploading || selectedFiles.length === 0"
          class="gold-btn flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-extrabold disabled:opacity-50"
          @click="uploadPhotos"
        >
          <Upload class="h-4 w-4" />
          <span>{{ isUploading ? (locale === 'ar' ? 'جاري الرفع...' : 'Uploading...') : t('gallery.uploadBtn') }}</span>
        </button>
      </div>
    </div>

    <!-- Uploaded Photos Grid -->
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div v-for="p in photos" :key="p.id" class="glass-card-3d group overflow-hidden rounded-2xl">
        <div class="relative aspect-[16/11] bg-navy-950">
          <img :src="p.imageData" :alt="p.title" class="h-full w-full object-cover" />
          <button
            type="button"
            class="absolute top-2.5 end-2.5 rounded-xl bg-rose-600/90 p-2 text-white shadow-lg transition hover:bg-rose-700"
            @click="removePhoto(p.id)"
          >
            <Trash2 class="h-4 w-4" />
          </button>
        </div>
        <div class="flex items-center justify-between p-3">
          <p class="truncate text-xs font-bold text-navy-900 dark:text-white">
            {{ p.title || t(`gallery.categories.${p.category}`) }}
          </p>
          <span class="rounded-full bg-gold-500/15 px-2 py-0.5 text-[10px] font-bold text-gold-600 dark:text-gold-300">
            {{ t(`gallery.categories.${p.category}`) }}
          </span>
        </div>
      </div>

      <p v-if="photos.length === 0" class="col-span-full py-10 text-center text-sm text-slate-500">
        {{ t('gallery.empty') }}
      </p>
    </div>
  </div>
</template>
