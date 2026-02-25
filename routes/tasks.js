import { Hono } from 'hono'
import { readTasks, writeTasks } from '../db.js'

const router = new Hono()

router.get('/', async (c) => c.json(await readTasks()))

router.post('/', async (c) => {
  const body = await c.req.json()
  
  // Simple Logic Validation
  if (!body.title || typeof body.title !== 'string' || body.title.trim().length === 0) {
    return c.json({ error: 'Title is required and cannot be empty' }, 400)
  }

  const tasks = await readTasks()
  const newTask = { 
    id: String(Date.now()), 
    title: body.title.trim(), 
    completed: false 
  }
  tasks.push(newTask)
  await writeTasks(tasks)
  return c.json(newTask, 201)
})

router.put('/:id', async (c) => {
  const id = c.req.param('id')
  const body = await c.req.json()
  const tasks = await readTasks()
  const index = tasks.findIndex(t => t.id === id)
  
  if (index === -1) return c.json({ error: 'Task not found' }, 404)
  
  tasks[index] = { ...tasks[index], ...body }
  await writeTasks(tasks)
  return c.json(tasks[index])
})

router.delete('/:id', async (c) => {
  const id = c.req.param('id')
  let tasks = await readTasks()
  tasks = tasks.filter(t => t.id !== id)
  await writeTasks(tasks)
  return c.json({ message: 'Deleted' })
})

router.post('/clear-completed', async (c) => {
  let tasks = await readTasks()
  tasks = tasks.filter(t => !t.completed)
  await writeTasks(tasks)
  return c.json({ message: 'Cleared' })
})

export default router