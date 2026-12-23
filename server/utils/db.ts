import { getSupabaseClient } from './supabase'
import { readJsonFile, writeJsonFile } from './storage'
import type { BookingRecord, SiteSettings } from './mailer'

export interface ContractRecord {
  id: string
  companyName: string
  contactPerson: string
  phone: string
  email?: string
  routeFrom: string
  routeTo: string
  vehicleType: 'limousine' | 'hiace' | 'coaster' | 'coach50'
  vehiclesCount: number
  shiftTime: string
  monthlyFee: number
  status: 'active' | 'paused' | 'ended'
  startDate: string
  notes?: string
  createdAt: string
}

export interface VehicleRecord {
  id: string
  plateNumber: string
  modelName: string
  vehicleType: 'limousine' | 'hiace' | 'coaster' | 'coach50'
  capacity: number
  status: 'available' | 'on_trip' | 'maintenance'
  notes?: string
  createdAt: string
}

export interface DriverRecord {
  id: string
  name: string
  phone: string
  licenseNumber?: string
  assignedVehicleId?: string | null
  status: 'active' | 'off_duty'
  notes?: string
  createdAt: string
}

export interface GalleryPhotoRecord {
  id: string
  title: string
  category: string
  imageData: string
  createdAt: string
}

export interface GalleryCategoryRecord {
  id: string
  nameAr: string
  nameEn: string
  sortOrder: number
  createdAt: string
}

export const DEFAULT_GALLERY_CATEGORIES: GalleryCategoryRecord[] = [
  { id: 'fleet', nameAr: 'الأسطول', nameEn: 'Fleet', sortOrder: 1, createdAt: '' },
  { id: 'employees', nameAr: 'نقل الموظفين', nameEn: 'Employee Shuttles', sortOrder: 2, createdAt: '' },
  { id: 'trips', nameAr: 'الرحلات السياحية', nameEn: 'Tourist Trips', sortOrder: 3, createdAt: '' },
  { id: 'events', nameAr: 'المناسبات والمؤتمرات', nameEn: 'Events & Conferences', sortOrder: 4, createdAt: '' }
]

// --- Mappers ---
function mapBookingFromDb(row: any): BookingRecord {
  return {
    id: row.id,
    purpose: row.purpose || 'trip',
    vehicleType: row.vehicle_type,
    fromGov: row.from_gov,
    toGov: row.to_gov,
    date: row.trip_date,
    time: row.trip_time,
    tripType: row.trip_type || 'oneWay',
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerEmail: row.customer_email || '',
    notes: row.notes || '',
    estimatedPrice: Number(row.estimated_price || 0),
    driverId: row.driver_id || null,
    vehicleId: row.vehicle_id || null,
    status: row.status || 'pending',
    emailSent: Boolean(row.email_sent),
    createdAt: row.created_at
  }
}

function mapContractFromDb(row: any): ContractRecord {
  return {
    id: row.id,
    companyName: row.company_name,
    contactPerson: row.contact_person,
    phone: row.phone,
    email: row.email || '',
    routeFrom: row.route_from,
    routeTo: row.route_to,
    vehicleType: row.vehicle_type,
    vehiclesCount: Number(row.vehicles_count || 1),
    shiftTime: row.shift_time || '08:00',
    monthlyFee: Number(row.monthly_fee || 0),
    status: row.status || 'active',
    startDate: row.start_date,
    notes: row.notes || '',
    createdAt: row.created_at
  }
}

function mapVehicleFromDb(row: any): VehicleRecord {
  return {
    id: row.id,
    plateNumber: row.plate_number,
    modelName: row.model_name,
    vehicleType: row.vehicle_type,
    capacity: Number(row.capacity || 4),
    status: row.status || 'available',
    notes: row.notes || '',
    createdAt: row.created_at
  }
}

