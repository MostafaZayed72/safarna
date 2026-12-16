<script setup lang="ts">
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Lightbulb,
  MessageCircle,
  Tag,
  User
} from 'lucide-vue-next'
import type { ArticleRecord } from '../../../server/data/articles'

interface ApiArticle extends ArticleRecord {
  isPublished: boolean
  status: 'published' | 'scheduled'
}

const route = useRoute()
const { locale } = useI18n()
const config = useRuntimeConfig()
const requestUrl = useRequestURL()
const siteOrigin = `${requestUrl.protocol}//${requestUrl.host}`

const slug = computed(() => String(route.params.slug || ''))
const isPreview = computed(() => route.query.preview === 'true')

const { data, error } = await useFetch<{ article: ApiArticle; related: ArticleRecord[] }>(
  () => `/api/articles/${slug.value}`,
  {
    query: isPreview.value ? { preview: 'true' } : undefined
  }
)

if (error.value || !data.value?.article) {
  throw createError({
    statusCode: 404,
    statusMessage: locale.value === 'ar' ? 'المقال غير موجود أو لم يحن موعد نشره بعد' : 'Article not found',
    fatal: true
  })
}

const article = computed(() => data.value!.article)
const related = computed(() => data.value?.related || [])
const lang = computed(() => (locale.value === 'en' ? 'en' : 'ar'))

const openFaqIndex = ref<number | null>(0)
const toggleFaq = (idx: number) => {
  openFaqIndex.value = openFaqIndex.value === idx ? null : idx
}

const formatDate = (iso: string) => {
  return new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-EG' : 'en-US', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(new Date(iso))
}

const whatsappNumber = computed(() => config.public.contactWhatsApp || '201212403884')

useSeoMeta({
  title: () => article.value.seoTitle[lang.value],
  description: () => article.value.seoDescription[lang.value],
  keywords: () => article.value.keywords[lang.value].join(', '),
  ogTitle: () => article.value.seoTitle[lang.value],
  ogDescription: () => article.value.seoDescription[lang.value],
  ogType: 'article',
  ogUrl: () => `${siteOrigin}/articles/${article.value.slug}`,
  ogImage: () => `${siteOrigin}${article.value.image}`,
  ogImageSecureUrl: () => `${siteOrigin}${article.value.image}`,
  ogImageType: 'image/jpeg',
  ogImageWidth: 1200,
  ogImageHeight: 675,
  ogImageAlt: () => article.value.imageAlt[lang.value],
  articlePublishedTime: () => article.value.publishedAt,
  twitterCard: 'summary_large_image',
  twitterTitle: () => article.value.seoTitle[lang.value],
  twitterDescription: () => article.value.seoDescription[lang.value],
  twitterImage: () => `${siteOrigin}${article.value.image}`
})

