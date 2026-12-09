import { readJsonFile, writeJsonFile } from '../../utils/storage'
import { sendBookingEmail, type BookingRecord } from '../../utils/mailer'

const VALID_VEHICLES = ['limousine', 'hiace', 'coaster', 'coach50'] as const

export default defineEventHandler(async (event) => {
  const body = await readBody<Partial<BookingRecord>>(event)

  if (
    !body?.vehicleType ||
    !VALID_VEHICLES.includes(body.vehicleType) ||
    !body.fromGov ||
    !body.toGov ||
    !body.date ||
    !body.time ||
    !body.customerName ||
    !body.customerPhone
  ) {
    throw createError({ statusCode: 400, statusMessage: 'يرجى استكمال جميع الحقول المطلوبة' })
  }

  if (body.fromGov === body.toGov) {
    throw createError({ statusCode: 400, statusMessage: 'لا يمكن أن تكون محافظة الوصول هي نفس محافظة الانطلاق' })
  }

  const bookings = await readJsonFile<BookingRecord[]>('bookings.json', [])
  const randomCode = Math.floor(1000 + Math.random() * 9000)
  const id = `SAF-${new Date().getFullYear()}-${randomCode}`

  const newBooking: BookingRecord = {
    id,
    purpose: body.purpose === 'employee' ? 'employee' : 'trip',
    vehicleType: body.vehicleType,
    fromGov: body.fromGov,
    toGov: body.toGov,
    date: body.date,
    time: body.time,
    tripType: body.tripType === 'roundTrip' ? 'roundTrip' : 'oneWay',
    customerName: body.customerName.trim(),
    customerPhone: body.customerPhone.trim(),
    customerEmail: body.customerEmail?.trim() || '',
    notes: body.notes?.trim() || '',
    status: 'pending',
    emailSent: false,
    createdAt: new Date().toISOString()
  }

  let emailResult = { sent: false, reason: 'UNKNOWN' }
  try {
    emailResult = await sendBookingEmail(newBooking)
    newBooking.emailSent = emailResult.sent
  } catch (err) {
    console.error('[Safarna Mailer] Failed to send email:', err)
  }

  bookings.unshift(newBooking)
  await writeJsonFile('bookings.json', bookings)

  return {
    success: true,
    booking: newBooking,
    emailSent: emailResult.sent
  }
})