function mapDriverFromDb(row: any): DriverRecord {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    licenseNumber: row.license_number || '',
    assignedVehicleId: row.assigned_vehicle_id || null,
    status: row.status || 'active',
    notes: row.notes || '',
    createdAt: row.created_at
  }
}

function mapGalleryFromDb(row: any): GalleryPhotoRecord {
  return {
    id: row.id,
    title: row.title || '',
    category: row.category || 'fleet',
    imageData: row.image_data,
    createdAt: row.created_at
  }
}

// --- Bookings ---
export async function listBookings(): Promise<BookingRecord[]> {
  const sb = getSupabaseClient()
  if (sb) {
    const { data, error } = await sb
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error && data) return data.map(mapBookingFromDb)
  }
  const local = await readJsonFile<BookingRecord[]>('bookings.json', [])
  return local.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export async function createBooking(booking: BookingRecord): Promise<BookingRecord> {
  const sb = getSupabaseClient()
  if (sb) {
    const { data, error } = await sb
      .from('bookings')
      .insert({
        id: booking.id,
        purpose: booking.purpose || 'trip',
        vehicle_type: booking.vehicleType,
        from_gov: booking.fromGov,
        to_gov: booking.toGov,
        trip_date: booking.date,
        trip_time: booking.time,
        trip_type: booking.tripType,
        customer_name: booking.customerName,
        customer_phone: booking.customerPhone,
        customer_email: booking.customerEmail || '',
        notes: booking.notes || '',
        estimated_price: booking.estimatedPrice || 0,
        driver_id: booking.driverId || null,
        vehicle_id: booking.vehicleId || null,
        status: booking.status,
        email_sent: Boolean(booking.emailSent),
        created_at: booking.createdAt
      })
      .select()
      .single()
    if (!error && data) return mapBookingFromDb(data)
  }
  const bookings = await readJsonFile<BookingRecord[]>('bookings.json', [])
  bookings.unshift(booking)
  await writeJsonFile('bookings.json', bookings)
  return booking
}

export async function updateBooking(
  id: string,
  patch: Partial<Pick<BookingRecord, 'status' | 'estimatedPrice' | 'driverId' | 'vehicleId' | 'notes'>>
): Promise<BookingRecord | null> {
  const sb = getSupabaseClient()
  if (sb) {
    const updateObj: Record<string, any> = {}
    if (patch.status !== undefined) updateObj.status = patch.status
    if (patch.estimatedPrice !== undefined) updateObj.estimated_price = patch.estimatedPrice
    if (patch.driverId !== undefined) updateObj.driver_id = patch.driverId || null
    if (patch.vehicleId !== undefined) updateObj.vehicle_id = patch.vehicleId || null
    if (patch.notes !== undefined) updateObj.notes = patch.notes

    const { data, error } = await sb
      .from('bookings')
      .update(updateObj)
      .eq('id', id)
      .select()
      .single()
    if (!error && data) return mapBookingFromDb(data)
    return null
  }

  const bookings = await readJsonFile<BookingRecord[]>('bookings.json', [])
  const idx = bookings.findIndex((b) => b.id === id)
  if (idx === -1) return null
  bookings[idx] = { ...bookings[idx]!, ...patch }
  await writeJsonFile('bookings.json', bookings)
  return bookings[idx]!
}

export async function deleteBooking(id: string): Promise<boolean> {
  const sb = getSupabaseClient()
  if (sb) {
    const { error } = await sb.from('bookings').delete().eq('id', id)
    return !error
  }
  const bookings = await readJsonFile<BookingRecord[]>('bookings.json', [])
  const filtered = bookings.filter((b) => b.id !== id)
  if (filtered.length === bookings.length) return false
  await writeJsonFile('bookings.json', filtered)
  return true
}

// --- Corporate Contracts ---
export async function listContracts(): Promise<ContractRecord[]> {
  const sb = getSupabaseClient()
  if (sb) {
    const { data, error } = await sb
      .from('corporate_contracts')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error && data) return data.map(mapContractFromDb)
  }
  return await readJsonFile<ContractRecord[]>('contracts.json', [])
}

