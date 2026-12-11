import { updateDriver, type DriverRecord } from '../../utils/db'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const body = await readBody<Partial<DriverRecord>>(event)
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Missing ID' })

  const updated = await updateDriver(id, body || {})
  if (!updated) throw createError({ statusCode: 404, statusMessage: 'Driver not found' })
  return { success: true, driver: updated }
})
