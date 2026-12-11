<script setup lang="ts">
import { Bus, Plus, Trash2, UserCheck, X } from 'lucide-vue-next'

const props = defineProps<{
  mode: 'vehicles' | 'drivers'
  vehicles: any[]
  drivers: any[]
}>()

const emit = defineEmits<{
  (e: 'refresh'): void
}>()

const { t, locale } = useI18n()
const showModal = ref(false)
const isSaving = ref(false)

const vForm = reactive({
  plateNumber: '',
  modelName: '',
  vehicleType: 'hiace',
  capacity: 14,
  status: 'available',
  notes: ''
})

const dForm = reactive({
  name: '',
  phone: '',
  licenseNumber: '',
  assignedVehicleId: '',
  status: 'active',
  notes: ''
})

const saveVehicle = async () => {
  isSaving.value = true
  try {
    await $fetch('/api/vehicles', { method: 'POST', body: vForm })
    showModal.value = false
    Object.assign(vForm, { plateNumber: '', modelName: '', vehicleType: 'hiace', capacity: 14, status: 'available', notes: '' })
    emit('refresh')
  } finally {
    isSaving.value = false
  }
}

const saveDriver = async () => {
  isSaving.value = true
  try {
    await $fetch('/api/drivers', { method: 'POST', body: dForm })
    showModal.value = false
    Object.assign(dForm, { name: '', phone: '', licenseNumber: '', assignedVehicleId: '', status: 'active', notes: '' })
    emit('refresh')
  } finally {
    isSaving.value = false
  }
}

const updateVehicleStatus = async (id: string, status: string) => {
  await $fetch(`/api/vehicles/${id}`, { method: 'PATCH', body: { status } })
  emit('refresh')
}

const updateDriverStatus = async (id: string, status: string) => {
  await $fetch(`/api/drivers/${id}`, { method: 'PATCH', body: { status } })
  emit('refresh')
}

