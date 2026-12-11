import { deleteVehicle } from '../../utils/db'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Missing ID' })

  const ok = await deleteVehicle(id)
  if (!ok) throw createError({ statusCode: 404, statusMessage: 'Vehicle not found' })
  return { success: true }
})
