import { readJsonFile, writeJsonFile } from '../../utils/storage'
import type { BookingRecord } from '../../utils/mailer'

const VALID_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'] as const

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const body = await readBody<{ status?: BookingRecord['status'] }>(event)

  if (!id || !body?.status || !VALID_STATUSES.includes(body.status)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid booking ID or status' })
  }

  const bookings = await readJsonFile<BookingRecord[]>('bookings.json', [])
  const idx = bookings.findIndex((b) => b.id === id)
  if (idx === -1) {
    throw createError({ statusCode: 404, statusMessage: 'Booking not found' })
  }

  bookings[idx] = { ...bookings[idx], status: body.status }
  await writeJsonFile('bookings.json', bookings)

  return { success: true, booking: bookings[idx] }
})
