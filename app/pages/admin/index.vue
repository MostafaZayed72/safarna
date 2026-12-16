<script setup lang="ts">
import {
  ArrowRight,
  Briefcase,
  Bus,
  CalendarCheck,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  RefreshCw,
  Search,
  Send,
  Settings,
  SlidersHorizontal,
  Trash2,
  Users,
  X
} from 'lucide-vue-next'
import * as XLSX from 'xlsx'

interface Booking {
  id: string
  purpose?: 'employee' | 'trip'
  vehicleType: 'limousine' | 'hiace' | 'coaster' | 'coach50'
  fromGov: string
  toGov: string
  date: string
  time: string
  tripType: 'oneWay' | 'roundTrip'
  customerName: string
  customerPhone: string
  customerEmail?: string
  notes?: string
  estimatedPrice?: number
  driverId?: string | null
  vehicleId?: string | null
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  emailSent?: boolean
  createdAt: string
}

const { t, locale, setLocale } = useI18n()
const { isInstalled, triggerInstall } = usePwaInstall()

useHead({
  title: 'إدارة سفرنا | Safarna Admin',
  link: [
    { rel: 'manifest', href: '/admin-manifest.json', key: 'pwa-manifest' }
  ]
})

const isAuthenticated = ref(false)
const loginForm = reactive({ username: '', password: '' })
const loginError = ref('')
const isLoggingIn = ref(false)

type AdminTab = 'overview' | 'bookings' | 'contracts' | 'vehicles' | 'drivers' | 'gallery' | 'settings'
const activeTab = ref<AdminTab>('overview')
const mobileSidebarOpen = ref(false)

const supabaseConnected = ref(false)
const cloudinaryConnected = ref(false)
const bookings = ref<Booking[]>([])
const contracts = ref<any[]>([])
const vehicles = ref<any[]>([])
const drivers = ref<any[]>([])
const galleryPhotos = ref<any[]>([])

const summary = ref({
  total: 0,
  pending: 0,
  confirmed: 0,
  completed: 0,
  cancelled: 0,
  employeeCount: 0,
  tripCount: 0,
  bookingsRevenue: 0,
  contractsTotal: 0,
  contractsActive: 0,
  contractsMonthlyRevenue: 0,
  vehiclesTotal: 0,
  vehiclesAvailable: 0,
  driversTotal: 0,
  driversActive: 0,
  byVehicle: { limousine: 0, hiace: 0, coaster: 0, coach50: 0 },
  topRoutes: [] as { route: string; count: number; revenue: number }[],
  last7Days: [] as { date: string; count: number }[]
})

const searchQuery = ref('')
const statusFilter = ref('all')
const vehicleFilter = ref('all')
const purposeFilter = ref('all')
const isLoading = ref(false)

// Dispatch Modal
const dispatchTarget = ref<Booking | null>(null)
const dispatchForm = reactive({
  estimatedPrice: 0,
  driverId: '',
  vehicleId: '',
  notes: '',
  status: 'confirmed' as Booking['status']
})

const settingsForm = reactive({
  receiverEmail: '',
  contactPhone: '',
  contactWhatsApp: '',
  facebookUrl: '',
  heroVideoUrl: ''
})
const settingsMsg = ref('')
const isSavingSettings = ref(false)
const isTestingEmail = ref(false)

const toggleLocale = async () => {
  await setLocale(locale.value === 'ar' ? 'en' : 'ar')
}

const loadDashboard = async () => {
  isLoading.value = true
  try {
    const [bRes, cRes, vRes, dRes, gRes, sRes, hRes, setRes] = await Promise.all([
      $fetch<{ bookings: Booking[] }>('/api/bookings'),
      $fetch<{ contracts: any[] }>('/api/contracts'),
      $fetch<{ vehicles: any[] }>('/api/vehicles'),
      $fetch<{ drivers: any[] }>('/api/drivers'),
      $fetch<{ photos: any[] }>('/api/gallery'),
      $fetch<{ supabaseConnected: boolean; summary: typeof summary.value }>('/api/stats/summary'),
      $fetch<{ supabaseConnected: boolean; cloudinaryConnected: boolean }>('/api/health'),
      $fetch<{ settings: typeof settingsForm }>('/api/settings')
    ])
    bookings.value = bRes.bookings || []
    contracts.value = cRes.contracts || []
    vehicles.value = vRes.vehicles || []
    drivers.value = dRes.drivers || []
    galleryPhotos.value = gRes.photos || []
    supabaseConnected.value = Boolean(sRes.supabaseConnected)
    cloudinaryConnected.value = Boolean(hRes.cloudinaryConnected)
    if (sRes.summary) summary.value = sRes.summary
    if (setRes.settings) Object.assign(settingsForm, setRes.settings)
  } catch (err) {
    console.error(err)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  if (import.meta.client) {
    const token = localStorage.getItem('safarna_admin_token')
    if (token) {
      isAuthenticated.value = true
      loadDashboard()
    }
  }
})