const deleteItem = async (id: string) => {
  if (!confirm(locale.value === 'ar' ? 'تأكيد الحذف؟' : 'Confirm delete?')) return
  const endpoint = props.mode === 'vehicles' ? `/api/vehicles/${id}` : `/api/drivers/${id}`
  await $fetch(endpoint, { method: 'DELETE' })
  emit('refresh')
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="text-xl font-black text-navy-900 dark:text-white">
          {{ mode === 'vehicles' ? t('admin.fleetMgmt') : t('admin.driversMgmt') }}
        </h2>
      </div>
      <button type="button" class="gold-btn flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold" @click="showModal = true">
        <Plus class="h-4 w-4" />
        <span>{{ mode === 'vehicles' ? t('admin.addVehicle') : t('admin.addDriver') }}</span>
      </button>
    </div>

    <!-- Vehicles Grid -->
    <div v-if="mode === 'vehicles'" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div v-for="v in vehicles" :key="v.id" class="glass-card-3d rounded-2xl p-5">
        <div class="flex items-start justify-between">
          <div class="flex items-center gap-3">
            <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-500/15 text-gold-500">
              <Bus class="h-6 w-6" />
            </div>
            <div>
              <h3 class="font-extrabold text-navy-900 dark:text-white">{{ v.modelName }}</h3>
              <p class="text-xs font-mono text-slate-500 dark:text-slate-400">{{ v.plateNumber }}</p>
            </div>
          </div>
          <button type="button" class="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/15" @click="deleteItem(v.id)">
            <Trash2 class="h-4 w-4" />
          </button>
        </div>
        <div class="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 text-xs dark:border-slate-800">
          <span class="font-bold text-slate-600 dark:text-slate-300">{{ t(`fleet.vehicles.${v.vehicleType}.name`) }} ({{ v.capacity }})</span>
          <select
            :value="v.status"
            class="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-bold text-navy-900 dark:border-slate-700 dark:bg-navy-900 dark:text-white"
            @change="updateVehicleStatus(v.id, ($event.target as HTMLSelectElement).value)"
          >
            <option value="available">{{ locale === 'ar' ? 'متاحة' : 'Available' }}</option>
            <option value="on_trip">{{ locale === 'ar' ? 'في رحلة' : 'On Trip' }}</option>
            <option value="maintenance">{{ locale === 'ar' ? 'صيانة' : 'Maintenance' }}</option>
          </select>
        </div>
      </div>
      <p v-if="vehicles.length === 0" class="col-span-full py-10 text-center text-sm text-slate-500">
        {{ locale === 'ar' ? 'لا توجد مركبات مسجلة بعد' : 'No vehicles added yet' }}
      </p>
    </div>

    <!-- Drivers Grid -->
    <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div v-for="d in drivers" :key="d.id" class="glass-card-3d rounded-2xl p-5">
        <div class="flex items-start justify-between">
          <div class="flex items-center gap-3">
            <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500">
              <UserCheck class="h-6 w-6" />
            </div>
            <div>
              <h3 class="font-extrabold text-navy-900 dark:text-white">{{ d.name }}</h3>
              <p class="text-xs text-slate-500 dark:text-slate-400" dir="ltr">{{ d.phone }}</p>
            </div>
          </div>
          <button type="button" class="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/15" @click="deleteItem(d.id)">
            <Trash2 class="h-4 w-4" />
          </button>
        </div>
        <div class="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 text-xs dark:border-slate-800">
          <span class="text-slate-500 dark:text-slate-400">{{ d.licenseNumber || '—' }}</span>
          <select
            :value="d.status"
            class="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-bold text-navy-900 dark:border-slate-700 dark:bg-navy-900 dark:text-white"
            @change="updateDriverStatus(d.id, ($event.target as HTMLSelectElement).value)"
          >
            <option value="active">{{ locale === 'ar' ? 'نشط' : 'Active' }}</option>
            <option value="off_duty">{{ locale === 'ar' ? 'إجازة' : 'Off Duty' }}</option>
          </select>
        </div>
      </div>
      <p v-if="drivers.length === 0" class="col-span-full py-10 text-center text-sm text-slate-500">
        {{ locale === 'ar' ? 'لا يوجد سائقون مسجلون بعد' : 'No drivers added yet' }}
      </p>
    </div>

    <!-- Modal -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div class="glass-card-3d w-full max-w-md rounded-3xl p-6">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-black text-navy-900 dark:text-white">
            {{ mode === 'vehicles' ? t('admin.addVehicle') : t('admin.addDriver') }}
          </h3>
          <button type="button" class="rounded-lg p-1.5 text-slate-400" @click="showModal = false">
            <X class="h-5 w-5" />
          </button>
        </div>

        <form v-if="mode === 'vehicles'" class="mt-5 space-y-3.5" @submit.prevent="saveVehicle">
          <input v-model="vForm.modelName" required :placeholder="locale === 'ar' ? 'الموديل (مثال: مرسيدس S-Class 2025)' : 'Model Name'" class="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-navy-900 dark:text-white" />
          <input v-model="vForm.plateNumber" required :placeholder="locale === 'ar' ? 'رقم اللوحة' : 'Plate Number'" class="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-navy-900 dark:text-white" />
          <select v-model="vForm.vehicleType" class="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-navy-900 dark:text-white">
            <option value="limousine">{{ t('fleet.vehicles.limousine.name') }}</option>
            <option value="hiace">{{ t('fleet.vehicles.hiace.name') }}</option>
            <option value="coaster">{{ t('fleet.vehicles.coaster.name') }}</option>
            <option value="coach50">{{ t('fleet.vehicles.coach50.name') }}</option>
          </select>
          <input v-model.number="vForm.capacity" type="number" min="1" :placeholder="locale === 'ar' ? 'السعة (عدد الركاب)' : 'Capacity'" class="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-navy-900 dark:text-white" />
          <button type="submit" :disabled="isSaving" class="gold-btn w-full rounded-xl py-3 text-sm font-extrabold">
            {{ locale === 'ar' ? 'حفظ المركبة' : 'Save Vehicle' }}
          </button>
        </form>

        <form v-else class="mt-5 space-y-3.5" @submit.prevent="saveDriver">
          <input v-model="dForm.name" required :placeholder="locale === 'ar' ? 'اسم الكابتن' : 'Captain Name'" class="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-navy-900 dark:text-white" />
          <input v-model="dForm.phone" required :placeholder="locale === 'ar' ? 'رقم الهاتف' : 'Phone'" class="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-navy-900 dark:text-white" />
          <input v-model="dForm.licenseNumber" :placeholder="locale === 'ar' ? 'رقم الرخصة (اختياري)' : 'License Number'" class="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-navy-900 dark:text-white" />
          <button type="submit" :disabled="isSaving" class="gold-btn w-full rounded-xl py-3 text-sm font-extrabold">
            {{ locale === 'ar' ? 'حفظ الكابتن' : 'Save Captain' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>