export async function createContract(contract: ContractRecord): Promise<ContractRecord> {
  const sb = getSupabaseClient()
  if (sb) {
    const { data, error } = await sb
      .from('corporate_contracts')
      .insert({
        id: contract.id,
        company_name: contract.companyName,
        contact_person: contract.contactPerson,
        phone: contract.phone,
        email: contract.email || '',
        route_from: contract.routeFrom,
        route_to: contract.routeTo,
        vehicle_type: contract.vehicleType,
        vehicles_count: contract.vehiclesCount,
        shift_time: contract.shiftTime,
        monthly_fee: contract.monthlyFee,
        status: contract.status,
        start_date: contract.startDate,
        notes: contract.notes || '',
        created_at: contract.createdAt
      })
      .select()
      .single()
    if (!error && data) return mapContractFromDb(data)
  }
  const items = await readJsonFile<ContractRecord[]>('contracts.json', [])
  items.unshift(contract)
  await writeJsonFile('contracts.json', items)
  return contract
}

export async function updateContract(id: string, patch: Partial<ContractRecord>): Promise<ContractRecord | null> {
  const sb = getSupabaseClient()
  if (sb) {
    const updateObj: Record<string, any> = {}
    if (patch.companyName !== undefined) updateObj.company_name = patch.companyName
    if (patch.contactPerson !== undefined) updateObj.contact_person = patch.contactPerson
    if (patch.phone !== undefined) updateObj.phone = patch.phone
    if (patch.email !== undefined) updateObj.email = patch.email
    if (patch.routeFrom !== undefined) updateObj.route_from = patch.routeFrom
    if (patch.routeTo !== undefined) updateObj.route_to = patch.routeTo
    if (patch.vehicleType !== undefined) updateObj.vehicle_type = patch.vehicleType
    if (patch.vehiclesCount !== undefined) updateObj.vehicles_count = patch.vehiclesCount
    if (patch.shiftTime !== undefined) updateObj.shift_time = patch.shiftTime
    if (patch.monthlyFee !== undefined) updateObj.monthly_fee = patch.monthlyFee
    if (patch.status !== undefined) updateObj.status = patch.status
    if (patch.startDate !== undefined) updateObj.start_date = patch.startDate
    if (patch.notes !== undefined) updateObj.notes = patch.notes

    const { data, error } = await sb
      .from('corporate_contracts')
      .update(updateObj)
      .eq('id', id)
      .select()
      .single()
    if (!error && data) return mapContractFromDb(data)
    return null
  }
  const items = await readJsonFile<ContractRecord[]>('contracts.json', [])
  const idx = items.findIndex((c) => c.id === id)
  if (idx === -1) return null
  items[idx] = { ...items[idx]!, ...patch }
  await writeJsonFile('contracts.json', items)
  return items[idx]!
}

export async function deleteContract(id: string): Promise<boolean> {
  const sb = getSupabaseClient()
  if (sb) {
    const { error } = await sb.from('corporate_contracts').delete().eq('id', id)
    return !error
  }
  const items = await readJsonFile<ContractRecord[]>('contracts.json', [])
  const filtered = items.filter((c) => c.id !== id)
  if (filtered.length === items.length) return false
  await writeJsonFile('contracts.json', filtered)
  return true
}

// --- Vehicles ---
export async function listVehicles(): Promise<VehicleRecord[]> {
  const sb = getSupabaseClient()
  if (sb) {
    const { data, error } = await sb.from('vehicles').select('*').order('created_at', { ascending: false })
    if (!error && data) return data.map(mapVehicleFromDb)
  }
  return await readJsonFile<VehicleRecord[]>('vehicles.json', [])
}

