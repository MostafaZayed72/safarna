import { updateContract, type ContractRecord } from '../../utils/db'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const body = await readBody<Partial<ContractRecord>>(event)
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Missing ID' })

  const updated = await updateContract(id, body || {})
  if (!updated) throw createError({ statusCode: 404, statusMessage: 'Contract not found' })
  return { success: true, contract: updated }
})
