import { Hono } from 'hono'
import { serve } from '@hono/node-server'
import { logger } from 'hono/logger'
import { serveStatic } from '@hono/node-server/serve-static'
import taskRoutes from './routes/tasks.js'
import authRoutes from './routes/auth.js'
import { initDB } from './db.js'

export const app = new Hono()

// Initialize DB on startup
if (process.env.NODE_ENV !== 'test') {
  initDB();
}

app.use('*', logger())

// Static files
app.use('/static/*', serveStatic({
  root: './public',
  rewriteRequestPath: (path) => path.replace('/static', '')
}))

// Mount Routes
app.route('/auth', authRoutes)
app.route('/tasks', taskRoutes)

app.get('/', (c) => c.redirect('/static/index.html'))

if (process.env.NODE_ENV !== 'test') {
  console.log('🚀 Server running at http://localhost:3000')
  serve({ fetch: app.fetch, port: 3000 })
}