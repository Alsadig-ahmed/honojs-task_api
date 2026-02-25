import { test, describe, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { app } from './index.js'
import { writeTasks } from './db.js'

describe('Task Management CRUD Operations', () => {
  // Setup a clean state before each test
  beforeEach(async () => {
    const initialData = [
      { id: "1", title: "Test Task 1", completed: false },
      { id: "2", title: "Test Task 2", completed: false }
    ]
    await writeTasks(initialData)
  })

  test('CREATE: Should add a new task', async () => {
    const res = await app.request('/tasks', {
      method: 'POST',
      body: JSON.stringify({ title: 'New Native Test Task' }),
      headers: { 'Content-Type': 'application/json' }
    })
    assert.strictEqual(res.status, 201)
    const data = await res.json()
    assert.strictEqual(data.title, 'New Native Test Task')
  })

  test('CREATE: Should fail if title is empty', async () => {
    const res = await app.request('/tasks', {
      method: 'POST',
      body: JSON.stringify({ title: '   ' }),
      headers: { 'Content-Type': 'application/json' }
    })
    assert.strictEqual(res.status, 400)
    const data = await res.json()
    assert.ok(data.error.includes('required'))
  })

  test('READ: Should fetch the list of tasks', async () => {
    const res = await app.request('/tasks')
    const data = await res.json()
    assert.strictEqual(res.status, 200)
    assert.ok(Array.isArray(data))
    assert.ok(data.length >= 2)
  })

  test('UPDATE: Should mark a task as completed', async () => {
    const res = await app.request('/tasks/2', {
      method: 'PUT',
      body: JSON.stringify({ completed: true }),
      headers: { 'Content-Type': 'application/json' }
    })
    assert.strictEqual(res.status, 200)
    const data = await res.json()
    assert.strictEqual(data.completed, true)
  })

  test('DELETE: Should remove a task', async () => {
    const res = await app.request('/tasks/1', { method: 'DELETE' })
    assert.strictEqual(res.status, 200)
    
    const checkRes = await app.request('/tasks/1')
    assert.strictEqual(checkRes.status, 404)
  })

  test('CLEAR COMPLETED: Should remove all done tasks', async () => {
    // Mark one as done
    await app.request('/tasks/2', {
      method: 'PUT',
      body: JSON.stringify({ completed: true }),
      headers: { 'Content-Type': 'application/json' }
    })

    const res = await app.request('/tasks/clear-completed', { method: 'POST' })
    assert.strictEqual(res.status, 200)

    const listRes = await app.request('/tasks')
    const tasks = await listRes.json()
    assert.ok(tasks.every(t => !t.completed))
  })
})