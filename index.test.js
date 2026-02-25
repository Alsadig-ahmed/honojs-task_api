import { test, describe, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { app } from './index.js'
import { initDB } from './db.js'

describe('Task Management with Auth', () => {
  let sessionCookie = '';

  beforeEach(async () => {
    // This creates a fresh in-memory DB for every single test
    initDB(':memory:');
    
    const regRes = await app.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email: 'test@example.com', password: 'password123' }),
      headers: { 'Content-Type': 'application/json' }
    });
    
    const rawCookie = regRes.headers.get('set-cookie') || '';
    sessionCookie = rawCookie.split(';')[0]; 
  })

  test('AUTH: Should prevent access without login', async () => {
    // We override the cookie to be empty for this specific test
    const res = await app.request('/tasks')
    assert.strictEqual(res.status, 401)
  })

  test('CREATE: Should add a task for the logged-in user', async () => {
    const res = await app.request('/tasks', {
      method: 'POST',
      body: JSON.stringify({ title: 'SQLite Task' }),
      headers: { 
        'Content-Type': 'application/json',
        'Cookie': sessionCookie
      }
    })
    assert.strictEqual(res.status, 201)
    const data = await res.json()
    assert.strictEqual(data.title, 'SQLite Task')
  })

  test('READ: Should fetch only the user\'s tasks', async () => {
    await app.request('/tasks', {
      method: 'POST',
      body: JSON.stringify({ title: 'Task 1' }),
      headers: { 'Content-Type': 'application/json', 'Cookie': sessionCookie }
    })

    const res = await app.request('/tasks', {
      headers: { 'Cookie': sessionCookie }
    })
    const data = await res.json()
    assert.strictEqual(res.status, 200)
    assert.strictEqual(data.length, 1)
  })

  test('UPDATE: Should toggle task status', async () => {
    const createRes = await app.request('/tasks', {
      method: 'POST',
      body: JSON.stringify({ title: 'Update Me' }),
      headers: { 'Content-Type': 'application/json', 'Cookie': sessionCookie }
    })
    const task = await createRes.json()

    const res = await app.request(`/tasks/${task.id}`, {
      method: 'PUT',
      body: JSON.stringify({ completed: true }),
      headers: { 'Content-Type': 'application/json', 'Cookie': sessionCookie }
    })
    const updated = await res.json()
    assert.strictEqual(updated.completed, true)
  })
})