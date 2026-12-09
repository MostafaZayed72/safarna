import { readJsonFile } from '../../utils/storage'
import type { BookingRecord } from '../../utils/mailer'

export default defineEventHandler(async () => {
  const bookings = await readJsonFile<BookingRecord[]>('bookings.json', [])
  return {
    bookings: bookings.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }
})
