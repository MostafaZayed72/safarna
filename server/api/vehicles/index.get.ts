import { listVehicles } from '../../utils/db'

export default defineEventHandler(async () => {
  const vehicles = await listVehicles()
  return { vehicles }
})
