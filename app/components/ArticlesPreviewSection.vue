<script setup lang="ts">
import { ArrowLeft, ArrowRight, BookOpen, Calendar, Clock } from 'lucide-vue-next'
import type { ArticleRecord } from '../../server/data/articles'

const { locale } = useI18n()
const { data } = await useFetch<{ articles: ArticleRecord[] }>('/api/articles')
const articles = computed(() => (data.value?.articles || []).slice(0, 3))
const lang = computed(() => (locale.value === 'en' ? 'en' : 'ar'))

const formatDate = (iso: string) => {
  return new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-EG' : 'en-US', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(new Date(iso))
}
</script>

<template>
  <section
    v-if="articles.length"
    id="articles"
    class="relative py-20 sm:py-24"
  >
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <span class="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-4 py-1.5 text-xs font-extrabold text-gold-600 dark:text-gold-400">
            <BookOpen class="h-3.5 w-3.5" />
            {{ locale === 'ar' ? 'مدونة سفرنا للنقل السياحي' : 'SAFARNA BLOG & GUIDES' }}
          </span>
          <h2 class="mt-3 text-3xl font-black text-navy-900 dark:text-white sm:text-4xl">
            {{ locale === 'ar' ? 'أحدث المقالات وأدلة السفر والتعاقدات' : 'Latest Transport & Travel Guides' }}
          </h2>
        </div>

        <NuxtLink
          to="/articles"
          class="inline-flex items-center gap-2 rounded-xl border border-gold-500/35 bg-white px-5 py-2.5 text-xs font-extrabold text-navy-900 shadow-sm transition hover:border-gold-500 hover:text-gold-600 dark:bg-navy-900 dark:text-white dark:hover:text-gold-400 sm:text-sm"
        >
          <span>{{ locale === 'ar' ? 'عرض جميع المقالات' : 'View All Articles' }}</span>
          <ArrowLeft v-if="locale === 'ar'" class="h-4 w-4" />
          <ArrowRight v-else class="h-4 w-4" />
        </NuxtLink>
      </div>

      <div class="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        <article
          v-for="art in articles"
          :key="art.id"
          class="glass-card-3d group flex flex-col overflow-hidden rounded-3xl transition-all duration-300 hover:-translate-y-1 hover:border-gold-500/50"
        >
          <NuxtLink :to="`/articles/${art.slug}`" class="flex h-full flex-col">
            <div class="relative aspect-[16/10] overflow-hidden">
              <img
                :src="art.image"
                :alt="art.imageAlt[lang]"
                class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
              <span class="absolute top-3 rounded-full bg-gold-500/95 px-3 py-1 text-[11px] font-extrabold text-white shadow ltr:left-3 rtl:right-3">
                {{ art.categoryLabel[lang] }}
              </span>
            </div>

            <div class="flex flex-1 flex-col justify-between p-6">
              <div>
                <div class="flex items-center gap-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <span class="flex items-center gap-1">
                    <Calendar class="h-3.5 w-3.5 text-gold-500" />
                    {{ formatDate(art.publishedAt) }}
                  </span>
                  <span class="flex items-center gap-1">
                    <Clock class="h-3.5 w-3.5 text-gold-500" />
                    {{ art.readingTimeMinutes }} {{ locale === 'ar' ? 'دقائق' : 'min' }}
                  </span>
                </div>

                <h3 class="mt-3 text-lg font-extrabold leading-snug text-navy-900 transition-colors group-hover:text-gold-600 dark:text-white dark:group-hover:text-gold-400">
                  {{ art.title[lang] }}
                </h3>

                <p class="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {{ art.excerpt[lang] }}
                </p>
              </div>

              <div class="mt-6 flex items-center gap-2 text-xs font-extrabold text-gold-600 dark:text-gold-400">
                <span>{{ locale === 'ar' ? 'اقرأ المقال' : 'Read Article' }}</span>
                <ArrowLeft v-if="locale === 'ar'" class="h-4 w-4" />
                <ArrowRight v-else class="h-4 w-4" />
              </div>
            </div>
          </NuxtLink>
        </article>
      </div>
    </div>
  </section>
</template>
