<script setup lang="ts">
import { ArrowLeftRight, Calendar, CheckCircle2, Clock, Mail, MapPin, Phone, Send, Sparkles, User } from 'lucide-vue-next'
import { EGYPT_GOVERNORATES } from '~/composables/useGovernorates'

type VehicleId = 'limousine' | 'hiace' | 'coaster' | 'coach50'

const props = defineProps<{
  selectedVehicle?: VehicleId
}>()

const { t, locale } = useI18n()

const vehicleOptions: { id: VehicleId; image: string }[] = [
  { id: 'limousine', image: '/images/fleet/limousine.jpg' },
  { id: 'hiace', image: '/images/fleet/hiace.jpg' },
  { id: 'coaster', image: '/images/fleet/coaster.jpg' },
  { id: 'coach50', image: '/images/fleet/coach50.jpg' }
]

const todayStr = new Date().toISOString().split('T')[0]

const form = reactive({
  purpose: 'trip' as 'employee' | 'trip',
  vehicleType: (props.selectedVehicle || 'limousine') as VehicleId,
  fromGov: 'القاهرة',
  toGov: 'الإسكندرية',
  date: todayStr,
  time: '09:00',
  tripType: 'oneWay' as 'oneWay' | 'roundTrip',
  customerName: '',
  customerPhone: '',
  customerEmail: '',
  notes: ''
})

watch(
  () => props.selectedVehicle,
  (val) => {
    if (val) form.vehicleType = val
  }
)

const isSubmitting = ref(false)
const errorMsg = ref('')
const bookingSuccess = ref<{ id: string; emailSent: boolean } | null>(null)

const swapGovernorates = () => {
  const temp = form.fromGov
  form.fromGov = form.toGov
  form.toGov = temp
}

const submitBooking = async () => {
  errorMsg.value = ''

  if (!form.fromGov || !form.toGov || !form.date || !form.time || !form.customerName.trim() || !form.customerPhone.trim()) {
    errorMsg.value = t('booking.errorRequired')
    return
  }

  if (form.fromGov === form.toGov) {
    errorMsg.value = t('booking.errorSameGov')
    return
  }

  isSubmitting.value = true
  try {
    const res = await $fetch<{ success: boolean; booking: { id: string }; emailSent: boolean }>('/api/bookings/create', {
      method: 'POST',
      body: { ...form }
    })
    if (res?.success) {
      bookingSuccess.value = { id: res.booking.id, emailSent: res.emailSent }
    }
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || err?.message || t('booking.errorRequired')
  } finally {
    isSubmitting.value = false
  }
}

const resetForm = () => {
  bookingSuccess.value = null
  form.customerName = ''
  form.customerPhone = ''
  form.customerEmail = ''
  form.notes = ''
}
</script>