const handleLogin = async () => {
  loginError.value = ''
  isLoggingIn.value = true
  try {
    const res = await $fetch<{ success: boolean; token: string }>('/api/auth/login', {
      method: 'POST',
      body: loginForm
    })
    if (res.success) {
      localStorage.setItem('safarna_admin_token', res.token)
      isAuthenticated.value = true
      await loadDashboard()
    }
  } catch (err: any) {
    loginError.value = err?.data?.statusMessage || 'بيانات الدخول غير صحيحة'
  } finally {
    isLoggingIn.value = false
  }
}

const handleLogout = () => {
  localStorage.removeItem('safarna_admin_token')
  isAuthenticated.value = false
}

const filteredBookings = computed(() => {
  return bookings.value.filter((b) => {
    const matchesStatus = statusFilter.value === 'all' || b.status === statusFilter.value
    const matchesVehicle = vehicleFilter.value === 'all' || b.vehicleType === vehicleFilter.value
    const matchesPurpose = purposeFilter.value === 'all' || (b.purpose || 'trip') === purposeFilter.value
    const q = searchQuery.value.trim().toLowerCase()
    const matchesSearch =
      !q ||
      b.id.toLowerCase().includes(q) ||
      b.customerName.toLowerCase().includes(q) ||
      b.customerPhone.toLowerCase().includes(q) ||
      b.fromGov.toLowerCase().includes(q) ||
      b.toGov.toLowerCase().includes(q)
    return matchesStatus && matchesVehicle && matchesPurpose && matchesSearch
  })
})

const updateStatus = async (id: string, status: Booking['status']) => {
  await $fetch(`/api/bookings/${id}`, { method: 'PATCH', body: { status } })
  await loadDashboard()
}

const openDispatch = (b: Booking) => {
  dispatchTarget.value = b
  dispatchForm.estimatedPrice = Number(b.estimatedPrice || 0)
  dispatchForm.driverId = b.driverId || ''
  dispatchForm.vehicleId = b.vehicleId || ''
  dispatchForm.notes = b.notes || ''
  dispatchForm.status = b.status
}

const saveDispatch = async () => {
  if (!dispatchTarget.value) return
  await $fetch(`/api/bookings/${dispatchTarget.value.id}`, {
    method: 'PATCH',
    body: {
      estimatedPrice: Number(dispatchForm.estimatedPrice || 0),
      driverId: dispatchForm.driverId || null,
      vehicleId: dispatchForm.vehicleId || null,
      notes: dispatchForm.notes,
      status: dispatchForm.status
    }
  })
  dispatchTarget.value = null
  await loadDashboard()
}

const deleteBooking = async (id: string) => {
  if (!confirm(locale.value === 'ar' ? `هل أنت متأكد من حذف الحجز ${id}؟` : `Delete booking ${id}?`)) return
  await $fetch(`/api/bookings/${id}`, { method: 'DELETE' })
  await loadDashboard()
}

const exportBookingsExcel = () => {
  const rows = filteredBookings.value.map((b) => ({
    ID: b.id,
    Purpose: b.purpose === 'employee' ? 'Employee Shuttle' : 'Tourist Trip',
    Vehicle: t(`fleet.vehicles.${b.vehicleType}.name`),
    From: b.fromGov,
    To: b.toGov,
    Date: b.date,
    Time: b.time,
    TripType: b.tripType,
    Customer: b.customerName,
    Phone: b.customerPhone,
    Email: b.customerEmail || '',
    PriceEGP: b.estimatedPrice || 0,
    Status: b.status,
    Notes: b.notes || ''
  }))
  const ws = XLSX.utils.json_to_sheet(rows)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Bookings')
  XLSX.writeFile(wb, `safarna-bookings-${new Date().toISOString().split('T')[0]}.xlsx`)
}

