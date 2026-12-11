import { listBookings } from '../../utils/db'

export default defineEventHandler(async () => {
  const bookings = await listBookings()
  return { bookings }
})
