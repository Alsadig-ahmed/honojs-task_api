import { Hono } from 'hono'
import db, { randomUUID } from '../db.js'
import { getCookie } from 'hono/cookie'
import { getSession } from '../models/auth.js'

const router = new Hono()

// Auth Middleware for Tasks
router.use('*', async (c, next) => {
  const sessionId = getCookie(c, 'session_id')
  const user = sessionId ? getSession(sessionId) : null
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  c.set('user', user)
  await next()
})

router.get('/', async (c) => {
  const user = c.get('user')
  const tasks = db.prepare('SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC').all(user.id)
  return c.json(tasks.map(t => ({ ...t, completed: !!t.completed })))
})

router.post('/', async (c) => {
  const user = c.get('user')
  const { title } = await c.req.json()
  
  if (!title?.trim()) return c.json({ error: 'Title required' }, 400)

  const newTask = {
    id: randomUUID(),
    user_id: user.id,
    title: title.trim(),
    completed: 0,
    created_at: Date.now(),
    updated_at: Date.now()
  }

  db.prepare('INSERT INTO tasks (id, user_id, title, completed, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(newTask.id, newTask.user_id, newTask.title, newTask.completed, newTask.created_at, newTask.updated_at)
    
  return c.json({ ...newTask, completed: false }, 201)
})

router.put('/:id', async (c) => {
  const user = c.get('user')
  const id = c.req.param('id')
  const body = await c.req.json()
  
  const task = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(id, user.id)
  if (!task) return c.json({ error: 'Not found' }, 404)

  const updates = []
  const params = []
  
  if (body.title !== undefined) { updates.push('title = ?'); params.push(body.title) }
  if (body.completed !== undefined) { updates.push('completed = ?'); params.push(body.completed ? 1 : 0) }
  
  if (updates.length > 0) {
    updates.push('updated_at = ?'); params.push(Date.now())
    params.push(id, user.id)
    db.prepare(`UPDATE tasks SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`).run(...params)
  }

  return c.json({ ...task, ...body })
})

router.delete('/:id', async (c) => {
  const user = c.get('user')
  const id = c.req.param('id')
  db.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?').run(id, user.id)
  return c.json({ message: 'Deleted' })
})

router.post('/clear-completed', async (c) => {
  const user = c.get('user')
  db.prepare('DELETE FROM tasks WHERE user_id = ? AND completed = 1').run(user.id)
  return c.json({ message: 'Cleared' })
})

export default router