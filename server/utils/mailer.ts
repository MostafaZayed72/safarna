import nodemailer from 'nodemailer'
import { readJsonFile } from './storage'
import { getSupabaseClient } from './supabase'

export interface BookingRecord {
  id: string
  purpose?: 'employee' | 'trip'
  vehicleType: 'limousine' | 'hiace' | 'coaster' | 'coach50'
  fromGov: string
  toGov: string
  date: string
  time: string
  tripType: 'oneWay' | 'roundTrip'
  customerName: string
  customerPhone: string
  customerEmail?: string
  notes?: string
  estimatedPrice?: number
  driverId?: string | null
  vehicleId?: string | null
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  emailSent?: boolean
  createdAt: string
}

export interface SiteSettings {
  receiverEmail: string
  contactPhone: string
  contactWhatsApp: string
  facebookUrl: string
  heroVideoUrl: string
}

export const DEFAULT_SETTINGS: SiteSettings = {
  receiverEmail: '',
  contactPhone: '01212403884',
  contactWhatsApp: '201212403884',
  facebookUrl: 'https://www.facebook.com/share/1Hr1VmMPCA/',
  heroVideoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-highway-traffic-at-night-from-above-42404-large.mp4'
}

const VEHICLE_LABELS: Record<string, { ar: string; en: string }> = {
  limousine: { ar: 'ملاكي لاموزين', en: 'Private Limousine' },
  hiace: { ar: 'هاي إيس (HiAce)', en: 'Toyota HiAce' },
  coaster: { ar: 'كوستر (Coaster)', en: 'Toyota Coaster' },
  coach50: { ar: 'أتوبيس 50 راكب', en: '50-Passenger Coach' }
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const config = useRuntimeConfig()
  const sb = getSupabaseClient()
  if (sb) {
    const { data, error } = await sb.from('site_settings').select('*').eq('id', 1).single()
    if (!error && data) {
      return {
        receiverEmail: data.receiver_email || config.bookingReceiverEmail || '',
        contactPhone: data.contact_phone || config.public.contactPhone || DEFAULT_SETTINGS.contactPhone,
        contactWhatsApp: data.contact_whatsapp || config.public.contactWhatsApp || DEFAULT_SETTINGS.contactWhatsApp,
        facebookUrl: data.facebook_url || config.public.facebookUrl || DEFAULT_SETTINGS.facebookUrl,
        heroVideoUrl: data.hero_video_url || DEFAULT_SETTINGS.heroVideoUrl
      }
    }
  }
  const saved = await readJsonFile<Partial<SiteSettings>>('settings.json', {})
  return {
    receiverEmail: saved.receiverEmail || config.bookingReceiverEmail || '',
    contactPhone: saved.contactPhone || config.public.contactPhone || DEFAULT_SETTINGS.contactPhone,
    contactWhatsApp: saved.contactWhatsApp || config.public.contactWhatsApp || DEFAULT_SETTINGS.contactWhatsApp,
    facebookUrl: saved.facebookUrl || config.public.facebookUrl || DEFAULT_SETTINGS.facebookUrl,
    heroVideoUrl: saved.heroVideoUrl || DEFAULT_SETTINGS.heroVideoUrl
  }
}

