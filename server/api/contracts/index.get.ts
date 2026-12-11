import { listContracts } from '../../utils/db'

export default defineEventHandler(async () => {
  const contracts = await listContracts()
  return { contracts }
})
