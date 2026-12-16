<script setup lang="ts">
import {
  Check,
  ExternalLink,
  FolderCog,
  ImagePlus,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X
} from 'lucide-vue-next'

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

const props = defineProps<{
  photos: GalleryPhoto[]
  categories: GalleryCategory[]
  supabaseReady?: boolean
}>()

const emit = defineEmits<{
  (e: 'refresh'): void
}>()

const { t, locale } = useI18n()

const title = ref('')
const category = ref('fleet')
const filterCat = ref('all')
const selectedFiles = ref<File[]>([])
const fileInput = ref<HTMLInputElement | null>(null)
const isUploading = ref(false)
const statusMsg = ref('')
const errorMsg = ref('')

// Categories Manager
const showCatManager = ref(false)
const newCatAr = ref('')
const newCatEn = ref('')
const editingCatId = ref<string | null>(null)
const editCatAr = ref('')
const editCatEn = ref('')

// Edit Photo Modal
const editTarget = ref<GalleryPhoto | null>(null)
const editTitle = ref('')
const editCategory = ref('fleet')
const editImageFile = ref<File | null>(null)
const isSavingEdit = ref(false)

watch(
  () => props.categories,
  (cats) => {
    if (cats.length > 0 && !cats.some((c) => c.id === category.value)) {
      category.value = cats[0]!.id
    }
  },
  { immediate: true }
)

const filteredPhotos = computed(() => {
  if (filterCat.value === 'all') return props.photos
  return props.photos.filter((p) => p.category === filterCat.value)
})

const getCategoryLabel = (catId: string) => {
  const found = props.categories.find((c) => c.id === catId)
  if (!found) return catId
  return locale.value === 'ar' ? found.nameAr : found.nameEn
}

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
  errorMsg.value = ''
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
    if (fileInput.value) fileInput.value.value = ''
    title.value = ''
    statusMsg.value = locale.value === 'ar' ? 'تم رفع الصور إلى المعرض بنجاح!' : 'Photos uploaded successfully!'
    emit('refresh')
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || err?.message || (locale.value === 'ar' ? 'فشل رفع الصور' : 'Upload failed')
  } finally {
    isUploading.value = false
  }
}

const seedDefaultFleet = async () => {
  isUploading.value = true
  statusMsg.value = ''
  errorMsg.value = ''
  try {
    const defaults = [
      { title: t('fleet.vehicles.limousine.name'), category: 'fleet', imageData: '/images/fleet/limousine.jpg' },
      { title: t('fleet.vehicles.hiace.name'), category: 'employees', imageData: '/images/fleet/hiace.jpg' },
      { title: t('fleet.vehicles.coaster.name'), category: 'trips', imageData: '/images/fleet/coaster.jpg' },
      { title: t('fleet.vehicles.coach50.name'), category: 'events', imageData: '/images/fleet/coach50.jpg' }
    ]
    for (const item of defaults) {
      await $fetch('/api/gallery', { method: 'POST', body: item })
    }
    statusMsg.value = locale.value === 'ar' ? 'تم استيراد صور الأسطول بنجاح!' : 'Default fleet photos imported!'
    emit('refresh')
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || err?.message || (locale.value === 'ar' ? 'فشل استيراد الصور' : 'Import failed')
  } finally {
    isUploading.value = false
  }
}

const openEditPhoto = (photo: GalleryPhoto) => {
  errorMsg.value = ''
  editTarget.value = photo
  editTitle.value = photo.title
  editCategory.value = photo.category
  editImageFile.value = null
}

const savePhotoEdit = async () => {
  if (!editTarget.value) return
  isSavingEdit.value = true
  errorMsg.value = ''
  try {
    let imageData: string | undefined
    if (editImageFile.value) {
      imageData = await compressImageToDataUrl(editImageFile.value)
    }
    await $fetch(`/api/gallery/${editTarget.value.id}`, {
      method: 'PATCH',
      body: {
        title: editTitle.value.trim(),
        category: editCategory.value,
        ...(imageData ? { imageData } : {})
      }
    })
    editTarget.value = null
    statusMsg.value = locale.value === 'ar' ? 'تم حفظ تعديل الصورة بنجاح!' : 'Photo updated successfully!'
    emit('refresh')
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || err?.message || (locale.value === 'ar' ? 'فشل تعديل الصورة' : 'Failed to update photo')
  } finally {
    isSavingEdit.value = false
  }
}

