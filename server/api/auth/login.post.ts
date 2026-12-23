export default defineEventHandler(async (event) => {
  const body = await readBody<{ username?: string; password?: string }>(event)
  const config = useRuntimeConfig()

  if (!body?.username || !body?.password) {
    throw createError({ statusCode: 400, statusMessage: 'يرجى إدخال اسم المستخدم وكلمة المرور' })
  }

  const validAdmins = [
    { username: config.adminUsername, password: config.adminPassword },
    { username: config.admin2Username, password: config.admin2Password }
  ].filter((a) => Boolean(a.username && a.password))

  const matched = validAdmins.find(
    (a) => a.username === body.username && a.password === body.password
  )

  if (matched) {
    const token = Buffer.from(`${matched.username}:${Date.now()}:safarna-auth`).toString('base64')
    return {
      success: true,
      token,
      user: { username: matched.username, role: 'admin' }
    }
  }

  throw createError({ statusCode: 401, statusMessage: 'بيانات الدخول غير صحيحة' })
})
