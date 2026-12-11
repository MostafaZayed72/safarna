<script setup lang="ts">
import { Download, Plus, Trash2, X } from 'lucide-vue-next'
import * as XLSX from 'xlsx'

const props = defineProps<{
  contracts: any[]
}>()

const emit = defineEmits<{
  (e: 'refresh'): void
}>()

const { t, locale } = useI18n()
const showModal = ref(false)
const isSaving = ref(false)

const form = reactive({
  companyName: '',
  contactPerson: '',
  phone: '',
  email: '',
  routeFrom: '',
  routeTo: '',
  vehicleType: 'hiace',
  vehiclesCount: 1,
  shiftTime: '08:00',
  monthlyFee: 0,
  startDate: new Date().toISOString().split('T')[0],
  notes: ''
})

const createContract = async () => {
  isSaving.value = true
  try {
    await $fetch('/api/contracts', { method: 'POST', body: form })
    showModal.value = false
    Object.assign(form, {
      companyName: '',
      contactPerson: '',
      phone: '',
      email: '',
      routeFrom: '',
      routeTo: '',
      vehicleType: 'hiace',
      vehiclesCount: 1,
      shiftTime: '08:00',
      monthlyFee: 0,
      notes: ''
    })
    emit('refresh')
  } finally {
    isSaving.value = false
  }
}

const updateStatus = async (id: string, status: string) => {
  await $fetch(`/api/contracts/${id}`, { method: 'PATCH', body: { status } })
  emit('refresh')
}

const removeContract = async (id: string) => {
  if (!confirm(locale.value === 'ar' ? 'حذف هذا العقد؟' : 'Delete this contract?')) return
  await $fetch(`/api/contracts/${id}`, { method: 'DELETE' })
  emit('refresh')
}

