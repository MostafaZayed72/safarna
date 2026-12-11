import { createContract, type ContractRecord } from '../../utils/db'

export default defineEventHandler(async (event) => {
  const body = await readBody<Partial<ContractRecord>>(event)
  if (!body?.companyName || !body?.contactPerson || !body?.phone || !body?.routeFrom || !body?.routeTo) {
    throw createError({ statusCode: 400, statusMessage: 'يرجى استكمال بيانات التعاقد المطلوبة' })
  }

  const record: ContractRecord = {
    id: `CTR-${Date.now().toString().slice(-6)}`,
    companyName: body.companyName.trim(),
    contactPerson: body.contactPerson.trim(),
    phone: body.phone.trim(),
    email: body.email?.trim() || '',
    routeFrom: body.routeFrom.trim(),
    routeTo: body.routeTo.trim(),
    vehicleType: body.vehicleType || 'hiace',
    vehiclesCount: Number(body.vehiclesCount || 1),
    shiftTime: body.shiftTime || '08:00',
    monthlyFee: Number(body.monthlyFee || 0),
    status: body.status || 'active',
    startDate: body.startDate || new Date().toISOString().split('T')[0]!,
    notes: body.notes?.trim() || '',
    createdAt: new Date().toISOString()
  }

  const contract = await createContract(record)
  return { success: true, contract }
})