export async function createVehicle(v: VehicleRecord): Promise<VehicleRecord> {
  const sb = getSupabaseClient()
  if (sb) {
    const { data, error } = await sb
      .from('vehicles')
      .insert({
        id: v.id,
        plate_number: v.plateNumber,
        model_name: v.modelName,
        vehicle_type: v.vehicleType,
        capacity: v.capacity,
        status: v.status,
        notes: v.notes || '',
        created_at: v.createdAt
      })
      .select()
      .single()
    if (!error && data) return mapVehicleFromDb(data)
  }
  const items = await readJsonFile<VehicleRecord[]>('vehicles.json', [])
  items.unshift(v)
  await writeJsonFile('vehicles.json', items)
  return v
}

export async function updateVehicle(id: string, patch: Partial<VehicleRecord>): Promise<VehicleRecord | null> {
  const sb = getSupabaseClient()
  if (sb) {
    const updateObj: Record<string, any> = {}
    if (patch.plateNumber !== undefined) updateObj.plate_number = patch.plateNumber
    if (patch.modelName !== undefined) updateObj.model_name = patch.modelName
    if (patch.vehicleType !== undefined) updateObj.vehicle_type = patch.vehicleType
    if (patch.capacity !== undefined) updateObj.capacity = patch.capacity
    if (patch.status !== undefined) updateObj.status = patch.status
    if (patch.notes !== undefined) updateObj.notes = patch.notes

    const { data, error } = await sb.from('vehicles').update(updateObj).eq('id', id).select().single()
    if (!error && data) return mapVehicleFromDb(data)
    return null
  }
  const items = await readJsonFile<VehicleRecord[]>('vehicles.json', [])
  const idx = items.findIndex((v) => v.id === id)
  if (idx === -1) return null
  items[idx] = { ...items[idx]!, ...patch }
  await writeJsonFile('vehicles.json', items)
  return items[idx]!
}

export async function deleteVehicle(id: string): Promise<boolean> {
  const sb = getSupabaseClient()
  if (sb) {
    const { error } = await sb.from('vehicles').delete().eq('id', id)
    return !error
  }
  const items = await readJsonFile<VehicleRecord[]>('vehicles.json', [])
  const filtered = items.filter((v) => v.id !== id)
  if (filtered.length === items.length) return false
  await writeJsonFile('vehicles.json', filtered)
  return true
}

// --- Drivers ---
export async function listDrivers(): Promise<DriverRecord[]> {
  const sb = getSupabaseClient()
  if (sb) {
    const { data, error } = await sb.from('drivers').select('*').order('created_at', { ascending: false })
    if (!error && data) return data.map(mapDriverFromDb)
  }
  return await readJsonFile<DriverRecord[]>('drivers.json', [])
}

export async function createDriver(d: DriverRecord): Promise<DriverRecord> {
  const sb = getSupabaseClient()
  if (sb) {
    const { data, error } = await sb
      .from('drivers')
      .insert({
        id: d.id,
        name: d.name,
        phone: d.phone,
        license_number: d.licenseNumber || '',
        assigned_vehicle_id: d.assignedVehicleId || null,
        status: d.status,
        notes: d.notes || '',
        created_at: d.createdAt
      })
      .select()
      .single()
    if (!error && data) return mapDriverFromDb(data)
  }
  const items = await readJsonFile<DriverRecord[]>('drivers.json', [])
  items.unshift(d)
  await writeJsonFile('drivers.json', items)
  return d
}

export async function updateDriver(id: string, patch: Partial<DriverRecord>): Promise<DriverRecord | null> {
  const sb = getSupabaseClient()
  if (sb) {
    const updateObj: Record<string, any> = {}
    if (patch.name !== undefined) updateObj.name = patch.name
    if (patch.phone !== undefined) updateObj.phone = patch.phone
    if (patch.licenseNumber !== undefined) updateObj.license_number = patch.licenseNumber
    if (patch.assignedVehicleId !== undefined) updateObj.assigned_vehicle_id = patch.assignedVehicleId || null
    if (patch.status !== undefined) updateObj.status = patch.status
    if (patch.notes !== undefined) updateObj.notes = patch.notes

    const { data, error } = await sb.from('drivers').update(updateObj).eq('id', id).select().single()
    if (!error && data) return mapDriverFromDb(data)
    return null
  }
  const items = await readJsonFile<DriverRecord[]>('drivers.json', [])
  const idx = items.findIndex((d) => d.id === id)
  if (idx === -1) return null
  items[idx] = { ...items[idx]!, ...patch }
  await writeJsonFile('drivers.json', items)
  return items[idx]!
}

