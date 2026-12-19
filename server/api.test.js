import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server-core'
import app from './app.js'
import { connectDB } from './config/db.js'

test('connection failure hides credentials', async () => {
  await assert.rejects(
    connectDB('mongodb://127.0.0.1:1/test'),
    /^Error: MongoDB connection failed/,
  )
})

test('task CRUD and API errors', async (t) => {
  const db = await MongoMemoryServer.create()
  let server
  t.after(async () => {
    server?.close()
    await mongoose.disconnect()
    await db.stop()
  })
  await connectDB(db.getUri())
  server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  async function request(
    method,
    path,
    status,
    data,
    contentType = 'application/json',
  ) {
    const response = await fetch(
      'http://127.0.0.1:' + server.address().port + '/api/tasks' + path,
      {
        method,
        headers: { 'Content-Type': contentType },
        body: typeof data === 'string' ? data : JSON.stringify(data),
      },
    )
    const result = await response.json()
    assert.equal(response.status, status, JSON.stringify(result))
    if (status >= 400) assert.ok(result.message)
    return result
  }
  await request('GET', '/invalid', 400)
  await request('POST', '', 415, 'plain text', 'text/plain')
  await request('POST', '', 413, { title: 'x'.repeat(65536) })
  await request('POST', '', 400, { description: 'Missing title' })
  await request('POST', '', 400, { title: 'Test', status: 'Unknown' })
  await request('POST', '', 400, '{')
  await request('POST', '', 400, { title: '  ' })
  await request('POST', '', 400, { title: 'Test', dueDate: '2026-02-30' })
  const task = await request('POST', '', 201, { title: 'Test' })
  const path = '/' + task._id
  assert.equal(task.status, 'Pending')
  assert.equal(task.priority, 'Medium')
  assert.ok(task.createdAt && task.updatedAt)
  assert.deepEqual(await request('GET', '', 200), [task])
  await request('PUT', path, 400, { priority: 'Urgent' })
  await request('PUT', path, 200, { status: 'Completed' })
  assert.equal((await request('GET', path, 200)).status, 'Completed')
  await request('DELETE', path, 200)
  await request('GET', path, 404)
  await request('PUT', path, 404, { title: 'Missing' })
  await request('DELETE', path, 404)
  assert.deepEqual(await request('GET', '', 200), [])
})
