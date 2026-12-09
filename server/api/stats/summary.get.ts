import { readJsonFile } from '../../utils/storage'
import type { BookingRecord } from '../../utils/mailer'

export default defineEventHandler(async () => {
  const bookings = await readJsonFile<BookingRecord[]>('bookings.json', [])
  const summary = {
    total: bookings.length,
    pending: bookings.filter((b) => b.status === 'pending').length,
    confirmed: bookings.filter((b) => b.status === 'confirmed').length,
    completed: bookings.filter((b) => b.status === 'completed').length,
    cancelled: bookings.filter((b) => b.status === 'cancelled').length,
    byVehicle: {
      limousine: bookings.filter((b) => b.vehicleType === 'limousine').length,
      hiace: bookings.filter((b) => b.vehicleType === 'hiace').length,
      coaster: bookings.filter((b) => b.vehicleType === 'coaster').length,
      coach50: bookings.filter((b) => b.vehicleType === 'coach50').length
    }
  }
  return { summary }
})