<template>
  <section id="booking" class="relative overflow-hidden bg-white py-24 dark:bg-navy-950">
    <div class="pointer-events-none absolute -top-32 end-0 h-96 w-96 rounded-full bg-gold-500/10 blur-3xl" />
    <div class="pointer-events-none absolute -bottom-32 start-0 h-96 w-96 rounded-full bg-sapphire-500/15 blur-3xl" />

    <div class="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
      <!-- Header -->
      <div class="text-center" data-aos="fade-up">
        <span class="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-slate-100 px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-gold-600 dark:border-gold-400/35 dark:bg-navy-800/80 dark:text-gold-300">
          <Sparkles class="h-3.5 w-3.5" />
          {{ t('booking.badge') }}
        </span>
        <h2 class="mt-4 text-3xl font-black text-navy-900 dark:text-white sm:text-4xl lg:text-5xl">
          {{ t('booking.title') }}
        </h2>
        <p class="mx-auto mt-4 max-w-2xl text-base text-slate-600 dark:text-slate-300">
          {{ t('booking.subtitle') }}
        </p>
      </div>

      <!-- Main 3D Glass Booking Container -->
      <div class="glass-card-3d mt-12 rounded-3xl p-6 sm:p-10" data-aos="zoom-in-up">
        <!-- Success Ticket View -->
        <div v-if="bookingSuccess" class="py-10 text-center">
          <div class="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-500 shadow-[0_0_40px_rgba(16,185,129,0.35)] dark:text-emerald-400">
            <CheckCircle2 class="h-11 w-11" />
          </div>
          <h3 class="mt-6 text-2xl font-black text-navy-900 dark:text-white sm:text-3xl">
            {{ t('booking.successTitle') }}
          </h3>
          <p class="mt-3 text-slate-600 dark:text-slate-300">
            {{ t('booking.successDesc') }}
          </p>
          <div class="mx-auto mt-4 inline-block rounded-2xl border border-gold-500/50 bg-amber-50 px-8 py-3 text-2xl font-black tracking-widest gold-gradient-text dark:border-gold-400/50 dark:bg-navy-900">
            {{ bookingSuccess.id }}
          </div>
          <p class="mt-4 text-sm text-slate-500 dark:text-slate-400">
            {{ t('booking.successNote') }}
          </p>

          <button
            type="button"
            class="gold-btn mt-8 rounded-2xl px-8 py-3.5 text-sm font-extrabold"
            @click="resetForm"
          >
            {{ t('booking.newBooking') }}
          </button>
        </div>

        <!-- Booking Form -->
        <form v-else class="space-y-8" @submit.prevent="submitBooking">
          <!-- Service Purpose Toggle -->
          <div>
            <label class="mb-3 block text-sm font-extrabold text-gold-600 dark:text-gold-300">
              {{ t('booking.purposeLabel') }}
            </label>
            <div class="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-slate-100 p-1.5 dark:border-slate-700 dark:bg-navy-900/90">
              <button
                type="button"
                :class="[
                  'rounded-xl py-3 text-xs font-extrabold transition sm:text-sm',
                  form.purpose === 'employee'
                    ? 'bg-gold-500 text-white shadow-md'
                    : 'text-slate-600 hover:text-navy-900 dark:text-slate-300 dark:hover:text-white'
                ]"
                @click="form.purpose = 'employee'"
              >
                {{ t('booking.purposeEmployee') }}
              </button>
              <button
                type="button"
                :class="[
                  'rounded-xl py-3 text-xs font-extrabold transition sm:text-sm',
                  form.purpose === 'trip'
                    ? 'bg-gold-500 text-white shadow-md'
                    : 'text-slate-600 hover:text-navy-900 dark:text-slate-300 dark:hover:text-white'
                ]"
                @click="form.purpose = 'trip'"
              >
                {{ t('booking.purposeTrip') }}
              </button>
            </div>
          </div>

          <!-- Step 1: Select Vehicle -->
          <div>
            <h3 class="mb-4 text-base font-extrabold text-gold-600 dark:text-gold-300">
              {{ t('booking.step1') }}
            </h3>
            <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <button
                v-for="v in vehicleOptions"
                :key="v.id"
                type="button"
                :class="[
                  'group relative overflow-hidden rounded-2xl border p-3 text-start transition-all duration-300',
                  form.vehicleType === v.id
                    ? 'border-gold-500 bg-amber-50/90 shadow-[0_0_25px_rgba(245,196,81,0.3)] -translate-y-1 dark:border-gold-400 dark:bg-navy-800/95'
                    : 'border-slate-200 bg-white/80 hover:border-gold-500/40 dark:border-slate-700/70 dark:bg-navy-900/60'
                ]"
                @click="form.vehicleType = v.id"
              >
                <div class="h-24 overflow-hidden rounded-xl bg-navy-950">
                  <img
                    :src="v.image"
                    :alt="t(`fleet.vehicles.${v.id}.name`)"
                    loading="lazy"
                    decoding="async"
                    class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <p class="mt-3 text-sm font-extrabold text-navy-900 dark:text-white">
                  {{ t(`fleet.vehicles.${v.id}.name`) }}
                </p>
                <p class="mt-0.5 text-xs font-semibold text-gold-600 dark:text-gold-300">
                  {{ t(`fleet.vehicles.${v.id}.capacity`) }}
                </p>
              </button>
            </div>
          </div>

          <!-- Step 2: Route & Schedule -->
          <div>
            <h3 class="mb-4 text-base font-extrabold text-gold-600 dark:text-gold-300">
              {{ t('booking.step2') }}
            </h3>
            <div class="grid gap-5 md:grid-cols-12">
              <!-- From Governorate -->
              <div class="md:col-span-5">
                <label class="mb-2 flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                  <MapPin class="h-4 w-4 text-gold-500 dark:text-gold-400" />
                  {{ t('booking.fromLabel') }}
                </label>
                <select
                  v-model="form.fromGov"
                  class="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-sm font-semibold text-navy-900 outline-none transition focus:border-gold-500 dark:border-slate-700 dark:bg-navy-900/90 dark:text-white dark:focus:border-gold-400"
                >
                  <option
                    v-for="g in EGYPT_GOVERNORATES"
                    :key="g.id"
                    :value="locale === 'ar' ? g.ar : g.en"
                  >
                    {{ locale === 'ar' ? g.ar : g.en }}
                  </option>
                </select>
              </div>

              <!-- Swap Button -->
              <div class="flex items-end justify-center md:col-span-2">
                <button
                  type="button"
                  class="flex h-12 w-12 items-center justify-center rounded-xl border border-gold-500/40 bg-white text-gold-600 transition hover:rotate-180 hover:bg-amber-50 dark:bg-navy-800 dark:text-gold-400 dark:hover:bg-navy-700"
                  title="Swap"
                  @click="swapGovernorates"
                >
                  <ArrowLeftRight class="h-5 w-5" />
                </button>
              </div>

              <!-- To Governorate -->
              <div class="md:col-span-5">
                <label class="mb-2 flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                  <MapPin class="h-4 w-4 text-sapphire-500 dark:text-sapphire-400" />
                  {{ t('booking.toLabel') }}
                </label>
                <select
                  v-model="form.toGov"
                  class="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-sm font-semibold text-navy-900 outline-none transition focus:border-gold-500 dark:border-slate-700 dark:bg-navy-900/90 dark:text-white dark:focus:border-gold-400"
                >
                  <option
                    v-for="g in EGYPT_GOVERNORATES"
                    :key="g.id"
                    :value="locale === 'ar' ? g.ar : g.en"
                  >
                    {{ locale === 'ar' ? g.ar : g.en }}
                  </option>
                </select>
              </div>

              <!-- Date -->
              <div class="md:col-span-4">
                <label class="mb-2 flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                  <Calendar class="h-4 w-4 text-gold-500 dark:text-gold-400" />
                  {{ t('booking.dateLabel') }}
                </label>
                <input
                  v-model="form.date"
                  type="date"
                  :min="todayStr"
                  required
                  class="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-sm font-semibold text-navy-900 outline-none transition focus:border-gold-500 dark:border-slate-700 dark:bg-navy-900/90 dark:text-white dark:focus:border-gold-400"
                />
              </div>

              <!-- Time -->
              <div class="md:col-span-4">
                <label class="mb-2 flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                  <Clock class="h-4 w-4 text-gold-500 dark:text-gold-400" />
                  {{ t('booking.timeLabel') }}
                </label>
                <input
                  v-model="form.time"
                  type="time"
                  required
                  class="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-sm font-semibold text-navy-900 outline-none transition focus:border-gold-500 dark:border-slate-700 dark:bg-navy-900/90 dark:text-white dark:focus:border-gold-400"
                />
              </div>

              <!-- Trip Type -->
              <div class="md:col-span-4">
                <label class="mb-2 block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {{ t('booking.tripTypeLabel') }}
                </label>
                <div class="grid grid-cols-2 gap-2 rounded-xl border border-slate-300 bg-slate-100 p-1.5 dark:border-slate-700 dark:bg-navy-900/90">
                  <button
                    type="button"
                    :class="[
                      'rounded-lg py-2.5 text-xs font-extrabold transition',
                      form.tripType === 'oneWay' ? 'bg-gold-500 text-white' : 'text-slate-600 hover:text-navy-900 dark:text-slate-300 dark:hover:text-white'
                    ]"
                    @click="form.tripType = 'oneWay'"
                  >
                    {{ t('booking.oneWay') }}
                  </button>
                  <button
                    type="button"
                    :class="[
                      'rounded-lg py-2.5 text-xs font-extrabold transition',
                      form.tripType === 'roundTrip' ? 'bg-gold-500 text-white' : 'text-slate-600 hover:text-navy-900 dark:text-slate-300 dark:hover:text-white'
                    ]"
                    @click="form.tripType = 'roundTrip'"
                  >
                    {{ t('booking.roundTrip') }}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Step 3: Contact Details -->
          <div>
            <h3 class="mb-4 text-base font-extrabold text-gold-600 dark:text-gold-300">
              {{ t('booking.step3') }}
            </h3>
            <div class="grid gap-5 md:grid-cols-3">
              <div>
                <label class="mb-2 flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                  <User class="h-4 w-4 text-gold-500 dark:text-gold-400" />
                  {{ t('booking.nameLabel') }}
                </label>
                <input
                  v-model="form.customerName"
                  type="text"
                  required
                  :placeholder="t('booking.namePlaceholder')"
                  class="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-sm font-semibold text-navy-900 placeholder-slate-400 outline-none transition focus:border-gold-500 dark:border-slate-700 dark:bg-navy-900/90 dark:text-white dark:placeholder-slate-500 dark:focus:border-gold-400"
                />
              </div>

              <div>
                <label class="mb-2 flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                  <Phone class="h-4 w-4 text-gold-500 dark:text-gold-400" />
                  {{ t('booking.phoneLabel') }}
                </label>
                <input
                  v-model="form.customerPhone"
                  type="tel"
                  required
                  :placeholder="t('booking.phonePlaceholder')"
                  class="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-sm font-semibold text-navy-900 placeholder-slate-400 outline-none transition focus:border-gold-500 dark:border-slate-700 dark:bg-navy-900/90 dark:text-white dark:placeholder-slate-500 dark:focus:border-gold-400"
                />
              </div>

              <div>
                <label class="mb-2 flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                  <Mail class="h-4 w-4 text-sapphire-500 dark:text-sapphire-400" />
                  {{ t('booking.emailLabel') }}
                </label>
                <input
                  v-model="form.customerEmail"
                  type="email"
                  placeholder="name@example.com"
                  class="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-sm font-semibold text-navy-900 placeholder-slate-400 outline-none transition focus:border-gold-500 dark:border-slate-700 dark:bg-navy-900/90 dark:text-white dark:placeholder-slate-500 dark:focus:border-gold-400"
                />
              </div>
            </div>

            <div class="mt-5">
              <label class="mb-2 block text-xs font-bold text-slate-700 dark:text-slate-300">
                {{ t('booking.notesLabel') }}
              </label>
              <textarea
                v-model="form.notes"
                rows="3"
                :placeholder="t('booking.notesPlaceholder')"
                class="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-navy-900 placeholder-slate-400 outline-none transition focus:border-gold-500 dark:border-slate-700 dark:bg-navy-900/90 dark:text-white dark:placeholder-slate-500 dark:focus:border-gold-400"
              />
            </div>
          </div>

          <!-- Error Banner -->
          <div
            v-if="errorMsg"
            class="rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-sm font-bold text-rose-300"
          >
            {{ errorMsg }}
          </div>

          <!-- Submit Button -->
          <button
            type="submit"
            :disabled="isSubmitting"
            class="gold-btn flex w-full items-center justify-center gap-3 rounded-2xl py-4 text-base font-black disabled:opacity-60"
          >
            <Send class="h-5 w-5" />
            <span>{{ isSubmitting ? t('booking.submitting') : t('booking.submitBtn') }}</span>
          </button>
        </form>
      </div>
    </div>
  </section>
</template>