const removePhoto = async (id: string) => {
  if (!confirm(locale.value === 'ar' ? 'هل تريد حذف هذه الصورة؟' : 'Delete this photo?')) return
  errorMsg.value = ''
  statusMsg.value = ''
  try {
    await $fetch(`/api/gallery/${id}`, { method: 'DELETE' })
    statusMsg.value = locale.value === 'ar' ? 'تم حذف الصورة بنجاح' : 'Photo deleted'
    emit('refresh')
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || err?.message || (locale.value === 'ar' ? 'فشل حذف الصورة' : 'Failed to delete photo')
  }
}

// Category Actions
const addCategory = async () => {
  if (!newCatAr.value.trim() || !newCatEn.value.trim()) return
  errorMsg.value = ''
  try {
    await $fetch('/api/gallery/categories', {
      method: 'POST',
      body: { nameAr: newCatAr.value.trim(), nameEn: newCatEn.value.trim() }
    })
    newCatAr.value = ''
    newCatEn.value = ''
    emit('refresh')
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || err?.message || 'Failed to add category'
  }
}

const startEditCat = (cat: GalleryCategory) => {
  editingCatId.value = cat.id
  editCatAr.value = cat.nameAr
  editCatEn.value = cat.nameEn
}

const saveEditCat = async (id: string) => {
  errorMsg.value = ''
  try {
    await $fetch(`/api/gallery/categories/${id}`, {
      method: 'PATCH',
      body: { nameAr: editCatAr.value.trim(), nameEn: editCatEn.value.trim() }
    })
    editingCatId.value = null
    emit('refresh')
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || err?.message || 'Failed to update category'
  }
}

