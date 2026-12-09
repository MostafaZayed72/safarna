import { readJsonFile, writeJsonFile } from '../../utils/storage'
import type { BookingRecord } from '../../utils/mailer'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Missing booking ID' })
  }

  const bookings = await readJsonFile<BookingRecord[]>('bookings.json', [])
  const filtered = bookings.filter((b) => b.id !== id)

  if (filtered.length === bookings.length) {
    throw createError({ statusCode: 404, statusMessage: 'Booking not found' })
  }

  await writeJsonFile('bookings.json', filtered)
  return { success: true }
})
