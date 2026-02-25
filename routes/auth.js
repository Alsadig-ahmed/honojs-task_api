import { Hono } from 'hono'
import { setCookie, deleteCookie, getCookie } from 'hono/cookie'
import { createUser, findUserByEmail, verifyPassword, createSession, getSession } from '../models/auth.js'

const auth = new Hono()

auth.post('/register', async (c) => {
  const { email, password } = await c.req.json()
  if (!email || !password) return c.json({ error: 'Missing fields' }, 400)
  
  try {
    const user = createUser(email, password)
    const sessionId = createSession(user.id)
    setCookie(c, 'session_id', sessionId, { httpOnly: true, secure: true, sameSite: 'Lax' })
    return c.json({ message: 'Registered' }, 201)
  } catch (e) {
    return c.json({ error: 'Email already exists' }, 400)
  }
})

auth.post('/login', async (c) => {
  const { email, password } = await c.req.json()
  const user = findUserByEmail(email)
  
  if (!user || !verifyPassword(password, user.password_hash)) {
    return c.json({ error: 'Invalid credentials' }, 401)
  }

  const sessionId = createSession(user.id)
  setCookie(c, 'session_id', sessionId, { httpOnly: true, secure: true, sameSite: 'Lax' })
  return c.json({ message: 'Logged in' })
})

auth.get('/me', async (c) => {
  const sessionId = getCookie(c, 'session_id')
  if (!sessionId) return c.json(null)
  const user = getSession(sessionId)
  return c.json(user || null)
})

auth.post('/logout', (c) => {
  deleteCookie(c, 'session_id')
  return c.json({ message: 'Logged out' })
})

export default auth