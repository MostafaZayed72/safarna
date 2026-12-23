<script setup lang="ts">
import { ArrowLeft, ArrowRight, BookOpen, Calendar, Clock, Search, Sparkles, Tag } from 'lucide-vue-next'
import type { ArticleRecord } from '../../../server/data/articles'

interface ApiArticle extends ArticleRecord {
  isPublished: boolean
  status: 'published' | 'scheduled'
}

const { locale } = useI18n()
const requestUrl = useRequestURL()
const siteOrigin = `${requestUrl.protocol}//${requestUrl.host}`

const { data } = await useFetch<{ articles: ApiArticle[]; totalPublished: number }>('/api/articles')

const selectedCategory = ref<'all' | 'corporate' | 'vip' | 'fleet'>('all')
const searchQuery = ref('')
const currentPage = ref(1)
const pageSize = 6

watch([selectedCategory, searchQuery], () => {
  currentPage.value = 1
})

const articles = computed(() => data.value?.articles || [])

const filteredArticles = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return articles.value.filter((a) => {
    const matchesCategory = selectedCategory.value === 'all' || a.category === selectedCategory.value
    if (!matchesCategory) return false
    if (!q) return true
    const lang = locale.value === 'en' ? 'en' : 'ar'
    return (
      a.title[lang].toLowerCase().includes(q) ||
      a.excerpt[lang].toLowerCase().includes(q) ||
      a.keywords[lang].some((kw) => kw.toLowerCase().includes(q))
    )
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredArticles.value.length / pageSize)))

const paginatedArticles = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredArticles.value.slice(start, start + pageSize)
})

const featuredArticle = computed(() => (currentPage.value === 1 ? paginatedArticles.value[0] || null : null))
const remainingArticles = computed(() =>
  currentPage.value === 1 ? paginatedArticles.value.slice(1) : paginatedArticles.value
)

