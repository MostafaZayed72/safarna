import { sendTestEmail } from '../../utils/mailer'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ email?: string }>(event)
  if (!body?.email) {
    throw createError({ statusCode: 400, statusMessage: 'يرجى إدخال البريد الإلكتروني المستلم' })
  }
  await sendTestEmail(body.email.trim())
  return { success: true }
})
