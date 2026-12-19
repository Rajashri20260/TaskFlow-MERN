import Task from '../models/Task.js'

function invalid(message) {
  throw Object.assign(new Error(message), { status: 400 })
}

function validate(body) {
  const fields = ['title', 'description', 'status', 'priority', 'dueDate']
  if (!body || Array.isArray(body) || !Object.keys(body).length)
    invalid('Provide task fields')
  for (const [key, value] of Object.entries(body)) {
    if (!fields.includes(key)) invalid('Unknown task field')
    if (key === 'dueDate' && value === null) continue
    if (typeof value !== 'string') invalid(key + ' must be text')
    if (key === 'dueDate') {
      const date = new Date(value)
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
        isNaN(date) ||
        date.toISOString().slice(0, 10) !== value
      )
        invalid('Use a valid YYYY-MM-DD date')
    }
  }
  return body
}

function respond(res, task) {
  if (!task) return res.status(404).json({ message: 'Task not found' })
  res.json(task)
}

export async function list(req, res) {
  res.json(await Task.find().sort({ createdAt: -1 }))
}
export async function read(req, res) {
  respond(res, await Task.findById(req.params.id))
}
export async function create(req, res) {
  const task = await Task.create(validate(req.body))
  res.status(201).json(task)
}
export async function update(req, res) {
  const task = await Task.findByIdAndUpdate(req.params.id, validate(req.body), {
    new: true,
    runValidators: true,
  })
  respond(res, task)
}
export async function remove(req, res) {
  respond(res, await Task.findByIdAndDelete(req.params.id))
}