const goToPage = (page: number) => {
  if (page < 1 || page > totalPages.value) return
  currentPage.value = page
  if (import.meta.client) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

const categories = computed(() => [
  { id: 'all' as const, label: locale.value === 'ar' ? 'جميع المقالات' : 'All Articles' },
  { id: 'corporate' as const, label: locale.value === 'ar' ? 'نقل الموظفين والشركات' : 'Corporate Shuttles' },
  { id: 'vip' as const, label: locale.value === 'ar' ? 'رحلات VIP وليموزين' : 'VIP & Limousine' },
  { id: 'fleet' as const, label: locale.value === 'ar' ? 'الأسطول والرحلات السياحية' : 'Fleet & Tourism' }
])

const formatDate = (iso: string) => {
  return new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-EG' : 'en-US', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(new Date(iso))
}

const lang = computed(() => (locale.value === 'en' ? 'en' : 'ar'))

useSeoMeta({
  title: () =>
    locale.value === 'ar'
      ? 'مقالات وأدلة النقل السياحي ونقل الموظفين في مصر | سفرنا'
      : 'Egypt Corporate Shuttle & VIP Transport Guides | Safarna Blog',
  description: () =>
    locale.value === 'ar'
      ? 'اكتشف أحدث المقالات والأدلة الاحترافية حول تعاقدات نقل الموظفين للشركات والمصانع، خدمة ليموزين مطار القاهرة VIP، ومقارنة أتوبيسات الرحلات السياحية في مصر.'
      : 'Explore expert guides on corporate employee shuttle contracts, Cairo Airport VIP limousine transfers, and tourist bus rentals across Egypt.',
  keywords: () =>
    locale.value === 'ar'
      ? 'مقالات سفرنا, شركة نقل موظفين, ليموزين مطار القاهرة, تأجير أتوبيسات سياحية, نقل موظفين شركات, هاي إيس بالسائق, كوستر رحلات'
      : 'Safarna blog, employee shuttle Egypt, Cairo airport limousine, tourist bus rental Egypt, HiAce rental Cairo',
  ogTitle: () =>
    locale.value === 'ar'
      ? 'مدونة سفرنا للنقل السياحي ونقل الموظفين'
      : 'Safarna Transportation Blog & Guides',
  ogDescription: () =>
    locale.value === 'ar'
      ? 'أدلة عملية ونصائح احترافية لتعاقدات الشركات، ليموزين المطارات، والرحلات السياحية في مصر.'
      : 'Practical guides for corporate shuttle contracts, VIP airport transfers, and group travel in Egypt.',
  ogType: 'website',
  ogUrl: `${siteOrigin}/articles`,
  ogImage: () =>
    featuredArticle.value ? `${siteOrigin}${featuredArticle.value.image}` : `${siteOrigin}/images/articles/employee-shuttle-contracts-egypt.jpg`,
  ogImageSecureUrl: () =>
    featuredArticle.value ? `${siteOrigin}${featuredArticle.value.image}` : `${siteOrigin}/images/articles/employee-shuttle-contracts-egypt.jpg`,
  ogImageType: 'image/jpeg',
  ogImageWidth: 1200,
  ogImageHeight: 675,
  twitterCard: 'summary_large_image'
})

useHead({
  link: [{ rel: 'canonical', href: `${siteOrigin}/articles` }],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: () =>
        JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: locale.value === 'ar' ? 'مقالات سفرنا للنقل السياحي' : 'Safarna Transportation Articles',
          url: `${siteOrigin}/articles`,
          inLanguage: locale.value,
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: articles.value.map((art, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              url: `${siteOrigin}/articles/${art.slug}`,
              name: art.title[lang.value]
            }))
          }
        })
    }
  ]
})
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-navy-900 dark:bg-navy-950 dark:text-slate-100">
    <Navbar />

    <main class="pt-28 pb-20">
      <!-- Hero Banner -->
      <section class="relative overflow-hidden border-b border-gold-500/15 bg-gradient-to-b from-white via-slate-50 to-slate-100 py-14 dark:from-navy-900 dark:via-navy-950 dark:to-navy-950">
        <div class="pointer-events-none absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-gold-500/10 blur-3xl" />
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div class="mx-auto max-w-3xl text-center">
            <span class="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-4 py-1.5 text-xs font-extrabold text-gold-600 dark:text-gold-400">
              <Sparkles class="h-3.5 w-3.5" />
              {{ locale === 'ar' ? 'مدونة وأدلة سفرنا للنقل السياحي' : 'SAFARNA INSIGHTS & GUIDES' }}
            </span>
            <h1 class="mt-4 text-3xl font-black tracking-tight text-navy-900 dark:text-white sm:text-5xl">
              {{ locale === 'ar' ? 'مقالات وأدلة النقل الاحترافي في مصر' : 'Expert Guides on Corporate & Tourist Transport in Egypt' }}
            </h1>
            <p class="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              {{
                locale === 'ar'
                  ? 'دليلك الشامل لتعاقدات نقل الموظفين، خدمات ليموزين مطار القاهرة VIP، واختيار الأتوبيسات السياحية المناسبة لرحلاتك.'
                  : 'Your comprehensive resource for corporate shuttle contracts, Cairo Airport VIP limousines, and tourist bus selection across Egypt.'
              }}
            </p>
          </div>

          <!-- Search & Category Filters -->
          <div class="mx-auto mt-10 flex max-w-4xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div class="flex flex-wrap items-center justify-center gap-2">
              <button
                v-for="cat in categories"
                :key="cat.id"
                type="button"
                :class="[
                  'rounded-xl px-4 py-2 text-xs font-extrabold transition sm:text-sm',
                  selectedCategory === cat.id
                    ? 'gold-btn'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-gold-500/40 dark:border-slate-800 dark:bg-navy-900 dark:text-slate-300'
                ]"
                @click="selectedCategory = cat.id"
              >
                {{ cat.label }}
              </button>
            </div>

            <div class="relative min-w-[240px]">
              <Search class="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 ltr:left-3.5 rtl:right-3.5" />
              <input
                v-model="searchQuery"
                type="text"
                :placeholder="locale === 'ar' ? 'ابحث في المقالات...' : 'Search articles...'"
                class="w-full rounded-xl border border-slate-200 bg-white py-2.5 text-sm text-navy-900 outline-none transition focus:border-gold-500 dark:border-slate-800 dark:bg-navy-900 dark:text-white ltr:pl-10 ltr:pr-4 rtl:pr-10 rtl:pl-4"
              />
            </div>
          </div>
        </div>
      </section>

      <!-- Articles Content -->
      <section class="mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
        <!-- Empty State -->
        <div
          v-if="filteredArticles.length === 0"
          class="glass-card-3d rounded-3xl p-12 text-center"
        >
          <BookOpen class="mx-auto h-12 w-12 text-gold-500" />
          <h2 class="mt-4 text-xl font-extrabold text-navy-900 dark:text-white">
            {{ locale === 'ar' ? 'لا توجد مقالات مطابقة لبحثك حالياً' : 'No matching articles found' }}
          </h2>
          <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {{ locale === 'ar' ? 'جرب البحث بكلمات مفتاحية أخرى أو اختر كل التصنيفات.' : 'Try different keywords or reset category filters.' }}
          </p>
        </div>

        <!-- Featured Article -->
        <article
          v-if="featuredArticle"
          class="glass-card-3d group overflow-hidden rounded-3xl transition-all duration-500 hover:border-gold-500/50"
        >
          <NuxtLink :to="`/articles/${featuredArticle.slug}`" class="grid items-stretch lg:grid-cols-12">
            <div class="relative aspect-[16/10] overflow-hidden lg:col-span-7 lg:aspect-auto lg:min-h-[380px]">
              <img
                :src="featuredArticle.image"
                :alt="featuredArticle.imageAlt[lang]"
                class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-navy-950/60 via-transparent to-transparent lg:hidden" />
              <span class="absolute top-4 rounded-full bg-gold-500 px-3.5 py-1 text-xs font-extrabold text-white shadow-lg ltr:left-4 rtl:right-4">
                {{ featuredArticle.categoryLabel[lang] }}
              </span>
            </div>

            <div class="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5 lg:p-10">
              <div>
                <div class="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <span class="flex items-center gap-1.5">
                    <Calendar class="h-3.5 w-3.5 text-gold-500" />
                    {{ formatDate(featuredArticle.publishedAt) }}
                  </span>
                  <span class="flex items-center gap-1.5">
                    <Clock class="h-3.5 w-3.5 text-gold-500" />
                    {{ featuredArticle.readingTimeMinutes }} {{ locale === 'ar' ? 'دقائق قراءة' : 'min read' }}
                  </span>
                </div>

                <h2 class="mt-4 text-2xl font-black leading-snug text-navy-900 transition-colors group-hover:text-gold-600 dark:text-white dark:group-hover:text-gold-400 sm:text-3xl">
                  {{ featuredArticle.title[lang] }}
                </h2>

                <p class="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                  {{ featuredArticle.excerpt[lang] }}
                </p>

                <div class="mt-5 flex flex-wrap gap-2">
                  <span
                    v-for="kw in featuredArticle.keywords[lang].slice(0, 3)"
                    :key="kw"
                    class="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600 dark:border-slate-700 dark:bg-navy-800 dark:text-slate-300"
                  >
                    <Tag class="h-3 w-3 text-gold-500" />
                    {{ kw }}
                  </span>
                </div>
              </div>

              <div class="mt-8 flex items-center gap-2 text-sm font-extrabold text-gold-600 dark:text-gold-400">
                <span>{{ locale === 'ar' ? 'اقرأ المقال كاملاً' : 'Read Full Article' }}</span>
                <ArrowLeft v-if="locale === 'ar'" class="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                <ArrowRight v-else class="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          </NuxtLink>
        </article>

        <!-- Remaining Articles Grid -->
        <div
          v-if="remainingArticles.length > 0"
          class="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3"
        >
          <article
            v-for="art in remainingArticles"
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
                      {{ art.readingTimeMinutes }} {{ locale === 'ar' ? 'د' : 'min' }}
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
                  <span>{{ locale === 'ar' ? 'اقرأ المزيد' : 'Read More' }}</span>
                  <ArrowLeft v-if="locale === 'ar'" class="h-4 w-4" />
                  <ArrowRight v-else class="h-4 w-4" />
                </div>
              </div>
            </NuxtLink>
          </article>
        </div>

        <!-- Pagination Controls -->
        <div
          v-if="totalPages > 1"
          class="mt-12 flex flex-wrap items-center justify-center gap-2"
        >
          <button
            type="button"
            :disabled="currentPage === 1"
            class="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-extrabold text-navy-900 transition hover:border-gold-500 disabled:opacity-40 dark:border-slate-800 dark:bg-navy-900 dark:text-slate-200"
            @click="goToPage(currentPage - 1)"
          >
            <ArrowRight v-if="locale === 'ar'" class="h-4 w-4" />
            <ArrowLeft v-else class="h-4 w-4" />
            <span>{{ locale === 'ar' ? 'السابق' : 'Prev' }}</span>
          </button>

          <button
            v-for="p in totalPages"
            :key="p"
            type="button"
            :class="[
              'h-10 min-w-[40px] rounded-xl px-3 text-xs font-extrabold transition',
              currentPage === p
                ? 'gold-btn'
                : 'border border-slate-200 bg-white text-navy-900 hover:border-gold-500 dark:border-slate-800 dark:bg-navy-900 dark:text-slate-200'
            ]"
            @click="goToPage(p)"
          >
            {{ p }}
          </button>

          <button
            type="button"
            :disabled="currentPage === totalPages"
            class="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-extrabold text-navy-900 transition hover:border-gold-500 disabled:opacity-40 dark:border-slate-800 dark:bg-navy-900 dark:text-slate-200"
            @click="goToPage(currentPage + 1)"
          >
            <span>{{ locale === 'ar' ? 'التالي' : 'Next' }}</span>
            <ArrowLeft v-if="locale === 'ar'" class="h-4 w-4" />
            <ArrowRight v-else class="h-4 w-4" />
          </button>
        </div>
      </section>
    </main>

    <Footer />
    <FloatingWhatsApp />
    <ScrollToTop />
  </div>
</template>
