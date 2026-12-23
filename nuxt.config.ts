import { resolve } from 'node:path'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  future: {
    compatibilityVersion: 4
  },
  devtools: { enabled: false },
  vite: {
    resolve: {
      alias: {
        [resolve(process.cwd(), 'node_modules/nuxt/node_modules/unctx/dist/index.mjs').replace(/\\/g, '/')]: 'unctx'
      }
    }
  },
  modules: [
    '@nuxtjs/tailwindcss',
    '@nuxtjs/i18n'
  ],
  css: [
    'aos/dist/aos.css',
    '~/assets/css/main.css'
  ],
  i18n: {
    strategy: 'no_prefix',
    defaultLocale: 'ar',
    detectBrowserLanguage: false,
    bundle: {
      optimizeTranslationDirective: false
    },
    locales: [
      { code: 'ar', name: 'العربية', dir: 'rtl', file: 'ar.ts' },
      { code: 'en', name: 'English', dir: 'ltr', file: 'en.ts' }
    ],
    langDir: 'locales'
  },
  runtimeConfig: {
    supabaseUrl: process.env.SUPABASE_URL || '',
    supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY || process.env.SUPABASE_ANON_KEY || '',
    cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',
    cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || '',
    adminUsername: process.env.ADMIN_USERNAME || 'admin',
    adminPassword: process.env.ADMIN_PASSWORD || 'safarna2026',
    admin2Username: process.env.ADMIN2_USERNAME || 'admin2',
    admin2Password: process.env.ADMIN2_PASSWORD || 'admin2123456',
    smtpHost: process.env.SMTP_HOST || 'smtp.gmail.com',
    smtpPort: Number(process.env.SMTP_PORT || 587),
    smtpSecure: process.env.SMTP_SECURE === 'true',
    smtpUser: process.env.SMTP_USER || '',
    smtpPass: process.env.SMTP_PASS || '',
    bookingReceiverEmail: process.env.BOOKING_RECEIVER_EMAIL || '',
    public: {
      appName: process.env.NUXT_PUBLIC_APP_NAME || 'سفرنا للنقل السياحي',
      contactPhone: process.env.NUXT_PUBLIC_CONTACT_PHONE || '01212403884',
      contactWhatsApp: process.env.NUXT_PUBLIC_CONTACT_WHATSAPP || '201212403884',
      facebookUrl: process.env.NUXT_PUBLIC_FACEBOOK_URL || 'https://www.facebook.com/share/1Hr1VmMPCA/'
    }
  },
  app: {
    head: {
      title: 'سفرنا للنقل السياحي | Safarna Transportation',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, maximum-scale=5' },
        { name: 'description', content: 'شركة سفرنا للنقل السياحي ونقل الموظفين - تعاقدات الشركات والمصانع ورحلات VIP لجميع محافظات مصر' },
        { name: 'theme-color', content: '#09090B' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
        { name: 'apple-mobile-web-app-title', content: 'سفرنا' },
        { name: 'google-site-verification', content: 'zeFbhKuYGttQ-G5DVy8qp039pNjTlMGn3qnrNSuiigE' }
      ],
      link: [
        { rel: 'manifest', href: '/manifest.json', key: 'pwa-manifest' },
        { rel: 'icon', type: 'image/png', href: '/favicon.png' },
        { rel: 'apple-touch-icon', sizes: '192x192', href: '/icon-192.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700;800&display=swap'
        }
      ],
      script: [
        {
          innerHTML: `
            (function() {
              window.__safarna_pwa_prompt = null;
              window.addEventListener('beforeinstallprompt', function(e) {
                e.preventDefault();
                window.__safarna_pwa_prompt = e;
                window.dispatchEvent(new CustomEvent('safarna:prompt-ready'));
              });
              if ('serviceWorker' in navigator) {
                navigator.serviceWorker.register('/sw.js').catch(function() {});
              }
            })();
          `,
          type: 'text/javascript'
        }
      ]
    }
  }
})
