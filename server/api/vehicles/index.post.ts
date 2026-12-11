import { createVehicle, type VehicleRecord } from '../../utils/db'

export default defineEventHandler(async (event) => {
  const body = await readBody<Partial<VehicleRecord>>(event)
  if (!body?.plateNumber || !body?.modelName || !body?.vehicleType) {
    throw createError({ statusCode: 400, statusMessage: 'يرجى إدخال رقم اللوحة والموديل والفئة' })
  }

  const record: VehicleRecord = {
    id: `VEH-${Date.now().toString().slice(-6)}`,
    plateNumber: body.plateNumber.trim(),
    modelName: body.modelName.trim(),
    vehicleType: body.vehicleType,
    capacity: Number(body.capacity || 4),
    status: body.status || 'available',
    notes: body.notes?.trim() || '',
    createdAt: new Date().toISOString()
  }

  const vehicle = await createVehicle(record)
  return { success: true, vehicle }
})