export async function deleteDriver(id: string): Promise<boolean> {
  const sb = getSupabaseClient()
  if (sb) {
    const { error } = await sb.from('drivers').delete().eq('id', id)
    return !error
  }
  const items = await readJsonFile<DriverRecord[]>('drivers.json', [])
  const filtered = items.filter((d) => d.id !== id)
  if (filtered.length === items.length) return false
  await writeJsonFile('drivers.json', filtered)
  return true
}

// --- Settings ---
export async function saveSiteSettings(updated: SiteSettings): Promise<SiteSettings> {
  const sb = getSupabaseClient()
  if (sb) {
    await sb.from('site_settings').upsert({
      id: 1,
      receiver_email: updated.receiverEmail,
      contact_phone: updated.contactPhone,
      contact_whatsapp: updated.contactWhatsApp,
      facebook_url: updated.facebookUrl,
      hero_video_url: updated.heroVideoUrl,
      updated_at: new Date().toISOString()
    })
  }
  await writeJsonFile('settings.json', updated)
  return updated
}

// --- Gallery Photos ---
export async function listGalleryPhotos(): Promise<GalleryPhotoRecord[]> {
  const sb = getSupabaseClient()
  if (sb) {
    const { data, error } = await sb
      .from('gallery_photos')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error && data) return data.map(mapGalleryFromDb)
  }
  const local = await readJsonFile<GalleryPhotoRecord[]>('gallery.json', [])
  return local.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export async function createGalleryPhoto(photo: GalleryPhotoRecord): Promise<GalleryPhotoRecord> {
  const sb = getSupabaseClient()
  if (sb) {
    const { data, error } = await sb
      .from('gallery_photos')
      .insert({
        id: photo.id,
        title: photo.title,
        category: photo.category,
        image_data: photo.imageData,
        created_at: photo.createdAt
      })
      .select()
      .single()
    if (!error && data) return mapGalleryFromDb(data)
  }
  const items = await readJsonFile<GalleryPhotoRecord[]>('gallery.json', [])
  items.unshift(photo)
  await writeJsonFile('gallery.json', items)
  return photo
}

export async function isGallerySupabaseReady(): Promise<boolean> {
  const sb = getSupabaseClient()
  if (!sb) return false
  const { error } = await sb.from('gallery_photos').select('id').limit(1)
  return !error
}

export async function updateGalleryPhoto(
  id: string,
  patch: Partial<Pick<GalleryPhotoRecord, 'title' | 'category' | 'imageData'>>
): Promise<GalleryPhotoRecord | null> {
  const sb = getSupabaseClient()
  if (sb) {
    const updateObj: Record<string, any> = {}
    if (patch.title !== undefined) updateObj.title = patch.title
    if (patch.category !== undefined) updateObj.category = patch.category
    if (patch.imageData !== undefined) updateObj.image_data = patch.imageData

    const { data, error } = await sb
      .from('gallery_photos')
      .update(updateObj)
      .eq('id', id)
      .select()
      .single()
    if (!error && data) return mapGalleryFromDb(data)
    if (!error && !data) return null
  }
  const items = await readJsonFile<GalleryPhotoRecord[]>('gallery.json', [])
  const idx = items.findIndex((p) => p.id === id)
  if (idx === -1) return null
  items[idx] = { ...items[idx]!, ...patch }
  await writeJsonFile('gallery.json', items)
  return items[idx]!
}

