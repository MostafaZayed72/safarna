import { createDriver, type DriverRecord } from '../../utils/db'

export default defineEventHandler(async (event) => {
  const body = await readBody<Partial<DriverRecord>>(event)
  if (!body?.name || !body?.phone) {
    throw createError({ statusCode: 400, statusMessage: 'يرجى إدخال اسم الكابتن ورقم الهاتف' })
  }

  const record: DriverRecord = {
    id: `DRV-${Date.now().toString().slice(-6)}`,
    name: body.name.trim(),
    phone: body.phone.trim(),
    licenseNumber: body.licenseNumber?.trim() || '',
    assignedVehicleId: body.assignedVehicleId || null,
    status: body.status || 'active',
    notes: body.notes?.trim() || '',
    createdAt: new Date().toISOString()
  }

  const driver = await createDriver(record)
  return { success: true, driver }
})
