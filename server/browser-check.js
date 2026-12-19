import assert from 'node:assert/strict'
import { once } from 'node:events'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server-core'
import { chromium } from 'playwright'
import { createServer } from '../client/node_modules/vite/dist/node/index.js'
import app from './app.js'
import { connectDB } from './config/db.js'

let db, api, vite, browser
try {
  db = await MongoMemoryServer.create()
  await connectDB(db.getUri())
  api = app.listen(0, '127.0.0.1')
  await once(api, 'listening')
  process.env.API_TARGET = 'http://127.0.0.1:' + api.address().port
  vite = await createServer({
    root: '../client',
    server: { host: '127.0.0.1', port: 5181 },
  })
  await vite.listen()
  browser = await chromium.launch({ channel: 'msedge' })
  const page = await browser.newPage({ viewport: { width: 1366, height: 860 } })
  page.setDefaultTimeout(15000)
  page.on('pageerror', console.error)
  await page.goto(vite.resolvedUrls.local[0])
  const button = (name) => page.getByRole('button', { name, exact: true })
  const field = (name) => page.locator('form [name="' + name + '"]')
  const rows = page.locator('.row:not(.headings)')
  const titles = () => rows.locator('b').allTextContents()
  await page.getByText('No tasks yet').waitFor()
  for (const [title, description, status, priority, dueDate] of [
    [
      'Prepare sprint notes',
      'Summarize decisions from the planning meeting.',
      'Completed',
      'Low',
      '2027-01-08',
    ],
    [
      'Review dashboard layout',
      'Check spacing at tablet and mobile widths.',
      'In Progress',
      'High',
      '2027-01-12',
    ],
    [
      'Write release checklist',
      'Include database and API checks.',
      'Pending',
      'Medium',
      '2027-01-10',
    ],
  ]) {
    await button('Add Task').click()
    await field('title').fill(title)
    await field('description').fill(description)
    await field('status').selectOption(status)
    await field('priority').selectOption(priority)
    await field('dueDate').fill(dueDate)
    await page.locator('form .primary').click()
    await page.getByText(title, { exact: true }).waitFor()
  }
  await page.reload()
  await rows.nth(2).waitFor()
  assert.deepEqual(await page.locator('article strong').allTextContents(), [
    '3',
    '1',
    '1',
    '1',
  ])
  for (const [width, height, name] of [
    [1366, 860, 'dashboard'],
    [768, 1024, 'tablet'],
    [375, 812, 'mobile'],
  ]) {
    await page.setViewportSize({ width, height })
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    )
    await page.screenshot({ path: '../docs/' + name + '.png', fullPage: true })
  }
  await page.getByLabel('Search tasks').fill('REVIEW')
  assert.deepEqual(await titles(), ['Review dashboard layout'])
  await page.getByLabel('Filter status').selectOption('In Progress')
  await page.getByLabel('Filter priority').selectOption('Low')
  await page.getByText('No matching tasks').waitFor()
  await button('Clear filters').click()
  await page.getByLabel('Sort by due date').selectOption('asc')
  assert.deepEqual(await titles(), [
    'Prepare sprint notes',
    'Write release checklist',
    'Review dashboard layout',
  ])
  await button('Edit Prepare sprint notes').click()
  await field('title').fill('Updated notes')
  await button('Save Changes').click()
  await page.getByText('Updated notes', { exact: true }).waitFor()
  await button('Delete Updated notes').click()
  await button('Cancel').click()
  await button('Delete Updated notes').click()
  await button('Delete Task').click()
  await page.getByText('Task deleted').waitFor()
  await page.reload()
  await rows.nth(1).waitFor()
  assert.equal(await rows.count(), 2)
  console.log('Browser checks passed')
} finally {
  await browser?.close()
  await vite?.close()
  api?.close()
  await mongoose.disconnect()
  await db?.stop()
}
