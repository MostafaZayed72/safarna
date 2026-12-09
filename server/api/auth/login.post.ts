export default defineEventHandler(async (event) => {
  const body = await readBody<{ username?: string; password?: string }>(event)
  const config = useRuntimeConfig()

  if (!body?.username || !body?.password) {
    throw createError({ statusCode: 400, statusMessage: 'يرجى إدخال اسم المستخدم وكلمة المرور' })
  }

  if (body.username === config.adminUsername && body.password === config.adminPassword) {
    const token = Buffer.from(`${body.username}:${Date.now()}:safarna-auth`).toString('base64')
    return {
      success: true,
      token,
      user: { username: body.username, role: 'admin' }
    }
  }

  throw createError({ statusCode: 401, statusMessage: 'بيانات الدخول غير صحيحة' })
})