useHead({
  link: [
    { rel: 'canonical', href: () => `${siteOrigin}/articles/${article.value.slug}` }
  ],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: () =>
        JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: article.value.title[lang.value],
          description: article.value.seoDescription[lang.value],
          image: [`${siteOrigin}${article.value.image}`],
          datePublished: article.value.publishedAt,
          dateModified: article.value.publishedAt,
          inLanguage: locale.value,
          keywords: article.value.keywords[lang.value].join(', '),
          author: {
            '@type': 'Organization',
            name: locale.value === 'ar' ? 'سفرنا للنقل السياحي' : 'Safarna Transportation',
            url: siteOrigin
          },
          publisher: {
            '@type': 'Organization',
            name: locale.value === 'ar' ? 'سفرنا للنقل السياحي' : 'Safarna Transportation',
            logo: {
              '@type': 'ImageObject',
              url: `${siteOrigin}/images/safarna-logo.png`
            }
          },
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': `${siteOrigin}/articles/${article.value.slug}`
          }
        })
    },
    {
      type: 'application/ld+json',
      innerHTML: () =>
        JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: locale.value === 'ar' ? 'الرئيسية' : 'Home',
              item: siteOrigin
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: locale.value === 'ar' ? 'المقالات' : 'Articles',
              item: `${siteOrigin}/articles`
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: article.value.title[lang.value],
              item: `${siteOrigin}/articles/${article.value.slug}`
            }
          ]
        })
    },
    {
      type: 'application/ld+json',
      innerHTML: () =>
        JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: article.value.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question[lang.value],
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer[lang.value]
            }
          }))
        })
    }
  ]
})
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-navy-900 dark:bg-navy-950 dark:text-slate-100">
    <Navbar />

    <main class="pt-28 pb-20">
      <!-- Preview Banner if scheduled -->
      <div
        v-if="!article.isPublished"
        class="mx-auto mb-6 max-w-4xl px-4 sm:px-6"
      >
        <div class="rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-center text-xs font-extrabold text-amber-700 dark:text-amber-300">
          {{
            locale === 'ar'
              ? `معاينة إدارية: هذا المقال مجدول للنشر تلقائياً في ${formatDate(article.publishedAt)}`
              : `Admin Preview: This article is scheduled to publish automatically on ${formatDate(article.publishedAt)}`
          }}
        </div>
      </div>

      <article class="mx-auto max-w-4xl px-4 sm:px-6">
        <!-- Breadcrumb -->
        <nav aria-label="Breadcrumb" class="mb-6 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <NuxtLink to="/" class="hover:text-gold-500">{{ locale === 'ar' ? 'الرئيسية' : 'Home' }}</NuxtLink>
          <span>/</span>
          <NuxtLink to="/articles" class="hover:text-gold-500">{{ locale === 'ar' ? 'المقالات' : 'Articles' }}</NuxtLink>
          <span>/</span>
          <span class="truncate text-navy-900 dark:text-slate-200">{{ article.categoryLabel[lang] }}</span>
        </nav>

        <!-- Header -->
        <header>
          <span class="inline-block rounded-full border border-gold-500/30 bg-gold-500/10 px-3.5 py-1 text-xs font-extrabold text-gold-600 dark:text-gold-400">
            {{ article.categoryLabel[lang] }}
          </span>

          <h1 class="mt-4 text-3xl font-black leading-tight text-navy-900 dark:text-white sm:text-4xl lg:text-5xl">
            {{ article.title[lang] }}
          </h1>

          <p class="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            {{ article.excerpt[lang] }}
          </p>

          <div class="mt-6 flex flex-wrap items-center gap-5 border-y border-slate-200 py-4 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:text-slate-400">
            <span class="flex items-center gap-1.5">
              <User class="h-4 w-4 text-gold-500" />
              {{ article.author[lang] }}
            </span>
            <span class="flex items-center gap-1.5">
              <Calendar class="h-4 w-4 text-gold-500" />
              <time :datetime="article.publishedAt">{{ formatDate(article.publishedAt) }}</time>
            </span>
            <span class="flex items-center gap-1.5">
              <Clock class="h-4 w-4 text-gold-500" />
              {{ article.readingTimeMinutes }} {{ locale === 'ar' ? 'دقائق قراءة' : 'min read' }}
            </span>
          </div>
        </header>

        <!-- Cover Image -->
        <figure class="mt-8 overflow-hidden rounded-3xl border border-gold-500/20 shadow-2xl">
          <img
            :src="article.image"
            :alt="article.imageAlt[lang]"
            class="aspect-[16/9] w-full object-cover"
          />
          <figcaption class="bg-white/90 px-4 py-2.5 text-center text-xs font-medium text-slate-500 dark:bg-navy-900/90 dark:text-slate-400">
            {{ article.imageAlt[lang] }}
          </figcaption>
        </figure>

        <!-- Table of Contents -->
        <div class="glass-panel mt-8 rounded-2xl p-5 sm:p-6">
          <h2 class="text-sm font-extrabold text-navy-900 dark:text-white">
            {{ locale === 'ar' ? 'محتويات المقال' : 'In This Article' }}
          </h2>
          <ul class="mt-3 grid gap-2 sm:grid-cols-2">
            <li v-for="(sec, i) in article.sections" :key="sec.id">
              <a
                :href="`#${sec.id}`"
                class="flex items-center gap-2 text-xs font-semibold text-slate-700 transition hover:text-gold-500 dark:text-slate-300 dark:hover:text-gold-400 sm:text-sm"
              >
                <span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-gold-500/15 text-[11px] font-extrabold text-gold-600 dark:text-gold-400">
                  {{ i + 1 }}
                </span>
                <span class="line-clamp-1">{{ sec.heading[lang] }}</span>
              </a>
            </li>
          </ul>
        </div>

        <!-- Article Body Sections -->
        <div class="mt-10 space-y-10">
          <section
            v-for="sec in article.sections"
            :id="sec.id"
            :key="sec.id"
            class="scroll-mt-28 space-y-4"
          >
            <h2 class="text-2xl font-black text-navy-900 dark:text-white sm:text-3xl">
              {{ sec.heading[lang] }}
            </h2>

            <p
              v-for="(p, idx) in sec.paragraphs[lang]"
              :key="idx"
              class="text-base leading-8 text-slate-700 dark:text-slate-300 sm:text-lg"
            >
              {{ p }}
            </p>

            <ul v-if="sec.bullets && sec.bullets[lang]?.length" class="mt-4 space-y-3">
              <li
                v-for="(b, bIdx) in sec.bullets[lang]"
                :key="bIdx"
                class="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 text-sm leading-relaxed text-slate-700 shadow-sm dark:border-slate-800 dark:bg-navy-900/70 dark:text-slate-200 sm:text-base"
              >
                <CheckCircle2 class="mt-0.5 h-5 w-5 shrink-0 text-gold-500" />
                <span>{{ b }}</span>
              </li>
            </ul>

            <div
              v-if="sec.tip"
              class="mt-5 flex items-start gap-3 rounded-2xl border border-gold-500/30 bg-gold-500/10 p-5 text-sm font-semibold leading-relaxed text-navy-900 dark:text-slate-100"
            >
              <Lightbulb class="mt-0.5 h-5 w-5 shrink-0 text-gold-500" />
              <p>{{ sec.tip[lang] }}</p>
            </div>
          </section>
        </div>

        <!-- FAQ Accordion (SEO Rich Snippet) -->
        <section v-if="article.faqs.length" class="mt-14 border-t border-slate-200 pt-10 dark:border-slate-800">
          <h2 class="text-2xl font-black text-navy-900 dark:text-white">
            {{ locale === 'ar' ? 'الأسئلة الشائعة' : 'Frequently Asked Questions' }}
          </h2>
          <div class="mt-5 space-y-3">
            <div
              v-for="(faq, idx) in article.faqs"
              :key="idx"
              class="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-navy-900/80"
            >
              <button
                type="button"
                class="flex w-full items-center justify-between gap-4 p-5 text-start font-extrabold text-navy-900 dark:text-white"
                @click="toggleFaq(idx)"
              >
                <span>{{ faq.question[lang] }}</span>
                <ChevronDown
                  :class="[
                    'h-5 w-5 shrink-0 text-gold-500 transition-transform duration-300',
                    openFaqIndex === idx ? 'rotate-180' : ''
                  ]"
                />
              </button>
              <div
                v-show="openFaqIndex === idx"
                class="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300 sm:text-base"
              >
                {{ faq.answer[lang] }}
              </div>
            </div>
          </div>
        </section>

        <!-- Keywords / Tags -->
        <div class="mt-10 flex flex-wrap items-center gap-2">
          <span
            v-for="kw in article.keywords[lang]"
            :key="kw"
            class="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 dark:border-slate-800 dark:bg-navy-900 dark:text-slate-300"
          >
            <Tag class="h-3.5 w-3.5 text-gold-500" />
            {{ kw }}
          </span>
        </div>

        <!-- Booking CTA Banner -->
        <div class="glass-card-3d mt-12 rounded-3xl p-6 text-center sm:p-10">
          <h2 class="text-2xl font-black text-navy-900 dark:text-white sm:text-3xl">
            {{
              locale === 'ar'
                ? 'هل تبحث عن شركة نقل موظفين أو رحلة VIP في مصر؟'
                : 'Ready to Book Your Trip or Corporate Shuttle?'
            }}
          </h2>
          <p class="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            {{
              locale === 'ar'
                ? 'احجز مركبتك الآن أونلاين أو تواصل مع فريق سفرنا عبر واتساب للحصول على عرض سعر فوري لجميع المحافظات.'
                : 'Reserve your vehicle online in seconds or chat with Safarna on WhatsApp for an instant quote across all governorates.'
            }}
          </p>
          <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
            <NuxtLink
              to="/#booking"
              class="gold-btn rounded-xl px-6 py-3 text-sm font-extrabold"
            >
              {{ locale === 'ar' ? 'احجز رحلتك الآن' : 'Book Your Trip Now' }}
            </NuxtLink>
            <a
              :href="`https://wa.me/${whatsappNumber}`"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-6 py-3 text-sm font-extrabold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-400"
            >
              <MessageCircle class="h-4 w-4" />
              <span>{{ locale === 'ar' ? 'تواصل واتساب' : 'WhatsApp Us' }}</span>
            </a>
          </div>
        </div>

        <!-- Related Articles -->
        <section v-if="related.length" class="mt-14">
          <h2 class="text-xl font-black text-navy-900 dark:text-white">
            {{ locale === 'ar' ? 'مقالات ذات صلة' : 'Related Articles' }}
          </h2>
          <div class="mt-5 grid gap-6 sm:grid-cols-2">
            <NuxtLink
              v-for="rel in related"
              :key="rel.id"
              :to="`/articles/${rel.slug}`"
              class="glass-card-3d group flex flex-col overflow-hidden rounded-2xl transition hover:border-gold-500/50"
            >
              <img
                :src="rel.image"
                :alt="rel.imageAlt[lang]"
                class="aspect-[16/9] w-full object-cover transition duration-500 group-hover:scale-105"
                loading="lazy"
              />
              <div class="p-5">
                <h3 class="text-base font-extrabold text-navy-900 group-hover:text-gold-500 dark:text-white">
                  {{ rel.title[lang] }}
                </h3>
                <div class="mt-3 flex items-center gap-1.5 text-xs font-extrabold text-gold-600 dark:text-gold-400">
                  <span>{{ locale === 'ar' ? 'اقرأ المقال' : 'Read Article' }}</span>
                  <ArrowLeft v-if="locale === 'ar'" class="h-3.5 w-3.5" />
                  <ArrowRight v-else class="h-3.5 w-3.5" />
                </div>
              </div>
            </NuxtLink>
          </div>
        </section>
      </article>
    </main>

    <Footer />
    <FloatingWhatsApp />
    <ScrollToTop />
  </div>
</template>
