<script setup lang="ts">
import { Check, Copy, ExternalLink, Share, Smartphone, X } from 'lucide-vue-next'

const { showGuideModal, isIos, isAndroid, openInChrome } = usePwaInstall()
const { locale } = useI18n()
const copied = ref(false)

const copyLink = async () => {
  if (!import.meta.client) return
  await navigator.clipboard.writeText(window.location.href)
  copied.value = true
  setTimeout(() => {
    copied.value = false
  }, 2000)
}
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
                {{ locale === 'ar' ? 'تثبيت تطبيق سفرنا' : 'Install Safarna App' }}
              </h3>
              <p class="text-xs text-slate-500 dark:text-slate-400">
                {{ locale === 'ar' ? 'تثبيت مباشر وسريع على هاتفك' : 'Direct & fast installation' }}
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
              {{ locale === 'ar' ? 'على أجهزة آيفون:' : 'On iPhone / iPad:' }}
            </p>
            <p class="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <Share class="h-4 w-4 shrink-0 text-gold-500" />
              <span>{{ locale === 'ar' ? 'اضغط على زر المشاركة ثم اختر "إضافة إلى الشاشة الرئيسية".' : 'Tap Share then "Add to Home Screen".' }}</span>
            </p>
          </template>
          <template v-else-if="isAndroid">
            <p class="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {{ locale === 'ar'
                ? 'المتصفح الداخلي الحالي لا يدعم نافذة التثبيت المباشر. اضغط الزر بالأسفل لفتح الصفحة في المتصفح وتثبيت التطبيق بضغطة واحدة:'
                : 'This in-app browser restricts direct installation. Tap below to open in Chrome for 1-tap direct install:' }}
            </p>
            <button
              type="button"
              class="gold-btn flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-extrabold"
              @click="openInChrome"
            >
              <ExternalLink class="h-4 w-4" />
              <span>{{ locale === 'ar' ? 'فتح للتثبيت المباشر' : 'Open for Direct Install' }}</span>
            </button>
          </template>
          <template v-else>
            <p class="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {{ locale === 'ar'
                ? 'اضغط على أيقونة التثبيت في شريط العنوان أعلى المتصفح لتثبيت التطبيق مباشرة.'
                : 'Click the Install icon in the browser address bar to install directly.' }}
            </p>
          </template>
        </div>

        <div class="mt-4 flex gap-2">
          <button
            type="button"
            class="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white py-2.5 text-xs font-bold text-navy-900 dark:border-slate-700 dark:bg-navy-900 dark:text-slate-200"
            @click="copyLink"
          >
            <Check v-if="copied" class="h-4 w-4 text-emerald-500" />
            <Copy v-else class="h-4 w-4" />
            <span>{{ copied ? (locale === 'ar' ? 'تم نسخ الرابط' : 'Link Copied') : (locale === 'ar' ? 'نسخ رابط التطبيق' : 'Copy App Link') }}</span>
          </button>
          <button
            type="button"
            class="flex items-center justify-center gap-1.5 rounded-xl bg-slate-200 px-4 py-2.5 text-xs font-bold text-navy-900 dark:bg-navy-800 dark:text-slate-200"
            @click="showGuideModal = false"
          >
            <Smartphone class="h-4 w-4" />
            <span>{{ locale === 'ar' ? 'إغلاق' : 'Close' }}</span>
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>
