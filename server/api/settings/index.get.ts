import { getSiteSettings } from '../../utils/mailer'

export default defineEventHandler(async () => {
  const settings = await getSiteSettings()
  return { settings }
})