const deleteCategory = async (id: string) => {
  if (!confirm(locale.value === 'ar' ? 'حذف هذا التصنيف من الفلاتر؟' : 'Delete this category filter?')) return
  errorMsg.value = ''
  try {
    await $fetch(`/api/gallery/categories/${id}`, { method: 'DELETE' })
    if (filterCat.value === id) filterCat.value = 'all'
    emit('refresh')
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || err?.message || 'Failed to delete category'
  }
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
      <div class="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          class="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-extrabold text-navy-900 hover:border-gold-400 dark:border-slate-700 dark:bg-navy-900 dark:text-white"
          @click="showCatManager = !showCatManager"
        >
          <FolderCog class="h-4 w-4 text-gold-500" />
          <span>{{ locale === 'ar' ? 'إدارة الأقسام والفلاتر' : 'Manage Categories' }}</span>
        </button>
        <NuxtLink
          to="/gallery"
          target="_blank"
          class="flex items-center gap-2 rounded-xl border border-gold-500/35 bg-white px-4 py-2.5 text-xs font-extrabold text-navy-900 hover:border-gold-400 dark:bg-navy-900 dark:text-gold-300"
        >
          <ExternalLink class="h-4 w-4" />
          <span>{{ t('gallery.viewPublic') }}</span>
        </NuxtLink>
      </div>
    </div>

    <!-- Supabase Table Missing Warning -->
    <div
      v-if="supabaseReady === false"
      class="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs font-bold leading-relaxed text-amber-800 dark:text-amber-300"
    >
      {{
        locale === 'ar'
          ? 'تنبيه مهم: جداول المعرض (gallery_photos و gallery_categories) غير مُنشأة في قاعدة بيانات Supabase حتى الآن. يرجى تشغيل كود SQL الموجود في ملف supabase_schema.sql داخل Supabase SQL Editor ليتم حفظ الصور والتعديلات والحذف بشكل دائم.'
          : 'Notice: Gallery tables (gallery_photos, gallery_categories) are not created in Supabase yet. Run the SQL in supabase_schema.sql inside Supabase SQL Editor for permanent cloud persistence.'
      }}
    </div>

    <!-- Error / Status Alert -->
    <div
      v-if="errorMsg"
      class="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs font-bold text-rose-600 dark:text-rose-400"
    >
      {{ errorMsg }}
    </div>

    <!-- Categories & Filters Management Panel -->
    <div v-if="showCatManager" class="glass-card-3d rounded-3xl p-6">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-black text-navy-900 dark:text-white">
          {{ locale === 'ar' ? 'الأقسام والفلاتر الحالية' : 'Current Categories & Filters' }}
        </h3>
        <button type="button" class="text-slate-400 hover:text-gold-500" @click="showCatManager = false">
          <X class="h-5 w-5" />
        </button>
      </div>

      <div class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="c in categories"
          :key="c.id"
          class="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white/80 p-3 dark:border-slate-800 dark:bg-navy-900/80"
        >
          <div v-if="editingCatId === c.id" class="flex flex-1 flex-col gap-1.5">
            <input v-model="editCatAr" class="rounded-lg border border-slate-300 px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-navy-950 dark:text-white" placeholder="عربي" />
            <input v-model="editCatEn" class="rounded-lg border border-slate-300 px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-navy-950 dark:text-white" placeholder="English" />
          </div>
          <div v-else>
            <p class="text-xs font-extrabold text-navy-900 dark:text-white">{{ c.nameAr }}</p>
            <p class="text-[11px] text-slate-500 dark:text-slate-400">{{ c.nameEn }}</p>
          </div>

          <div class="flex items-center gap-1">
            <button
              v-if="editingCatId === c.id"
              type="button"
              class="rounded-lg bg-emerald-500/15 p-1.5 text-emerald-500"
              @click="saveEditCat(c.id)"
            >
              <Check class="h-4 w-4" />
            </button>
            <button
              v-else
              type="button"
              class="rounded-lg p-1.5 text-gold-500 hover:bg-gold-500/15"
              @click="startEditCat(c)"
            >
              <Pencil class="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              class="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/15"
              @click="deleteCategory(c.id)"
            >
              <Trash2 class="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <!-- Add Category -->
      <form class="mt-4 flex flex-wrap gap-2.5 border-t border-slate-200 pt-4 dark:border-slate-800" @submit.prevent="addCategory">
        <input
          v-model="newCatAr"
          required
          :placeholder="locale === 'ar' ? 'اسم القسم بالعربية' : 'Arabic Name'"
          class="flex-1 min-w-[160px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-navy-900 dark:border-slate-700 dark:bg-navy-900 dark:text-white"
        />
        <input
          v-model="newCatEn"
          required
          :placeholder="locale === 'ar' ? 'اسم القسم بالإنجليزية' : 'English Name'"
          class="flex-1 min-w-[160px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-navy-900 dark:border-slate-700 dark:bg-navy-900 dark:text-white"
        />
        <button type="submit" class="gold-btn flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold">
          <Plus class="h-4 w-4" />
          <span>{{ locale === 'ar' ? 'إضافة قسم' : 'Add Category' }}</span>
        </button>
      </form>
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
            <option v-for="c in categories" :key="c.id" :value="c.id">
              {{ locale === 'ar' ? c.nameAr : c.nameEn }}
            </option>
          </select>
        </div>

        <div>
          <label class="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">{{ locale === 'ar' ? 'اختر الصور' : 'Select Photos' }}</label>
          <input
            ref="fileInput"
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

    <!-- Filter Pills -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap gap-2">
        <button
          type="button"
          :class="[
            'rounded-full px-4 py-1.5 text-xs font-extrabold transition',
            filterCat === 'all' ? 'gold-btn' : 'border border-slate-300 bg-white text-navy-800 dark:border-slate-700 dark:bg-navy-900 dark:text-slate-300'
          ]"
          @click="filterCat = 'all'"
        >
          {{ t('gallery.all') }} ({{ photos.length }})
        </button>
        <button
          v-for="c in categories"
          :key="c.id"
          type="button"
          :class="[
            'rounded-full px-4 py-1.5 text-xs font-extrabold transition',
            filterCat === c.id ? 'gold-btn' : 'border border-slate-300 bg-white text-navy-800 dark:border-slate-700 dark:bg-navy-900 dark:text-slate-300'
          ]"
          @click="filterCat = c.id"
        >
          {{ locale === 'ar' ? c.nameAr : c.nameEn }}
        </button>
      </div>

      <button
        v-if="photos.length === 0"
        type="button"
        :disabled="isUploading"
        class="flex items-center gap-2 rounded-xl border border-gold-500/40 bg-gold-500/10 px-4 py-2 text-xs font-extrabold text-gold-600 hover:bg-gold-500/20 dark:text-gold-300"
        @click="seedDefaultFleet"
      >
        <Sparkles class="h-4 w-4" />
        <span>{{ locale === 'ar' ? 'استيراد صور الأسطول الحالية للتحكم بها' : 'Import Default Fleet Photos' }}</span>
      </button>
    </div>

    <!-- Photos Grid -->
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div v-for="p in filteredPhotos" :key="p.id" class="glass-card-3d group overflow-hidden rounded-2xl">
        <div class="relative aspect-[16/11] bg-navy-950">
          <img :src="p.imageData" :alt="p.title" class="h-full w-full object-cover" />
          <div class="absolute top-2.5 end-2.5 flex gap-1.5">
            <button
              type="button"
              class="rounded-xl bg-navy-900/85 p-2 text-white shadow-lg transition hover:bg-gold-500"
              @click="openEditPhoto(p)"
            >
              <Pencil class="h-4 w-4" />
            </button>
            <button
              type="button"
              class="rounded-xl bg-rose-600/90 p-2 text-white shadow-lg transition hover:bg-rose-700"
              @click="removePhoto(p.id)"
            >
              <Trash2 class="h-4 w-4" />
            </button>
          </div>
        </div>
        <div class="flex items-center justify-between p-3">
          <p class="truncate text-xs font-bold text-navy-900 dark:text-white">
            {{ p.title || getCategoryLabel(p.category) }}
          </p>
          <span class="rounded-full bg-gold-500/15 px-2 py-0.5 text-[10px] font-bold text-gold-600 dark:text-gold-300">
            {{ getCategoryLabel(p.category) }}
          </span>
        </div>
      </div>

      <p v-if="filteredPhotos.length === 0" class="col-span-full py-10 text-center text-sm text-slate-500">
        {{ t('gallery.empty') }}
      </p>
    </div>

    <!-- Edit Photo Modal -->
    <div v-if="editTarget" class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div class="glass-card-3d w-full max-w-md rounded-3xl p-6">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-black text-navy-900 dark:text-white">
            {{ locale === 'ar' ? 'تعديل الصورة' : 'Edit Photo' }}
          </h3>
          <button type="button" class="text-slate-400" @click="editTarget = null">
            <X class="h-5 w-5" />
          </button>
        </div>

        <form class="mt-4 space-y-4" @submit.prevent="savePhotoEdit">
          <img :src="editTarget.imageData" alt="" class="h-40 w-full rounded-2xl object-cover" />

          <div>
            <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">{{ t('gallery.photoTitle') }}</label>
            <input v-model="editTitle" type="text" class="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-navy-900 dark:text-white" />
          </div>

          <div>
            <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">{{ t('gallery.categoryLabel') }}</label>
            <select v-model="editCategory" class="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-navy-900 dark:text-white">
              <option v-for="c in categories" :key="c.id" :value="c.id">
                {{ locale === 'ar' ? c.nameAr : c.nameEn }}
              </option>
            </select>
          </div>

          <div>
            <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
              {{ locale === 'ar' ? 'تغيير الصورة (اختياري)' : 'Replace Image (Optional)' }}
            </label>
            <input
              type="file"
              accept="image/*"
              class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-navy-900 dark:text-slate-300"
              @change="editImageFile = (($event.target as HTMLInputElement).files?.[0] || null)"
            />
          </div>

          <button type="submit" :disabled="isSavingEdit" class="gold-btn w-full rounded-xl py-3 text-sm font-extrabold">
            {{ isSavingEdit ? (locale === 'ar' ? 'جاري الحفظ...' : 'Saving...') : t('admin.saveSettings') }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>