const saveSettings = async () => {
  isSavingSettings.value = true
  settingsMsg.value = ''
  try {
    await $fetch('/api/settings', { method: 'POST', body: settingsForm })
    settingsMsg.value = locale.value === 'ar' ? 'تم حفظ الإعدادات بنجاح' : 'Settings saved successfully'
  } catch (err: any) {
    settingsMsg.value = err?.data?.statusMessage || 'Error saving settings'
  } finally {
    isSavingSettings.value = false
  }
}

const sendTest = async () => {
  if (!settingsForm.receiverEmail) {
    settingsMsg.value = locale.value === 'ar' ? 'أدخل البريد الإلكتروني المستلم أولاً' : 'Enter receiver email first'
    return
  }
  isTestingEmail.value = true
  settingsMsg.value = ''
  try {
    await $fetch('/api/settings/test-email', { method: 'POST', body: { email: settingsForm.receiverEmail } })
    settingsMsg.value = locale.value === 'ar' ? 'تم إرسال الرسالة التجريبية بنجاح!' : 'Test email sent!'
  } catch (err: any) {
    settingsMsg.value = err?.data?.statusMessage || 'Failed to send test email'
  } finally {
    isTestingEmail.value = false
  }
}

const navItems = computed(() => [
  { id: 'overview' as AdminTab, label: t('admin.overview'), icon: LayoutDashboard, badge: null },
  { id: 'bookings' as AdminTab, label: t('admin.bookings'), icon: CalendarCheck, badge: summary.value.pending || null },
  { id: 'contracts' as AdminTab, label: t('admin.contracts'), icon: Briefcase, badge: summary.value.contractsActive || null },
  { id: 'vehicles' as AdminTab, label: t('admin.fleetMgmt'), icon: Bus, badge: summary.value.vehiclesTotal || null },
  { id: 'drivers' as AdminTab, label: t('admin.driversMgmt'), icon: Users, badge: summary.value.driversTotal || null },
  { id: 'gallery' as AdminTab, label: t('admin.galleryMgmt'), icon: ImageIcon, badge: galleryPhotos.value.length || null },
  { id: 'settings' as AdminTab, label: t('admin.settings'), icon: Settings, badge: null }
])

const selectTab = (tab: AdminTab) => {
  activeTab.value = tab
  mobileSidebarOpen.value = false
}

