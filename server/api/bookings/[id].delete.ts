import { deleteBooking } from '../../utils/db'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Missing booking ID' })
  }

  const ok = await deleteBooking(id)
  if (!ok) {
    throw createError({ statusCode: 404, statusMessage: 'Booking not found' })
  }

  return { success: true }
})
