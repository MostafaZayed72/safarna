import { deleteDriver } from '../../utils/db'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Missing ID' })

  const ok = await deleteDriver(id)
  if (!ok) throw createError({ statusCode: 404, statusMessage: 'Driver not found' })
  return { success: true }
})
