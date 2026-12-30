<script setup lang="ts">
import { CheckCircle2, MessageSquareQuote, Star } from 'lucide-vue-next'

const { locale } = useI18n()

const highlights = computed(() =>
  locale.value === 'ar'
    ? [
        'التزام تام بمواعيد الورديات وخطوط السير اليومية',
        'أسطول نظيف ومكيف يضمن راحة الموظفين واستقرار الحضور',
        'متابعة مستمرة وحل سريع ومرن لأي طارئ تشغيلي'
      ]
    : [
        'Strict adherence to daily shift schedules and routes',
        'Clean, air-conditioned fleet ensuring comfortable employee commutes',
        'Continuous follow-up and rapid, flexible operational support'
      ]
)
</script>

<template>
  <section id="testimonials" class="relative overflow-hidden bg-white py-20 dark:bg-navy-950 sm:py-24">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="grid items-center gap-12 lg:grid-cols-12">
        <!-- Text & Trust Highlights -->
        <div class="lg:col-span-6" data-aos="fade-up">
          <span class="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/10 px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-gold-600 dark:border-gold-400/35 dark:text-gold-300">
            <MessageSquareQuote class="h-3.5 w-3.5" />
            {{ locale === 'ar' ? 'آراء عملائنا' : 'CLIENT TESTIMONIALS' }}
          </span>

          <h2 class="mt-4 text-3xl font-black leading-tight text-navy-900 dark:text-white sm:text-4xl lg:text-5xl">
            {{
              locale === 'ar'
                ? 'ماذا يقول عملاؤنا عن خدمات النقل وتنظيم الورديات؟'
                : 'What Our Clients Say About Our Shuttle & Shift Management'
            }}
          </h2>

          <p class="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {{
              locale === 'ar'
                ? 'انطباعات حقيقية من مديري التشغيل والموارد البشرية في الشركات والمصانع المتعاقدة مع سفرنا للنقل السياحي.'
                : 'Real feedback from operations and HR managers at companies and factories contracted with Safarna Transportation.'
            }}
          </p>

          <div class="mt-6 flex items-center gap-1.5">
            <Star v-for="i in 5" :key="i" class="h-5 w-5 fill-amber-400 text-amber-400" />
            <span class="ms-2 text-xs font-extrabold text-navy-900 dark:text-slate-200 sm:text-sm">
              {{ locale === 'ar' ? 'تقييم متميز في الالتزام وجودة الأسطول' : 'Top-rated for punctuality & fleet quality' }}
            </span>
          </div>

          <ul class="mt-6 space-y-3">
            <li
              v-for="(item, idx) in highlights"
              :key="idx"
              class="flex items-start gap-3 text-sm font-semibold text-slate-700 dark:text-slate-200 sm:text-base"
            >
              <CheckCircle2 class="mt-0.5 h-5 w-5 shrink-0 text-gold-500" />
              <span>{{ item }}</span>
            </li>
          </ul>

          <div class="mt-8">
            <a
              href="#booking"
              class="gold-btn inline-flex items-center justify-center rounded-xl px-7 py-3.5 text-sm font-extrabold"
            >
              {{ locale === 'ar' ? 'اطلب تعاقد نقل موظفين لشركتك' : 'Request a Corporate Shuttle Quote' }}
            </a>
          </div>
        </div>

        <!-- Testimonials Image Card -->
        <div class="lg:col-span-6" data-aos="zoom-in" data-aos-delay="100">
          <div class="glass-card-3d mx-auto max-w-lg overflow-hidden rounded-3xl p-2 sm:p-3">
            <img
              src="/images/safarna-testimonials.jpg"
              :alt="
                locale === 'ar'
                  ? 'آراء عملاء شركة سفرنا في خدمات نقل الموظفين وتنظيم الورديات والالتزام بالمواعيد ونظافة السيارات'
                  : 'Safarna client testimonials on employee transportation, shift scheduling, punctuality, and vehicle cleanliness'
              "
              class="h-auto w-full rounded-2xl object-contain shadow-lg"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
