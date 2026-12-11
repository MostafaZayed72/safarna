import { updateVehicle, type VehicleRecord } from '../../utils/db'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const body = await readBody<Partial<VehicleRecord>>(event)
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Missing ID' })

  const updated = await updateVehicle(id, body || {})
  if (!updated) throw createError({ statusCode: 404, statusMessage: 'Vehicle not found' })
  return { success: true, vehicle: updated }
})