const whatsAppCustomerUrl = (b: Booking) => {
  const clean = b.customerPhone.replace(/[^0-9]/g, '')
  const intl = clean.startsWith('0') ? `2${clean}` : clean
  const msg = encodeURIComponent(`مرحباً ${b.customerName}، بخصوص طلب الحجز رقم ${b.id} من ${b.fromGov} إلى ${b.toGov} مع شركة سفرنا.`)
  return `https://wa.me/${intl}?text=${msg}`
}
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-navy-900 dark:bg-navy-950 dark:text-slate-100">
    <!-- Login Screen -->
    <div v-if="!isAuthenticated" class="flex min-h-screen items-center justify-center px-4">
      <div class="glass-card-3d w-full max-w-md rounded-3xl p-8">
        <div class="text-center">
          <div class="mx-auto inline-block rounded-2xl border border-gold-500/30 bg-white px-4 py-2.5 shadow-lg">
            <img src="/images/safarna-logo.png" alt="Safarna" class="h-16 w-auto object-contain" />
          </div>
          <h1 class="mt-4 text-2xl font-black gold-gradient-text">{{ t('admin.loginTitle') }}</h1>
          <p class="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{{ t('admin.loginSubtitle') }}</p>
        </div>

        <form class="mt-7 space-y-4" @submit.prevent="handleLogin">
          <div>
            <label class="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">{{ t('admin.username') }}</label>
            <input v-model="loginForm.username" type="text" required class="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-navy-900 outline-none focus:border-gold-500 dark:border-slate-700 dark:bg-navy-900 dark:text-white" />
          </div>
          <div>
            <label class="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">{{ t('admin.password') }}</label>
            <input v-model="loginForm.password" type="password" required class="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-navy-900 outline-none focus:border-gold-500 dark:border-slate-700 dark:bg-navy-900 dark:text-white" />
          </div>

          <p v-if="loginError" class="rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-500">
            {{ loginError }}
          </p>

          <button type="submit" :disabled="isLoggingIn" class="gold-btn w-full rounded-xl py-3.5 text-sm font-extrabold">
            {{ t('admin.loginBtn') }}
          </button>
        </form>

        <div class="mt-6 text-center">
          <NuxtLink to="/" class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-gold-500">
            <ArrowRight class="h-3.5 w-3.5" />
            <span>{{ t('admin.backToSite') }}</span>
          </NuxtLink>
        </div>
      </div>
    </div>

    <!-- Sidebar Admin Shell -->
    <div v-else class="flex min-h-screen">
      <!-- Mobile Overlay -->
      <div
        v-if="mobileSidebarOpen"
        class="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
        @click="mobileSidebarOpen = false"
      />

      <!-- Sidebar Menu -->
      <aside
        :class="[
          'fixed inset-y-0 start-0 z-50 flex w-72 flex-col border-e border-slate-200 bg-white/95 backdrop-blur-2xl transition-transform duration-300 dark:border-slate-800 dark:bg-navy-900/95 lg:static lg:translate-x-0 print:hidden',
          mobileSidebarOpen ? 'translate-x-0' : (locale === 'ar' ? 'translate-x-full lg:translate-x-0' : '-translate-x-full lg:translate-x-0')
        ]"
      >
        <!-- Sidebar Brand -->
        <div class="flex items-center justify-between border-b border-slate-200 p-5 dark:border-slate-800">
          <div class="rounded-xl border border-gold-500/25 bg-white px-2.5 py-1.5 shadow-sm">
            <img src="/images/safarna-logo.png" alt="Safarna" class="h-9 w-auto object-contain" />
          </div>
          <button type="button" class="rounded-lg p-1.5 text-slate-400 lg:hidden" @click="mobileSidebarOpen = false">
            <X class="h-5 w-5" />
          </button>
        </div>

        <!-- Sidebar Nav Items -->
        <nav class="flex-1 space-y-1.5 overflow-y-auto p-4">
          <button
            v-for="item in navItems"
            :key="item.id"
            type="button"
            :class="[
              'flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-bold transition-all',
              activeTab === item.id
                ? 'gold-btn shadow-md'
                : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900 dark:text-slate-300 dark:hover:bg-navy-800 dark:hover:text-white'
            ]"
            @click="selectTab(item.id)"
          >
            <span class="flex items-center gap-3">
              <component :is="item.icon" class="h-5 w-5" />
              <span>{{ item.label }}</span>
            </span>
            <span
              v-if="item.badge"
              :class="[
                'rounded-full px-2 py-0.5 text-[11px] font-extrabold',
                activeTab === item.id ? 'bg-white/25 text-white' : 'bg-gold-500/15 text-gold-600 dark:text-gold-400'
              ]"
            >
              {{ item.badge }}
            </span>
          </button>
        </nav>

        <!-- Sidebar Footer -->
        <div class="space-y-3 border-t border-slate-200 p-4 dark:border-slate-800">
          <div
            :class="[
              'flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold',
              supabaseConnected
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
            ]"
          >
            <Database class="h-4 w-4 shrink-0" />
            <span>{{ supabaseConnected ? t('admin.supabaseLive') : t('admin.localFallback') }}</span>
          </div>

          <button
            v-if="!isInstalled"
            type="button"
            class="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 py-2.5 text-xs font-extrabold text-emerald-600 hover:bg-emerald-500/20 dark:text-emerald-400"
            @click="triggerInstall"
          >
            <Download class="h-4 w-4" />
            <span>{{ locale === 'ar' ? 'تثبيت لوحة التحكم كتطبيق' : 'Install Admin App' }}</span>
          </button>

          <NuxtLink
            to="/"
            class="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-navy-800 hover:border-gold-400 dark:border-slate-700 dark:bg-navy-800 dark:text-slate-200"
          >
            <span>{{ t('admin.backToSite') }}</span>
            <ExternalLink class="h-3.5 w-3.5" />
          </NuxtLink>

          <button
            type="button"
            class="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-500/10 py-2.5 text-xs font-extrabold text-rose-500 hover:bg-rose-500/20"
            @click="handleLogout"
          >
            <LogOut class="h-4 w-4" />
            <span>{{ t('admin.logout') }}</span>
          </button>
        </div>
      </aside>

      <!-- Main Content Area -->
      <div class="flex flex-1 flex-col min-w-0">
        <!-- Top Header -->
        <header class="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/85 px-4 py-3.5 backdrop-blur-xl dark:border-slate-800 dark:bg-navy-950/85 sm:px-6 print:hidden">
          <div class="flex items-center gap-3">
            <button
              type="button"
              class="rounded-xl border border-slate-200 p-2 text-navy-900 dark:border-slate-700 dark:text-white lg:hidden"
              @click="mobileSidebarOpen = true"
            >
              <Menu class="h-5 w-5" />
            </button>
            <h1 class="text-base font-black text-navy-900 dark:text-white sm:text-lg">
              {{ navItems.find((i) => i.id === activeTab)?.label }}
            </h1>
          </div>

          <div class="flex items-center gap-2.5">
            <button
              v-if="!isInstalled"
              type="button"
              class="hidden items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-extrabold text-emerald-600 hover:bg-emerald-500/20 dark:text-emerald-400 sm:flex"
              @click="triggerInstall"
            >
              <Download class="h-4 w-4" />
              <span>{{ locale === 'ar' ? 'تثبيت التطبيق' : 'Install App' }}</span>
            </button>
            <button
              type="button"
              class="rounded-xl border border-slate-200 bg-white p-2.5 text-navy-900 transition hover:border-gold-400 dark:border-slate-700 dark:bg-navy-900 dark:text-slate-200"
              @click="loadDashboard"
            >
              <RefreshCw :class="['h-4 w-4', isLoading && 'animate-spin']" />
            </button>
            <ThemeToggle />
            <button
              type="button"
              class="flex items-center gap-1.5 rounded-xl border border-gold-500/30 bg-white px-3 py-2 text-xs font-bold text-navy-900 dark:bg-navy-800 dark:text-gold-300"
              @click="toggleLocale"
            >
              <Globe class="h-4 w-4" />
              <span>{{ locale === 'ar' ? 'EN' : 'ع' }}</span>
            </button>
          </div>
        </header>

        <!-- Dynamic Tab Body -->
        <main class="flex-1 p-4 sm:p-6 lg:p-8">
          <!-- 1. Overview & Reports -->
          <AdminOverview
            v-if="activeTab === 'overview'"
            :summary="summary"
            :bookings="bookings"
            :contracts="contracts"
            :vehicles="vehicles"
            :drivers="drivers"
          />

          <!-- 2. Bookings Management -->
          <div v-else-if="activeTab === 'bookings'" class="space-y-6">
            <div class="glass-card-3d rounded-3xl p-6">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <div class="flex flex-1 flex-wrap items-center gap-3">
                  <div class="relative min-w-[210px] flex-1">
                    <Search class="absolute top-3 start-3.5 h-4 w-4 text-slate-400" />
                    <input
                      v-model="searchQuery"
                      type="text"
                      :placeholder="t('admin.searchPlaceholder')"
                      class="w-full rounded-xl border border-slate-300 bg-white py-2.5 ps-10 pe-4 text-sm text-navy-900 outline-none focus:border-gold-500 dark:border-slate-700 dark:bg-navy-900 dark:text-white"
                    />
                  </div>

                  <select v-model="purposeFilter" class="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-navy-900 dark:border-slate-700 dark:bg-navy-900 dark:text-white">
                    <option value="all">{{ t('admin.allPurposes') }}</option>
                    <option value="employee">{{ t('booking.purposeEmployee') }}</option>
                    <option value="trip">{{ t('booking.purposeTrip') }}</option>
                  </select>

                  <select v-model="statusFilter" class="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-navy-900 dark:border-slate-700 dark:bg-navy-900 dark:text-white">
                    <option value="all">{{ t('admin.allStatuses') }}</option>
                    <option value="pending">{{ t('admin.pending') }}</option>
                    <option value="confirmed">{{ t('admin.confirmed') }}</option>
                    <option value="completed">{{ t('admin.completed') }}</option>
                    <option value="cancelled">{{ t('admin.cancelled') }}</option>
                  </select>

                  <select v-model="vehicleFilter" class="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-navy-900 dark:border-slate-700 dark:bg-navy-900 dark:text-white">
                    <option value="all">{{ t('admin.allVehicles') }}</option>
                    <option value="limousine">{{ t('fleet.vehicles.limousine.name') }}</option>
                    <option value="hiace">{{ t('fleet.vehicles.hiace.name') }}</option>
                    <option value="coaster">{{ t('fleet.vehicles.coaster.name') }}</option>
                    <option value="coach50">{{ t('fleet.vehicles.coach50.name') }}</option>
                  </select>
                </div>

                <button
                  type="button"
                  class="flex items-center gap-2 rounded-xl bg-emerald-500/15 px-4 py-2.5 text-xs font-extrabold text-emerald-600 hover:bg-emerald-500/25 dark:text-emerald-300"
                  @click="exportBookingsExcel"
                >
                  <Download class="h-4 w-4" />
                  <span>{{ t('admin.exportExcel') }}</span>
                </button>
              </div>

              <div class="mt-6 overflow-x-auto">
                <table class="w-full text-start text-sm">
                  <thead class="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <tr>
                      <th class="pb-3 text-start">ID</th>
                      <th class="pb-3 text-start">{{ t('booking.purposeLabel') }}</th>
                      <th class="pb-3 text-start">{{ t('booking.vehicleLabel') }}</th>
                      <th class="pb-3 text-start">{{ t('booking.fromLabel') }} / {{ t('booking.toLabel') }}</th>
                      <th class="pb-3 text-start">{{ t('booking.dateLabel') }}</th>
                      <th class="pb-3 text-start">{{ t('booking.nameLabel') }}</th>
                      <th class="pb-3 text-start">{{ t('admin.estimatedPrice') }}</th>
                      <th class="pb-3 text-start">{{ t('admin.allStatuses') }}</th>
                      <th class="pb-3 text-end"></th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-200 dark:divide-slate-800/70">
                    <tr v-for="b in filteredBookings" :key="b.id" class="hover:bg-slate-50 dark:hover:bg-navy-900/50">
                      <td class="py-4 font-mono text-xs font-bold text-gold-600 dark:text-gold-300">{{ b.id }}</td>
                      <td class="py-4">
                        <span
                          :class="[
                            'rounded-full px-2.5 py-1 text-[11px] font-extrabold',
                            b.purpose === 'employee'
                              ? 'bg-gold-500/15 text-gold-600 dark:text-gold-300'
                              : 'bg-sky-500/15 text-sky-600 dark:text-sky-300'
                          ]"
                        >
                          {{ b.purpose === 'employee' ? t('booking.purposeEmployee') : t('booking.purposeTrip') }}
                        </span>
                      </td>
                      <td class="py-4 font-bold text-navy-900 dark:text-white">{{ t(`fleet.vehicles.${b.vehicleType}.name`) }}</td>
                      <td class="py-4 text-slate-700 dark:text-slate-300">{{ b.fromGov }} ⬅ {{ b.toGov }}</td>
                      <td class="py-4 text-xs text-slate-600 dark:text-slate-300">{{ b.date }} ({{ b.time }})</td>
                      <td class="py-4">
                        <p class="font-bold text-navy-900 dark:text-white">{{ b.customerName }}</p>
                        <p class="text-xs text-slate-500 dark:text-slate-400" dir="ltr">{{ b.customerPhone }}</p>
                      </td>
                      <td class="py-4 font-extrabold text-emerald-600 dark:text-emerald-400">
                        {{ b.estimatedPrice ? `${Number(b.estimatedPrice).toLocaleString()} ${t('common.currency')}` : '—' }}
                      </td>
                      <td class="py-4">
                        <select
                          :value="b.status"
                          class="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-navy-900 dark:border-slate-700 dark:bg-navy-900 dark:text-white"
                          @change="updateStatus(b.id, ($event.target as HTMLSelectElement).value as Booking['status'])"
                        >
                          <option value="pending">{{ t('admin.pending') }}</option>
                          <option value="confirmed">{{ t('admin.confirmed') }}</option>
                          <option value="completed">{{ t('admin.completed') }}</option>
                          <option value="cancelled">{{ t('admin.cancelled') }}</option>
                        </select>
                      </td>
                      <td class="py-4 text-end">
                        <div class="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            :title="t('admin.assignDispatch')"
                            class="rounded-lg p-2 text-gold-600 hover:bg-gold-500/15 dark:text-gold-400"
                            @click="openDispatch(b)"
                          >
                            <SlidersHorizontal class="h-4 w-4" />
                          </button>
                          <a
                            :href="whatsAppCustomerUrl(b)"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="rounded-lg p-2 text-emerald-500 hover:bg-emerald-500/15"
                          >
                            <MessageCircle class="h-4 w-4" />
                          </a>
                          <button type="button" class="rounded-lg p-2 text-rose-500 hover:bg-rose-500/15" @click="deleteBooking(b.id)">
                            <Trash2 class="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                    <tr v-if="filteredBookings.length === 0">
                      <td colspan="9" class="py-10 text-center text-sm text-slate-500">
                        {{ locale === 'ar' ? 'لا توجد حجوزات مطابقة' : 'No bookings found' }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- 3. Corporate Employee Contracts -->
          <AdminContracts
            v-else-if="activeTab === 'contracts'"
            :contracts="contracts"
            @refresh="loadDashboard"
          />

          <!-- 4 & 5. Fleet Vehicles & Drivers -->
          <AdminFleetDrivers
            v-else-if="activeTab === 'vehicles' || activeTab === 'drivers'"
            :mode="activeTab"
            :vehicles="vehicles"
            :drivers="drivers"
            @refresh="loadDashboard"
          />

          <!-- 6. Photo Gallery -->
          <AdminGallery
            v-else-if="activeTab === 'gallery'"
            :photos="galleryPhotos"
            @refresh="loadDashboard"
          />

          <!-- 7. Settings & Supabase -->
          <div v-else-if="activeTab === 'settings'" class="grid gap-6 lg:grid-cols-12">
            <div class="glass-card-3d rounded-3xl p-6 sm:p-8 lg:col-span-7">
              <h2 class="text-xl font-black text-navy-900 dark:text-white">{{ t('admin.settings') }}</h2>
              <div class="mt-6 space-y-4">
                <div>
                  <label class="mb-1.5 flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                    <Mail class="h-4 w-4 text-gold-500" />
                    {{ t('admin.receiverEmail') }}
                  </label>
                  <input v-model="settingsForm.receiverEmail" type="email" placeholder="bookings@safarna.com" class="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-navy-900 outline-none focus:border-gold-500 dark:border-slate-700 dark:bg-navy-900 dark:text-white" />
                </div>

                <div>
                  <label class="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">Contact Phone</label>
                  <input v-model="settingsForm.contactPhone" type="text" class="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-navy-900 outline-none focus:border-gold-500 dark:border-slate-700 dark:bg-navy-900 dark:text-white" />
                </div>

                <div>
                  <label class="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">WhatsApp Number</label>
                  <input v-model="settingsForm.contactWhatsApp" type="text" class="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-navy-900 outline-none focus:border-gold-500 dark:border-slate-700 dark:bg-navy-900 dark:text-white" />
                </div>

                <div>
                  <label class="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">Facebook URL</label>
                  <input v-model="settingsForm.facebookUrl" type="url" class="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-navy-900 outline-none focus:border-gold-500 dark:border-slate-700 dark:bg-navy-900 dark:text-white" />
                </div>

                <div>
                  <label class="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">Hero Video URL (.mp4)</label>
                  <input v-model="settingsForm.heroVideoUrl" type="url" class="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-navy-900 outline-none focus:border-gold-500 dark:border-slate-700 dark:bg-navy-900 dark:text-white" />
                </div>

                <div
                  v-if="settingsMsg"
                  class="flex items-center gap-2 rounded-xl border border-gold-500/30 bg-gold-500/10 px-4 py-3 text-xs font-bold text-gold-600 dark:text-gold-300"
                >
                  <CheckCircle2 class="h-4 w-4" />
                  <span>{{ settingsMsg }}</span>
                </div>

                <div class="flex flex-wrap gap-3 pt-2">
                  <button type="button" :disabled="isSavingSettings" class="gold-btn rounded-xl px-6 py-3 text-sm font-extrabold" @click="saveSettings">
                    {{ t('admin.saveSettings') }}
                  </button>
                  <button type="button" :disabled="isTestingEmail" class="flex items-center gap-2 rounded-xl border border-gold-500/40 bg-gold-500/10 px-5 py-3 text-sm font-bold text-gold-600 hover:bg-gold-500/20 dark:text-gold-300" @click="sendTest">
                    <Send class="h-4 w-4" />
                    <span>{{ t('admin.testEmail') }}</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- Supabase Setup Card -->
            <div class="glass-card-3d rounded-3xl p-6 sm:p-8 lg:col-span-5">
              <div class="flex items-center gap-3">
                <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500">
                  <Database class="h-6 w-6" />
                </div>
                <div>
                  <h3 class="text-lg font-black text-navy-900 dark:text-white">Supabase</h3>
                  <p class="text-xs font-bold" :class="supabaseConnected ? 'text-emerald-500' : 'text-amber-500'">
                    {{ supabaseConnected ? t('admin.supabaseLive') : t('admin.localFallback') }}
                  </p>
                </div>
              </div>
              <p class="mt-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {{ locale === 'ar'
                  ? 'لربط قاعدة البيانات بشكل دائم، قم بتشغيل ملف supabase_schema.sql في مشروع سوبابيس الخاص بك، ثم أضف المتغيرات التالية في ملف .env وفي إعدادات فيرسل:'
                  : 'To connect permanently, run supabase_schema.sql in your Supabase SQL Editor and set these variables in .env and Vercel:' }}
              </p>
              <pre class="mt-4 overflow-x-auto rounded-2xl bg-navy-950 p-4 text-xs text-emerald-400" dir="ltr">SUPABASE_URL=...
