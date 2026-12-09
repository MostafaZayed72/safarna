<script setup lang="ts">
import {
  ArrowRight,
  CheckCircle2,
  Download,
  Globe,
  LogOut,
  Mail,
  RefreshCw,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Trash2
} from 'lucide-vue-next'
import * as XLSX from 'xlsx'

interface Booking {
  id: string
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
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  emailSent?: boolean
  createdAt: string
}

const { t, locale, setLocale } = useI18n()

const isAuthenticated = ref(false)
const loginForm = reactive({ username: '', password: '' })
const loginError = ref('')
const isLoggingIn = ref(false)

const activeTab = ref<'bookings' | 'settings'>('bookings')
const bookings = ref<Booking[]>([])
const summary = ref({ total: 0, pending: 0, confirmed: 0, completed: 0, cancelled: 0 })
const searchQuery = ref('')
const statusFilter = ref('all')
const vehicleFilter = ref('all')
const isLoading = ref(false)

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
    const [bRes, sRes, setRes] = await Promise.all([
      $fetch<{ bookings: Booking[] }>('/api/bookings'),
      $fetch<{ summary: typeof summary.value }>('/api/stats/summary'),
      $fetch<{ settings: typeof settingsForm }>('/api/settings')
    ])
    bookings.value = bRes.bookings || []
    summary.value = sRes.summary || summary.value
    if (setRes.settings) {
      Object.assign(settingsForm, setRes.settings)
    }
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
    const q = searchQuery.value.trim().toLowerCase()
    const matchesSearch =
      !q ||
      b.id.toLowerCase().includes(q) ||
      b.customerName.toLowerCase().includes(q) ||
      b.customerPhone.toLowerCase().includes(q) ||
      b.fromGov.toLowerCase().includes(q) ||
      b.toGov.toLowerCase().includes(q)
    return matchesStatus && matchesVehicle && matchesSearch
  })
})

const updateStatus = async (id: string, status: Booking['status']) => {
  try {
    await $fetch(`/api/bookings/${id}`, { method: 'PATCH', body: { status } })
    await loadDashboard()
  } catch (err) {
    console.error(err)
  }
}

const deleteBooking = async (id: string) => {
  if (!confirm(locale.value === 'ar' ? `هل أنت متأكد من حذف الحجز ${id}؟` : `Delete booking ${id}?`)) return
  try {
    await $fetch(`/api/bookings/${id}`, { method: 'DELETE' })
    await loadDashboard()
  } catch (err) {
    console.error(err)
  }
}