const exportExcel = () => {
  const ws = XLSX.utils.json_to_sheet(props.contracts)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Contracts')
  XLSX.writeFile(wb, `safarna-contracts-${new Date().toISOString().split('T')[0]}.xlsx`)
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="text-xl font-black text-navy-900 dark:text-white">{{ t('admin.contracts') }}</h2>
        <p class="text-xs text-slate-500 dark:text-slate-400">
          {{ locale === 'ar' ? 'إدارة تعاقدات نقل الموظفين اليومية للشركات والمصانع' : 'Manage corporate & factory daily employee shuttle contracts' }}
        </p>
      </div>
      <div class="flex gap-2.5">
        <button
          type="button"
          class="flex items-center gap-2 rounded-xl bg-emerald-500/15 px-4 py-2.5 text-xs font-extrabold text-emerald-600 hover:bg-emerald-500/25 dark:text-emerald-300"
          @click="exportExcel"
        >
          <Download class="h-4 w-4" />
          <span>{{ t('admin.exportExcel') }}</span>
        </button>
        <button
          type="button"
          class="gold-btn flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold"
          @click="showModal = true"
        >
          <Plus class="h-4 w-4" />
          <span>{{ t('admin.addContract') }}</span>
        </button>
      </div>
    </div>

    <!-- Contracts Table -->
    <div class="glass-card-3d overflow-x-auto rounded-3xl p-6">
      <table class="w-full text-start text-sm">
        <thead class="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <tr>
            <th class="pb-3 text-start">ID</th>
            <th class="pb-3 text-start">{{ locale === 'ar' ? 'الشركة / المصنع' : 'Company' }}</th>
            <th class="pb-3 text-start">{{ locale === 'ar' ? 'خط السير' : 'Route' }}</th>
            <th class="pb-3 text-start">{{ locale === 'ar' ? 'المركبات والوردية' : 'Fleet & Shift' }}</th>
            <th class="pb-3 text-start">{{ locale === 'ar' ? 'القيمة الشهرية' : 'Monthly Fee' }}</th>
            <th class="pb-3 text-start">{{ locale === 'ar' ? 'الحالة' : 'Status' }}</th>
            <th class="pb-3 text-end"></th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-200 dark:divide-slate-800/70">
          <tr v-for="c in contracts" :key="c.id" class="hover:bg-slate-50 dark:hover:bg-navy-900/50">
            <td class="py-4 font-mono text-xs font-bold text-gold-600 dark:text-gold-300">{{ c.id }}</td>
            <td class="py-4">
              <p class="font-bold text-navy-900 dark:text-white">{{ c.companyName }}</p>
              <p class="text-xs text-slate-500 dark:text-slate-400">{{ c.contactPerson }} · <span dir="ltr">{{ c.phone }}</span></p>
            </td>
            <td class="py-4 text-slate-700 dark:text-slate-300">{{ c.routeFrom }} ⬅ {{ c.routeTo }}</td>
            <td class="py-4 text-xs text-slate-600 dark:text-slate-300">
              {{ c.vehiclesCount }} × {{ t(`fleet.vehicles.${c.vehicleType}.name`) }} ({{ c.shiftTime }})
            </td>
            <td class="py-4 font-extrabold text-emerald-600 dark:text-emerald-400">
              {{ Number(c.monthlyFee || 0).toLocaleString() }} {{ t('common.currency') }}
            </td>
            <td class="py-4">
              <select
                :value="c.status"
                class="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-navy-900 dark:border-slate-700 dark:bg-navy-900 dark:text-white"
                @change="updateStatus(c.id, ($event.target as HTMLSelectElement).value)"
              >
                <option value="active">{{ locale === 'ar' ? 'نشط' : 'Active' }}</option>
                <option value="paused">{{ locale === 'ar' ? 'موقوف مؤقتاً' : 'Paused' }}</option>
                <option value="ended">{{ locale === 'ar' ? 'منتهي' : 'Ended' }}</option>
              </select>
            </td>
            <td class="py-4 text-end">
              <button type="button" class="rounded-lg p-2 text-rose-500 hover:bg-rose-500/15" @click="removeContract(c.id)">
                <Trash2 class="h-4 w-4" />
              </button>
            </td>
          </tr>
          <tr v-if="contracts.length === 0">
            <td colspan="7" class="py-10 text-center text-sm text-slate-500">
              {{ locale === 'ar' ? 'لا توجد عقود شركات مضافة بعد' : 'No corporate contracts added yet' }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Add Contract Modal -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div class="glass-card-3d w-full max-w-2xl rounded-3xl p-6 sm:p-8">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-black text-navy-900 dark:text-white">{{ t('admin.addContract') }}</h3>
          <button type="button" class="rounded-lg p-1.5 text-slate-400 hover:text-gold-500" @click="showModal = false">
            <X class="h-5 w-5" />
          </button>
        </div>

        <form class="mt-5 grid gap-4 sm:grid-cols-2" @submit.prevent="createContract">
          <input v-model="form.companyName" required :placeholder="locale === 'ar' ? 'اسم الشركة / المصنع' : 'Company Name'" class="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-navy-900 dark:text-white" />
          <input v-model="form.contactPerson" required :placeholder="locale === 'ar' ? 'اسم المسؤول' : 'Contact Person'" class="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-navy-900 dark:text-white" />
          <input v-model="form.phone" required :placeholder="locale === 'ar' ? 'رقم الهاتف' : 'Phone'" class="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-navy-900 dark:text-white" />
          <input v-model="form.email" type="email" :placeholder="locale === 'ar' ? 'البريد الإلكتروني' : 'Email'" class="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-navy-900 dark:text-white" />
          <input v-model="form.routeFrom" required :placeholder="locale === 'ar' ? 'نقطة التجمع / الانطلاق' : 'Route From'" class="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-navy-900 dark:text-white" />
          <input v-model="form.routeTo" required :placeholder="locale === 'ar' ? 'مقر الشركة / الوصول' : 'Route To'" class="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-navy-900 dark:text-white" />

          <select v-model="form.vehicleType" class="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-navy-900 dark:text-white">
            <option value="limousine">{{ t('fleet.vehicles.limousine.name') }}</option>
            <option value="hiace">{{ t('fleet.vehicles.hiace.name') }}</option>
            <option value="coaster">{{ t('fleet.vehicles.coaster.name') }}</option>
            <option value="coach50">{{ t('fleet.vehicles.coach50.name') }}</option>
          </select>

          <input v-model.number="form.vehiclesCount" type="number" min="1" :placeholder="locale === 'ar' ? 'عدد المركبات' : 'Vehicles Count'" class="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-navy-900 dark:text-white" />
          <input v-model="form.shiftTime" type="time" class="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-navy-900 dark:text-white" />
          <input v-model.number="form.monthlyFee" type="number" min="0" :placeholder="locale === 'ar' ? 'الاشتراك الشهري (ج.م)' : 'Monthly Fee (EGP)'" class="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-navy-900 dark:text-white" />

          <div class="sm:col-span-2">
            <button type="submit" :disabled="isSaving" class="gold-btn w-full rounded-xl py-3 text-sm font-extrabold">
              {{ locale === 'ar' ? 'حفظ التعاقد' : 'Save Contract' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