SUPABASE_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...</pre>
              <div class="mt-4 flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-bold dark:border-slate-800">
                <span>Cloudinary (معرض الصور)</span>
                <span :class="cloudinaryConnected ? 'text-emerald-500' : 'text-amber-500'">
                  {{ cloudinaryConnected ? (locale === 'ar' ? 'متصل' : 'Connected') : (locale === 'ar' ? 'غير مضبوط' : 'Not Configured') }}
                </span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>

    <!-- Dispatch / Assign Modal -->
    <div v-if="dispatchTarget" class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div class="glass-card-3d w-full max-w-md rounded-3xl p-6">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-black text-navy-900 dark:text-white">{{ t('admin.assignDispatch') }}</h3>
          <button type="button" class="rounded-lg p-1.5 text-slate-400" @click="dispatchTarget = null">
            <X class="h-5 w-5" />
          </button>
        </div>

        <form class="mt-5 space-y-4" @submit.prevent="saveDispatch">
          <div>
            <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">{{ t('admin.estimatedPrice') }}</label>
            <input v-model.number="dispatchForm.estimatedPrice" type="number" min="0" class="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-navy-900 dark:text-white" />
          </div>

          <div>
            <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">{{ t('admin.driversMgmt') }}</label>
            <select v-model="dispatchForm.driverId" class="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-navy-900 dark:text-white">
              <option value="">—</option>
              <option v-for="d in drivers" :key="d.id" :value="d.id">{{ d.name }} ({{ d.phone }})</option>
            </select>
          </div>

          <div>
            <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">{{ t('admin.fleetMgmt') }}</label>
            <select v-model="dispatchForm.vehicleId" class="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-navy-900 dark:text-white">
              <option value="">—</option>
              <option v-for="v in vehicles" :key="v.id" :value="v.id">{{ v.modelName }} ({{ v.plateNumber }})</option>
            </select>
          </div>

          <div>
            <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">{{ t('admin.allStatuses') }}</label>
            <select v-model="dispatchForm.status" class="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-navy-900 dark:text-white">
              <option value="pending">{{ t('admin.pending') }}</option>
              <option value="confirmed">{{ t('admin.confirmed') }}</option>
              <option value="completed">{{ t('admin.completed') }}</option>
              <option value="cancelled">{{ t('admin.cancelled') }}</option>
            </select>
          </div>

          <button type="submit" class="gold-btn w-full rounded-xl py-3 text-sm font-extrabold">
            {{ t('admin.saveSettings') }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>
