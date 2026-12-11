<script setup lang="ts">
import {
  Briefcase,
  Bus,
  CheckCircle2,
  Download,
  Printer,
  TrendingUp,
  Users,
  Wallet
} from 'lucide-vue-next'
import * as XLSX from 'xlsx'

const props = defineProps<{
  summary: {
    total: number
    pending: number
    confirmed: number
    completed: number
    cancelled: number
    employeeCount: number
    tripCount: number
    bookingsRevenue: number
    contractsTotal: number
    contractsActive: number
    contractsMonthlyRevenue: number
    vehiclesTotal: number
    vehiclesAvailable: number
    driversTotal: number
    driversActive: number
    byVehicle: { limousine: number; hiace: number; coaster: number; coach50: number }
    topRoutes: { route: string; count: number; revenue: number }[]
    last7Days: { date: string; count: number }[]
  }
  bookings: any[]
  contracts: any[]
  vehicles: any[]
  drivers: any[]
}>()

const { t, locale } = useI18n()

const maxVehicleCount = computed(() => {
  const vals = Object.values(props.summary.byVehicle)
  return Math.max(1, ...vals)
})

const maxDayCount = computed(() => {
  const vals = props.summary.last7Days.map((d) => d.count)
  return Math.max(1, ...vals)
})

const employeePct = computed(() => {
  if (!props.summary.total) return 50
  return Math.round((props.summary.employeeCount / props.summary.total) * 100)
})

const exportFullReport = () => {
  const wb = XLSX.utils.book_new()

  const summarySheet = XLSX.utils.json_to_sheet([
    {
      TotalBookings: props.summary.total,
      Pending: props.summary.pending,
      Confirmed: props.summary.confirmed,
      Completed: props.summary.completed,
      Cancelled: props.summary.cancelled,
      EmployeeShuttles: props.summary.employeeCount,
      TouristTrips: props.summary.tripCount,
      BookingsRevenueEGP: props.summary.bookingsRevenue,
      ActiveContracts: props.summary.contractsActive,
      MonthlyContractsRevenueEGP: props.summary.contractsMonthlyRevenue,
      TotalVehicles: props.summary.vehiclesTotal,
      TotalDrivers: props.summary.driversTotal
    }
  ])
  XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary')
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(props.bookings), 'Bookings')
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(props.contracts), 'Contracts')
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(props.vehicles), 'Fleet')
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(props.drivers), 'Drivers')

  XLSX.writeFile(wb, `safarna-full-report-${new Date().toISOString().split('T')[0]}.xlsx`)
}

const printReport = () => {
  window.print()
}
</script>

