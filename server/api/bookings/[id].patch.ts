import { updateBooking } from '../../utils/db'
import type { BookingRecord } from '../../utils/mailer'

const VALID_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'] as const

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const body = await readBody<{
    status?: BookingRecord['status']
    estimatedPrice?: number
    driverId?: string | null
    vehicleId?: string | null
    notes?: string
  }>(event)

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Missing booking ID' })
  }

  if (body?.status && !VALID_STATUSES.includes(body.status)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid booking status' })
  }

  const updated = await updateBooking(id, {
    ...(body?.status !== undefined ? { status: body.status } : {}),
    ...(body?.estimatedPrice !== undefined ? { estimatedPrice: Number(body.estimatedPrice) } : {}),
    ...(body?.driverId !== undefined ? { driverId: body.driverId } : {}),
    ...(body?.vehicleId !== undefined ? { vehicleId: body.vehicleId } : {}),
    ...(body?.notes !== undefined ? { notes: body.notes } : {})
  })

  if (!updated) {
    throw createError({ statusCode: 404, statusMessage: 'Booking not found' })
  }

  return { success: true, booking: updated }
})
