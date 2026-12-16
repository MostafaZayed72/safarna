<script setup lang="ts">
import { Award, Building2 } from 'lucide-vue-next'

const { locale } = useI18n()
</script>

<template>
  <section id="partners" class="relative overflow-hidden bg-slate-100/70 py-20 dark:bg-navy-900/40 sm:py-24">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="mx-auto max-w-3xl text-center" data-aos="fade-up">
        <span class="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-white px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-gold-600 shadow-sm dark:border-gold-400/35 dark:bg-navy-800/80 dark:text-gold-300">
          <Award class="h-3.5 w-3.5" />
          {{ locale === 'ar' ? 'شركاؤنا في النجاح' : 'OUR CONTRACTED PARTNERS' }}
        </span>
        <h2 class="mt-4 text-3xl font-black text-navy-900 dark:text-white sm:text-4xl lg:text-5xl">
          {{ locale === 'ar' ? 'شركات ومؤسسات كبرى تثق في سفرنا' : 'Trusted by Leading Companies & Institutions' }}
        </h2>
        <p class="mt-4 text-base text-slate-600 dark:text-slate-300">
          {{
            locale === 'ar'
              ? 'نفخر بتعاقداتنا المستمرة مع كبرى البنوك والمستشفيات والشركات والمؤسسات في مصر لتقديم خدمات نقل الموظفين والرحلات بأعلى معايير الالتزام والأمان.'
              : 'We are proud of our ongoing transportation contracts with top banks, hospitals, corporations, and institutions across Egypt.'
          }}
        </p>
      </div>

      <div class="mt-12" data-aos="zoom-in" data-aos-delay="100">
        <div class="glass-card-3d mx-auto max-w-5xl overflow-hidden rounded-3xl p-2 sm:p-3">
          <img
            src="/images/safarna-partners.jpg"
            :alt="
              locale === 'ar'
                ? 'شركاء شركة سفرنا للنقل والخدمات اللوجستية: البنك الأهلي المصري، النادي الأهلي المصري، المستشفى السعودي الألماني، شركة مياه القاهرة، Barwil Egytrans، شركة أبفي للأدوية، منظمة أطباء العالم، Augustus Egypt Media، SMOOCHY، SAS'
                : 'Safarna Transportation Contracted Partners: National Bank of Egypt, Al Ahly SC, Saudi German Hospital, Cairo Water Company, Barwil Egytrans, AbbVie, Médecins du Monde, Augustus Egypt Media, SMOOCHY, SAS'
            "
            class="h-auto w-full rounded-2xl object-contain shadow-lg"
            loading="lazy"
          />
        </div>

        <div class="mt-6 flex items-center justify-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-400 sm:text-sm">
          <Building2 class="h-4 w-4 text-gold-500" />
          <span>
            {{
              locale === 'ar'
                ? 'عقود نقل موظفين ولوجستيات معتمدة للشركات والمصانع والهيئات'
                : 'Certified corporate employee shuttle & logistics contracts'
            }}
          </span>
        </div>
      </div>
    </div>
  </section>
</template>