<template>
  <div class="space-y-6">
    <!-- Action Bar -->
    <div class="flex flex-wrap items-center justify-between gap-3 print:hidden">
      <div>
        <h2 class="text-xl font-black text-navy-900 dark:text-white">{{ t('admin.overview') }}</h2>
        <p class="text-xs text-slate-500 dark:text-slate-400">
          {{ locale === 'ar' ? 'ملخص الأداء الفوري والتقارير التشغيلية والمالية' : 'Real-time operational & financial performance reports' }}
        </p>
      </div>
      <div class="flex flex-wrap gap-2.5">
        <button
          type="button"
          class="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-navy-900 transition hover:border-gold-500 dark:border-slate-700 dark:bg-navy-900 dark:text-slate-200"
          @click="printReport"
        >
          <Printer class="h-4 w-4 text-gold-500" />
          <span>{{ t('admin.printReport') }}</span>
        </button>
        <button
          type="button"
          class="gold-btn flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold"
          @click="exportFullReport"
        >
          <Download class="h-4 w-4" />
          <span>{{ t('admin.exportReport') }}</span>
        </button>
      </div>
    </div>

    <!-- Primary KPI Cards -->
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div class="glass-card-3d rounded-2xl p-5">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-500 dark:text-slate-400">{{ t('admin.totalBookings') }}</span>
          <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-500/15 text-gold-500">
            <TrendingUp class="h-5 w-5" />
          </div>
        </div>
        <p class="mt-3 text-3xl font-black text-navy-900 dark:text-white">{{ summary.total }}</p>
        <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {{ summary.pending }} {{ t('admin.pending') }} · {{ summary.confirmed }} {{ t('admin.confirmed') }}
        </p>
      </div>

      <div class="glass-card-3d rounded-2xl p-5">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-500 dark:text-slate-400">{{ t('admin.bookingsRevenue') }}</span>
          <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500">
            <Wallet class="h-5 w-5" />
          </div>
        </div>
        <p class="mt-3 text-3xl font-black text-emerald-600 dark:text-emerald-400">
          {{ summary.bookingsRevenue.toLocaleString() }} <span class="text-sm font-bold">{{ t('common.currency') }}</span>
        </p>
        <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {{ summary.completed }} {{ t('admin.completed') }}
        </p>
      </div>

      <div class="glass-card-3d rounded-2xl p-5">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-500 dark:text-slate-400">{{ t('admin.activeContracts') }}</span>
          <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
            <Briefcase class="h-5 w-5" />
          </div>
        </div>
        <p class="mt-3 text-3xl font-black text-navy-900 dark:text-white">{{ summary.contractsActive }}</p>
        <p class="mt-1 text-xs font-bold text-gold-600 dark:text-gold-400">
          {{ summary.contractsMonthlyRevenue.toLocaleString() }} {{ t('common.currency') }} / {{ locale === 'ar' ? 'شهرياً' : 'mo' }}
        </p>
      </div>

      <div class="glass-card-3d rounded-2xl p-5">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-500 dark:text-slate-400">{{ t('admin.availableVehicles') }}</span>
          <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-500">
            <Bus class="h-5 w-5" />
          </div>
        </div>
        <p class="mt-3 text-3xl font-black text-navy-900 dark:text-white">
          {{ summary.vehiclesAvailable }} <span class="text-sm text-slate-400">/ {{ summary.vehiclesTotal }}</span>
        </p>
        <p class="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
          <Users class="h-3.5 w-3.5" />
          <span>{{ summary.driversActive }} {{ t('admin.activeDrivers') }}</span>
        </p>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="grid gap-6 lg:grid-cols-12">
      <!-- Service Split & Vehicle Breakdown -->
      <div class="glass-card-3d space-y-6 rounded-3xl p-6 lg:col-span-6">
        <div>
          <h3 class="text-sm font-extrabold text-navy-900 dark:text-white">{{ t('admin.serviceSplit') }}</h3>
          <div class="mt-3 flex h-4 overflow-hidden rounded-full bg-slate-200 dark:bg-navy-800">
            <div
              class="bg-gold-500 transition-all duration-500"
              :style="{ width: `${employeePct}%` }"
            />
            <div
              class="bg-emerald-500 transition-all duration-500"
              :style="{ width: `${100 - employeePct}%` }"
            />
          </div>
          <div class="mt-2.5 flex justify-between text-xs font-bold">
            <span class="text-gold-600 dark:text-gold-400">
              ● {{ t('booking.purposeEmployee') }}: {{ summary.employeeCount }} ({{ employeePct }}%)
            </span>
            <span class="text-emerald-600 dark:text-emerald-400">
              ● {{ t('booking.purposeTrip') }}: {{ summary.tripCount }} ({{ 100 - employeePct }}%)
            </span>
          </div>
        </div>

        <div class="border-t border-slate-200 pt-5 dark:border-slate-800">
          <h3 class="mb-4 text-sm font-extrabold text-navy-900 dark:text-white">{{ t('admin.vehicleDistribution') }}</h3>
          <div class="space-y-3">
            <div
              v-for="vKey in (['limousine', 'hiace', 'coaster', 'coach50'] as const)"
              :key="vKey"
            >
              <div class="mb-1 flex justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
                <span>{{ t(`fleet.vehicles.${vKey}.name`) }}</span>
                <span>{{ summary.byVehicle[vKey] }}</span>
              </div>
              <div class="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-navy-800">
                <div
                  class="h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-400 transition-all duration-500"
                  :style="{ width: `${Math.round((summary.byVehicle[vKey] / maxVehicleCount) * 100)}%` }"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Last 7 Days Activity + Top Routes -->
      <div class="glass-card-3d space-y-6 rounded-3xl p-6 lg:col-span-6">
        <div>
          <h3 class="mb-4 text-sm font-extrabold text-navy-900 dark:text-white">{{ t('admin.last7Days') }}</h3>
          <div class="flex h-36 items-end justify-between gap-2 pt-4">
            <div
              v-for="d in summary.last7Days"
              :key="d.date"
              class="flex flex-1 flex-col items-center gap-1.5"
            >
              <span class="text-[11px] font-bold text-gold-600 dark:text-gold-400">{{ d.count }}</span>
              <div class="w-full max-w-[36px] rounded-t-lg bg-slate-200 dark:bg-navy-800" style="height: 88px; display: flex; align-items: flex-end;">
                <div
                  class="w-full rounded-t-lg bg-gradient-to-t from-gold-600 to-gold-400 transition-all duration-500"
                  :style="{ height: `${Math.max(8, Math.round((d.count / maxDayCount) * 100))}%` }"
                />
              </div>
              <span class="text-[10px] font-semibold text-slate-500 dark:text-slate-400">{{ d.date }}</span>
            </div>
          </div>
        </div>

        <div class="border-t border-slate-200 pt-5 dark:border-slate-800">
          <h3 class="mb-3 text-sm font-extrabold text-navy-900 dark:text-white">{{ t('admin.topRoutes') }}</h3>
          <div class="space-y-2">
            <div
              v-for="(r, idx) in summary.topRoutes"
              :key="idx"
              class="flex items-center justify-between rounded-xl border border-slate-200 bg-white/70 px-3.5 py-2 text-xs dark:border-slate-800 dark:bg-navy-900/70"
            >
              <span class="font-bold text-navy-900 dark:text-white">{{ r.route }}</span>
              <div class="flex items-center gap-3">
                <span class="rounded-lg bg-gold-500/15 px-2 py-0.5 font-extrabold text-gold-600 dark:text-gold-300">
                  {{ r.count }}
                </span>
                <span v-if="r.revenue > 0" class="font-bold text-emerald-600 dark:text-emerald-400">
                  {{ r.revenue.toLocaleString() }} {{ t('common.currency') }}
                </span>
              </div>
            </div>
            <p v-if="summary.topRoutes.length === 0" class="py-4 text-center text-xs text-slate-500">
              {{ locale === 'ar' ? 'لا توجد مسارات مسجلة بعد' : 'No routes recorded yet' }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
