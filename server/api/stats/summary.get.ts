import { listBookings, listContracts, listDrivers, listVehicles } from '../../utils/db'
import { isSupabaseConfigured } from '../../utils/supabase'

export default defineEventHandler(async () => {
  const [bookings, contracts, vehicles, drivers] = await Promise.all([
    listBookings(),
    listContracts(),
    listVehicles(),
    listDrivers()
  ])

  const activeBookings = bookings.filter((b) => b.status !== 'cancelled')
  const bookingsRevenue = activeBookings
    .filter((b) => b.status === 'confirmed' || b.status === 'completed')
    .reduce((sum, b) => sum + Number(b.estimatedPrice || 0), 0)

  const activeContracts = contracts.filter((c) => c.status === 'active')
  const contractsMonthlyRevenue = activeContracts.reduce((sum, c) => sum + Number(c.monthlyFee || 0), 0)

  // Top Routes
  const routeMap = new Map<string, { route: string; count: number; revenue: number }>()
  for (const b of bookings) {
    const key = `${b.fromGov} ⬅ ${b.toGov}`
    const prev = routeMap.get(key) || { route: key, count: 0, revenue: 0 }
    prev.count += 1
    if (b.status === 'confirmed' || b.status === 'completed') {
      prev.revenue += Number(b.estimatedPrice || 0)
    }
    routeMap.set(key, prev)
  }
  const topRoutes = Array.from(routeMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)

  // Last 7 days trend
  const last7Days: { date: string; count: number }[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const iso = d.toISOString().split('T')[0]!
    const count = bookings.filter((b) => (b.createdAt || '').startsWith(iso)).length
    last7Days.push({ date: iso.slice(5), count })
  }

  return {
    supabaseConnected: isSupabaseConfigured(),
    summary: {
      total: bookings.length,
      pending: bookings.filter((b) => b.status === 'pending').length,
      confirmed: bookings.filter((b) => b.status === 'confirmed').length,
      completed: bookings.filter((b) => b.status === 'completed').length,
      cancelled: bookings.filter((b) => b.status === 'cancelled').length,
      employeeCount: bookings.filter((b) => b.purpose === 'employee').length,
      tripCount: bookings.filter((b) => b.purpose !== 'employee').length,
      bookingsRevenue,
      contractsTotal: contracts.length,
      contractsActive: activeContracts.length,
      contractsMonthlyRevenue,
      vehiclesTotal: vehicles.length,
      vehiclesAvailable: vehicles.filter((v) => v.status === 'available').length,
      driversTotal: drivers.length,
      driversActive: drivers.filter((d) => d.status === 'active').length,
      byVehicle: {
        limousine: bookings.filter((b) => b.vehicleType === 'limousine').length,
        hiace: bookings.filter((b) => b.vehicleType === 'hiace').length,
        coaster: bookings.filter((b) => b.vehicleType === 'coaster').length,
        coach50: bookings.filter((b) => b.vehicleType === 'coach50').length
      },
      topRoutes,
      last7Days
    }
  }
})
