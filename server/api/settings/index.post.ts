import { saveSiteSettings } from '../../utils/db'
import { getSiteSettings, type SiteSettings } from '../../utils/mailer'

export default defineEventHandler(async (event) => {
  const body = await readBody<Partial<SiteSettings>>(event)
  const current = await getSiteSettings()

  const updated: SiteSettings = {
    receiverEmail: body.receiverEmail !== undefined ? body.receiverEmail.trim() : current.receiverEmail,
    contactPhone: body.contactPhone !== undefined ? body.contactPhone.trim() : current.contactPhone,
    contactWhatsApp: body.contactWhatsApp !== undefined ? body.contactWhatsApp.trim() : current.contactWhatsApp,
    facebookUrl: body.facebookUrl !== undefined ? body.facebookUrl.trim() : current.facebookUrl,
    heroVideoUrl: body.heroVideoUrl !== undefined ? body.heroVideoUrl.trim() : current.heroVideoUrl
  }

  await saveSiteSettings(updated)
  return { success: true, settings: updated }
})