export async function deleteGalleryPhoto(id: string): Promise<boolean> {
  const sb = getSupabaseClient()
  if (sb) {
    const { error } = await sb.from('gallery_photos').delete().eq('id', id)
    if (!error) return true
  }
  const items = await readJsonFile<GalleryPhotoRecord[]>('gallery.json', [])
  const filtered = items.filter((p) => p.id !== id)
  if (filtered.length === items.length) return false
  await writeJsonFile('gallery.json', filtered)
  return true
}

// --- Gallery Categories ---
export async function listGalleryCategories(): Promise<GalleryCategoryRecord[]> {
  const sb = getSupabaseClient()
  if (sb) {
    const { data, error } = await sb
      .from('gallery_categories')
      .select('*')
      .order('sort_order', { ascending: true })
    if (!error && data && data.length > 0) {
      return data.map((row: any) => ({
        id: row.id,
        nameAr: row.name_ar,
        nameEn: row.name_en,
        sortOrder: Number(row.sort_order || 0),
        createdAt: row.created_at || ''
      }))
    }
  }
  const local = await readJsonFile<GalleryCategoryRecord[]>('gallery_categories.json', [])
  if (local.length > 0) return local.sort((a, b) => a.sortOrder - b.sortOrder)
  return DEFAULT_GALLERY_CATEGORIES
}

export async function createGalleryCategory(cat: GalleryCategoryRecord): Promise<GalleryCategoryRecord> {
  const sb = getSupabaseClient()
  if (sb) {
    const { data, error } = await sb
      .from('gallery_categories')
      .insert({
        id: cat.id,
        name_ar: cat.nameAr,
        name_en: cat.nameEn,
        sort_order: cat.sortOrder,
        created_at: cat.createdAt
      })
      .select()
      .single()
    if (!error && data) {
      return {
        id: data.id,
        nameAr: data.name_ar,
        nameEn: data.name_en,
        sortOrder: Number(data.sort_order || 0),
        createdAt: data.created_at || ''
      }
    }
  }
  const existing = await listGalleryCategories()
  const next = [...existing, cat]
  await writeJsonFile('gallery_categories.json', next)
  return cat
}

export async function updateGalleryCategory(
  id: string,
  patch: Partial<Pick<GalleryCategoryRecord, 'nameAr' | 'nameEn' | 'sortOrder'>>
): Promise<GalleryCategoryRecord | null> {
  const sb = getSupabaseClient()
  if (sb) {
    const updateObj: Record<string, any> = {}
    if (patch.nameAr !== undefined) updateObj.name_ar = patch.nameAr
    if (patch.nameEn !== undefined) updateObj.name_en = patch.nameEn
    if (patch.sortOrder !== undefined) updateObj.sort_order = patch.sortOrder

    const { data, error } = await sb
      .from('gallery_categories')
      .update(updateObj)
      .eq('id', id)
      .select()
      .single()
    if (!error && data) {
      return {
        id: data.id,
        nameAr: data.name_ar,
        nameEn: data.name_en,
        sortOrder: Number(data.sort_order || 0),
        createdAt: data.created_at || ''
      }
    }
  }
  const existing = await listGalleryCategories()
  const idx = existing.findIndex((c) => c.id === id)
  if (idx === -1) return null
  existing[idx] = { ...existing[idx]!, ...patch }
  await writeJsonFile('gallery_categories.json', existing)
  return existing[idx]!
}

export async function deleteGalleryCategory(id: string): Promise<boolean> {
  const sb = getSupabaseClient()
  if (sb) {
    const { error } = await sb.from('gallery_categories').delete().eq('id', id)
    if (!error) return true
  }
  const existing = await listGalleryCategories()
  const filtered = existing.filter((c) => c.id !== id)
  if (filtered.length === existing.length) return false
  await writeJsonFile('gallery_categories.json', filtered)
  return true
}
