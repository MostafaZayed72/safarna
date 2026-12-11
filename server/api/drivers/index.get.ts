import { listDrivers } from '../../utils/db'

export default defineEventHandler(async () => {
  const drivers = await listDrivers()
  return { drivers }
})