const exportToExcel = () => {
  const rows = filteredBookings.value.map((b) => ({
    ID: b.id,
    Vehicle: t(`fleet.vehicles.${b.vehicleType}.name`),
    From: b.fromGov,
    To: b.toGov,
    Date: b.date,
    Time: b.time,
    TripType: b.tripType,
    Customer: b.customerName,
    Phone: b.customerPhone,
    Email: b.customerEmail || '',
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
</script>

<template>
  <div class="min-h-screen bg-navy-950 text-slate-100">
    <!-- Login Screen -->
    <div v-if="!isAuthenticated" class="flex min-h-screen items-center justify-center px-4">
      <div class="glass-card-3d w-full max-w-md rounded-3xl p-8">
        <div class="text-center">
          <div class="mx-auto inline-block rounded-2xl border border-gold-500/30 bg-white px-4 py-2.5 shadow-lg">
            <img
              src="/images/safarna-logo.png"
              alt="Safarna"
              class="h-16 w-auto object-contain"
            />
          </div>
          <h1 class="mt-4 text-2xl font-black gold-gradient-text">
            {{ t('admin.loginTitle') }}
          </h1>
          <p class="mt-1.5 text-xs text-slate-400">
            {{ t('admin.loginSubtitle') }}
          </p>
        </div>

        <form class="mt-7 space-y-4" @submit.prevent="handleLogin">
          <div>
            <label class="mb-1.5 block text-xs font-bold text-slate-300">{{ t('admin.username') }}</label>
            <input
              v-model="loginForm.username"
              type="text"
              required
              class="w-full rounded-xl border border-slate-700 bg-navy-900 px-4 py-3 text-sm font-semibold text-white outline-none focus:border-gold-400"
            />
          </div>
          <div>
            <label class="mb-1.5 block text-xs font-bold text-slate-300">{{ t('admin.password') }}</label>
            <input
              v-model="loginForm.password"
              type="password"
              required
              class="w-full rounded-xl border border-slate-700 bg-navy-900 px-4 py-3 text-sm font-semibold text-white outline-none focus:border-gold-400"
            />
          </div>

          <p v-if="loginError" class="rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-300">
            {{ loginError }}
          </p>

          <button
            type="submit"
            :disabled="isLoggingIn"
            class="gold-btn w-full rounded-xl py-3.5 text-sm font-extrabold"
          >
            {{ t('admin.loginBtn') }}
          </button>
        </form>

        <div class="mt-6 text-center">
          <NuxtLink to="/" class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-gold-400">
            <ArrowRight class="h-3.5 w-3.5" />
            <span>{{ t('admin.backToSite') }}</span>
          </NuxtLink>
        </div>
      </div>
    </div>

    <!-- Admin Dashboard -->
    <div v-else class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <!-- Top Bar -->
      <div class="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
        <div class="flex items-center gap-3">
          <div class="rounded-xl border border-gold-500/30 bg-white px-2.5 py-1">
            <img src="/images/safarna-logo.png" alt="Safarna" class="h-9 w-auto object-contain" />
          </div>
          <div>
            <h1 class="text-lg font-black gold-gradient-text">{{ t('admin.dashboard') }}</h1>
            <p class="text-xs text-slate-400">{{ t('brand.fullName') }}</p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            class="flex items-center gap-1.5 rounded-xl border border-gold-500/30 bg-navy-800 px-3 py-2 text-xs font-bold text-gold-300"
            @click="toggleLocale"
          >
            <Globe class="h-4 w-4" />
            <span>{{ locale === 'ar' ? 'English' : 'العربية' }}</span>
          </button>

          <NuxtLink
            to="/"
            class="rounded-xl border border-slate-700 bg-navy-900 px-3.5 py-2 text-xs font-bold text-slate-300 hover:text-white"
          >
            {{ t('admin.backToSite') }}
          </NuxtLink>

          <button
            type="button"
            class="flex items-center gap-1.5 rounded-xl bg-rose-500/15 px-3.5 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/25"
            @click="handleLogout"
          >
            <LogOut class="h-4 w-4" />
            <span>{{ t('admin.logout') }}</span>
          </button>
        </div>
      </div>

      <!-- Summary Stats -->
      <div class="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div class="glass-card-3d rounded-2xl p-5">
          <p class="text-xs font-bold text-slate-400">{{ t('admin.totalBookings') }}</p>
          <p class="mt-2 text-3xl font-black text-white">{{ summary.total }}</p>
        </div>
        <div class="glass-card-3d rounded-2xl p-5">
          <p class="text-xs font-bold text-amber-300">{{ t('admin.pending') }}</p>
          <p class="mt-2 text-3xl font-black text-amber-400">{{ summary.pending }}</p>
        </div>
        <div class="glass-card-3d rounded-2xl p-5">
          <p class="text-xs font-bold text-sapphire-400">{{ t('admin.confirmed') }}</p>
          <p class="mt-2 text-3xl font-black text-sapphire-400">{{ summary.confirmed }}</p>
        </div>
        <div class="glass-card-3d rounded-2xl p-5">
          <p class="text-xs font-bold text-emerald-400">{{ t('admin.completed') }}</p>
          <p class="mt-2 text-3xl font-black text-emerald-400">{{ summary.completed }}</p>
        </div>
      </div>

      <!-- Tabs -->
      <div class="mt-6 flex gap-3">
        <button
          type="button"
          :class="[
            'flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold transition',
            activeTab === 'bookings' ? 'gold-btn' : 'glass-panel text-slate-300 hover:text-white'
          ]"
          @click="activeTab = 'bookings'"
        >
          <ShieldCheck class="h-4 w-4" />
          <span>{{ t('admin.bookings') }}</span>
        </button>

        <button
          type="button"
          :class="[
            'flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold transition',
            activeTab === 'settings' ? 'gold-btn' : 'glass-panel text-slate-300 hover:text-white'
          ]"
          @click="activeTab = 'settings'"
        >
          <Settings class="h-4 w-4" />
          <span>{{ t('admin.settings') }}</span>
        </button>
      </div>

      <!-- Bookings Tab -->
      <div v-if="activeTab === 'bookings'" class="glass-card-3d mt-6 rounded-3xl p-6">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div class="flex flex-1 flex-wrap items-center gap-3">
            <div class="relative min-w-[220px] flex-1">
              <Search class="absolute top-3.5 start-3.5 h-4 w-4 text-slate-400" />
              <input
                v-model="searchQuery"
                type="text"
                :placeholder="t('admin.searchPlaceholder')"
                class="w-full rounded-xl border border-slate-700 bg-navy-900 py-2.5 ps-10 pe-4 text-sm text-white outline-none focus:border-gold-400"
              />
            </div>

            <select
              v-model="statusFilter"
              class="rounded-xl border border-slate-700 bg-navy-900 px-3.5 py-2.5 text-sm text-white outline-none"
            >
              <option value="all">{{ t('admin.allStatuses') }}</option>
              <option value="pending">{{ t('admin.pending') }}</option>
              <option value="confirmed">{{ t('admin.confirmed') }}</option>
              <option value="completed">{{ t('admin.completed') }}</option>
              <option value="cancelled">{{ t('admin.cancelled') }}</option>
            </select>

            <select
              v-model="vehicleFilter"
              class="rounded-xl border border-slate-700 bg-navy-900 px-3.5 py-2.5 text-sm text-white outline-none"
            >
              <option value="all">{{ t('admin.allVehicles') }}</option>
              <option value="limousine">{{ t('fleet.vehicles.limousine.name') }}</option>
              <option value="hiace">{{ t('fleet.vehicles.hiace.name') }}</option>
              <option value="coaster">{{ t('fleet.vehicles.coaster.name') }}</option>
              <option value="coach50">{{ t('fleet.vehicles.coach50.name') }}</option>
            </select>
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              class="flex items-center gap-2 rounded-xl border border-slate-700 bg-navy-900 px-4 py-2.5 text-xs font-bold text-slate-200 hover:border-gold-400"
              @click="loadDashboard"
            >
              <RefreshCw :class="['h-4 w-4', isLoading && 'animate-spin']" />
            </button>
            <button
              type="button"
              class="flex items-center gap-2 rounded-xl bg-emerald-500/20 px-4 py-2.5 text-xs font-extrabold text-emerald-300 hover:bg-emerald-500/30"
              @click="exportToExcel"
            >
              <Download class="h-4 w-4" />
              <span>{{ t('admin.exportExcel') }}</span>
            </button>
          </div>
        </div>

        <div class="mt-6 overflow-x-auto">
          <table class="w-full text-start text-sm">
            <thead class="border-b border-slate-800 text-xs text-slate-400">
              <tr>
                <th class="pb-3 text-start">ID</th>
                <th class="pb-3 text-start">{{ t('booking.vehicleLabel') }}</th>
                <th class="pb-3 text-start">{{ t('booking.fromLabel') }} / {{ t('booking.toLabel') }}</th>
                <th class="pb-3 text-start">{{ t('booking.dateLabel') }}</th>
                <th class="pb-3 text-start">{{ t('booking.nameLabel') }}</th>
                <th class="pb-3 text-start">{{ t('admin.allStatuses') }}</th>
                <th class="pb-3 text-end">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/70">
              <tr v-for="b in filteredBookings" :key="b.id" class="hover:bg-navy-900/50">
                <td class="py-4 font-mono text-xs font-bold text-gold-300">{{ b.id }}</td>
                <td class="py-4 font-bold text-white">{{ t(`fleet.vehicles.${b.vehicleType}.name`) }}</td>
                <td class="py-4 text-slate-300">{{ b.fromGov }} ⬅ {{ b.toGov }}</td>
                <td class="py-4 text-xs text-slate-300">{{ b.date }} ({{ b.time }})</td>
                <td class="py-4">
                  <p class="font-bold text-white">{{ b.customerName }}</p>
                  <p class="text-xs text-slate-400" dir="ltr">{{ b.customerPhone }}</p>
                </td>
                <td class="py-4">
                  <select
                    :value="b.status"
                    class="rounded-lg border border-slate-700 bg-navy-900 px-2.5 py-1.5 text-xs font-bold text-white"
                    @change="updateStatus(b.id, ($event.target as HTMLSelectElement).value as Booking['status'])"
                  >
                    <option value="pending">{{ t('admin.pending') }}</option>
                    <option value="confirmed">{{ t('admin.confirmed') }}</option>
                    <option value="completed">{{ t('admin.completed') }}</option>
                    <option value="cancelled">{{ t('admin.cancelled') }}</option>
                  </select>
                </td>
                <td class="py-4 text-end">
                  <button
                    type="button"
                    class="rounded-lg p-2 text-rose-400 hover:bg-rose-500/15"
                    @click="deleteBooking(b.id)"
                  >
                    <Trash2 class="h-4 w-4" />
                  </button>
                </td>
              </tr>
              <tr v-if="filteredBookings.length === 0">
                <td colspan="7" class="py-10 text-center text-sm text-slate-500">
                  No bookings found.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Settings Tab -->
      <div v-else class="glass-card-3d mt-6 max-w-2xl rounded-3xl p-6 sm:p-8">
        <h2 class="text-xl font-black text-white">{{ t('admin.settings') }}</h2>
        <div class="mt-6 space-y-4">
          <div>
            <label class="mb-1.5 flex items-center gap-2 text-xs font-bold text-slate-300">
              <Mail class="h-4 w-4 text-gold-400" />
              {{ t('admin.receiverEmail') }}
            </label>
            <input
              v-model="settingsForm.receiverEmail"
              type="email"
              placeholder="bookings@safarna.com"
              class="w-full rounded-xl border border-slate-700 bg-navy-900 px-4 py-3 text-sm text-white outline-none focus:border-gold-400"
            />
          </div>

          <div>
            <label class="mb-1.5 block text-xs font-bold text-slate-300">Contact Phone</label>
            <input
              v-model="settingsForm.contactPhone"
              type="text"
              class="w-full rounded-xl border border-slate-700 bg-navy-900 px-4 py-3 text-sm text-white outline-none focus:border-gold-400"
            />
          </div>

          <div>
            <label class="mb-1.5 block text-xs font-bold text-slate-300">WhatsApp Number (with country code)</label>
            <input
              v-model="settingsForm.contactWhatsApp"
              type="text"
              class="w-full rounded-xl border border-slate-700 bg-navy-900 px-4 py-3 text-sm text-white outline-none focus:border-gold-400"
            />
          </div>

          <div>
            <label class="mb-1.5 block text-xs font-bold text-slate-300">Facebook URL</label>
            <input
              v-model="settingsForm.facebookUrl"
              type="url"
              class="w-full rounded-xl border border-slate-700 bg-navy-900 px-4 py-3 text-sm text-white outline-none focus:border-gold-400"
            />
          </div>

          <div>
            <label class="mb-1.5 block text-xs font-bold text-slate-300">Hero Video URL (.mp4)</label>
            <input
              v-model="settingsForm.heroVideoUrl"
              type="url"
              class="w-full rounded-xl border border-slate-700 bg-navy-900 px-4 py-3 text-sm text-white outline-none focus:border-gold-400"
            />
          </div>

          <div
            v-if="settingsMsg"
            class="flex items-center gap-2 rounded-xl border border-gold-400/30 bg-gold-500/10 px-4 py-3 text-xs font-bold text-gold-300"
          >
            <CheckCircle2 class="h-4 w-4" />
            <span>{{ settingsMsg }}</span>
          </div>

          <div class="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              :disabled="isSavingSettings"
              class="gold-btn rounded-xl px-6 py-3 text-sm font-extrabold"
              @click="saveSettings"
            >
              {{ t('admin.saveSettings') }}
            </button>
            <button
              type="button"
              :disabled="isTestingEmail"
              class="flex items-center gap-2 rounded-xl border border-sapphire-400/40 bg-sapphire-500/15 px-5 py-3 text-sm font-bold text-sapphire-300 hover:bg-sapphire-500/25"
              @click="sendTest"
            >
              <Send class="h-4 w-4" />
              <span>{{ t('admin.testEmail') }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
