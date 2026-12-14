<script setup lang="ts">
import { Download, Share, Smartphone, X } from 'lucide-vue-next'

const { showGuideModal, isIos } = usePwaInstall()
const { locale } = useI18n()
</script>

<template>
  <Transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="showGuideModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      @click.self="showGuideModal = false"
    >
      <div class="glass-card-3d w-full max-w-md rounded-3xl p-6 sm:p-7">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <img src="/icon-192.png" alt="Safarna App" class="h-12 w-12 rounded-2xl border border-gold-500/30 shadow-md" />
            <div>
              <h3 class="text-base font-black text-navy-900 dark:text-white">
                {{ locale === 'ar' ? 'تثبيت تطبيق سفرنا على هاتفك' : 'Install Safarna Mobile App' }}
              </h3>
              <p class="text-xs text-slate-500 dark:text-slate-400">
                {{ locale === 'ar' ? 'وصول سريع وتجربة تطبيق متكاملة' : 'Fast access & native app experience' }}
              </p>
            </div>
          </div>
          <button
            type="button"
            class="rounded-xl p-1.5 text-slate-400 hover:text-gold-500"
            @click="showGuideModal = false"
          >
            <X class="h-5 w-5" />
          </button>
        </div>

        <div class="mt-5 space-y-3 rounded-2xl border border-slate-200 bg-white/80 p-4 text-sm dark:border-slate-800 dark:bg-navy-900/80">
          <template v-if="isIos">
            <p class="font-bold text-navy-900 dark:text-white">
              {{ locale === 'ar' ? 'لأجهزة آيفون وآيباد (سفاري):' : 'For iPhone & iPad (Safari):' }}
            </p>
            <ol class="list-inside list-decimal space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <li class="flex items-center gap-2">
                <Share class="h-4 w-4 shrink-0 text-gold-500" />
                <span>{{ locale === 'ar' ? 'اضغط على أيقونة المشاركة أسفل الشاشة' : 'Tap the Share icon at the bottom of Safari' }}</span>
              </li>
              <li>{{ locale === 'ar' ? 'اختر "إضافة إلى الشاشة الرئيسية" (Add to Home Screen)' : 'Select "Add to Home Screen"' }}</li>
              <li>{{ locale === 'ar' ? 'اضغط "إضافة" وسيظهر التطبيق على شاشتك' : 'Tap "Add" to install the app' }}</li>
            </ol>
          </template>
          <template v-else>
            <p class="font-bold text-navy-900 dark:text-white">
              {{ locale === 'ar' ? 'لأجهزة أندرويد والكمبيوتر (كروم / إيدج):' : 'For Android & Desktop (Chrome / Edge):' }}
            </p>
            <ol class="list-inside list-decimal space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <li class="flex items-center gap-2">
                <Download class="h-4 w-4 shrink-0 text-gold-500" />
                <span>{{ locale === 'ar' ? 'افتح قائمة المتصفح (⋮) أو أيقونة التثبيت في شريط العنوان' : 'Open browser menu (⋮) or click the Install icon in address bar' }}</span>
              </li>
              <li>{{ locale === 'ar' ? 'اختر "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية"' : 'Choose "Install App" or "Add to Home Screen"' }}</li>
            </ol>
          </template>
        </div>

        <button
          type="button"
          class="gold-btn mt-5 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-extrabold"
          @click="showGuideModal = false"
        >
          <Smartphone class="h-4 w-4" />
          <span>{{ locale === 'ar' ? 'فهمت' : 'Got it' }}</span>
        </button>
      </div>
    </div>
  </Transition>
</template>