export async function sendBookingEmail(booking: BookingRecord): Promise<{ sent: boolean; reason?: string }> {
  const config = useRuntimeConfig()
  const settings = await getSiteSettings()
  const toEmail = settings.receiverEmail || config.bookingReceiverEmail

  if (!config.smtpUser || !config.smtpPass || !toEmail) {
    console.info(`[Safarna Mailer] SMTP or receiver email not configured yet. Booking ${booking.id} saved locally.`)
    return { sent: false, reason: 'SMTP_NOT_CONFIGURED' }
  }

  const transporter = nodemailer.createTransport({
    host: config.smtpHost,
    port: config.smtpPort,
    secure: config.smtpSecure,
    auth: {
      user: config.smtpUser,
      pass: config.smtpPass
    }
  })

  const vLabel = VEHICLE_LABELS[booking.vehicleType] || { ar: booking.vehicleType, en: booking.vehicleType }
  const tripLabel = booking.tripType === 'roundTrip' ? 'ذهاب وعودة (Round Trip)' : 'ذهاب فقط (One Way)'
  const purposeLabel = booking.purpose === 'employee' ? 'نقل موظفين / شركات (Employee Shuttle)' : 'رحلة سياحية / خاصة (Tourist / Private Trip)'

  const html = `
    <div dir="rtl" style="font-family: 'IBM Plex Sans Arabic', Arial, sans-serif; background:#09090B; color:#F8FAFC; padding:32px; border-radius:16px; max-width:640px; margin:auto; border:1px solid #DC2626;">
      <div style="text-align:center; border-bottom:1px solid rgba(220,38,38,0.3); padding-bottom:20px; margin-bottom:24px;">
        <h1 style="color:#EF4444; margin:0; font-size:24px;">سفرنا للنقل السياحي | Safarna Transportation</h1>
        <p style="color:#94A3B8; margin:8px 0 0;">طلب حجز جديد — رقم مرجعي: <strong style="color:#FCA5A5;">${booking.id}</strong></p>
      </div>
      <table style="width:100%; border-collapse:collapse; font-size:15px;">
        <tr><td style="padding:10px; color:#94A3B8; width:40%;">نوع الخدمة:</td><td style="padding:10px; font-weight:bold; color:#FCA5A5;">${purposeLabel}</td></tr>
        <tr><td style="padding:10px; color:#94A3B8; width:40%;">نوع المركبة:</td><td style="padding:10px; font-weight:bold; color:#EF4444;">${vLabel.ar} (${vLabel.en})</td></tr>
        <tr><td style="padding:10px; color:#94A3B8;">محافظة الانطلاق:</td><td style="padding:10px; font-weight:bold;">${booking.fromGov}</td></tr>
        <tr><td style="padding:10px; color:#94A3B8;">محافظة الوصول:</td><td style="padding:10px; font-weight:bold;">${booking.toGov}</td></tr>
        <tr><td style="padding:10px; color:#94A3B8;">التاريخ والميعاد:</td><td style="padding:10px; font-weight:bold;">${booking.date} — ${booking.time}</td></tr>
        <tr><td style="padding:10px; color:#94A3B8;">نوع الرحلة:</td><td style="padding:10px;">${tripLabel}</td></tr>
        <tr><td style="padding:10px; color:#94A3B8;">اسم العميل:</td><td style="padding:10px; font-weight:bold;">${booking.customerName}</td></tr>
        <tr><td style="padding:10px; color:#94A3B8;">رقم الموبايل:</td><td style="padding:10px; font-weight:bold; direction:ltr; text-align:right;">${booking.customerPhone}</td></tr>
        ${booking.customerEmail ? `<tr><td style="padding:10px; color:#94A3B8;">البريد الإلكتروني:</td><td style="padding:10px;">${booking.customerEmail}</td></tr>` : ''}
        ${booking.notes ? `<tr><td style="padding:10px; color:#94A3B8;">ملاحظات:</td><td style="padding:10px;">${booking.notes}</td></tr>` : ''}
      </table>
      <div style="margin-top:24px; padding-top:16px; border-top:1px solid rgba(255,255,255,0.1); text-align:center; font-size:12px; color:#64748B;">
        تم الإرسال تلقائياً من منصة سفرنا للنقل السياحي
      </div>
    </div>
  `

  await transporter.sendMail({
    from: `"Safarna Bookings" <${config.smtpUser}>`,
    to: toEmail,
    subject: `حجز جديد ${booking.id} | ${vLabel.ar} (${booking.fromGov} ⬅ ${booking.toGov})`,
    html
  })

  return { sent: true }
}

export async function sendTestEmail(targetEmail: string): Promise<void> {
  const config = useRuntimeConfig()
  if (!config.smtpUser || !config.smtpPass) {
    throw createError({ statusCode: 400, statusMessage: 'يرجى ضبط SMTP_USER و SMTP_PASS في ملف .env أولاً' })
  }
  const transporter = nodemailer.createTransport({
    host: config.smtpHost,
    port: config.smtpPort,
    secure: config.smtpSecure,
    auth: { user: config.smtpUser, pass: config.smtpPass }
  })
  await transporter.sendMail({
    from: `"Safarna Bookings" <${config.smtpUser}>`,
    to: targetEmail,
    subject: 'رسالة تجريبية - نظام حجوزات سفرنا للنقل السياحي',
    html: `<div dir="rtl" style="font-family:Arial; padding:20px; background:#0B1528; color:#fff; border-radius:12px;">
      <h2 style="color:#F5C451;">تم ربط البريد الإلكتروني بنجاح!</h2>
      <p>هذه رسالة تجريبية من لوحة تحكم شركة سفرنا للنقل السياحي.</p>
    </div>`
  })
}
