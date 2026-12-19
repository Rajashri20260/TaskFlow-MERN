import axios from 'axios'
const api = axios.create({ baseURL: '/api/tasks', timeout: 15000 })
export async function getTasks() {
  const { data } = await api.get('')
  if (!Array.isArray(data)) throw new Error('Invalid task response')
  return data
}
export async function saveTask(task, id) {
  const response = id ? await api.put('/' + id, task) : await api.post('', task)
  return response.data
}
export async function deleteTask(id) {
  await api.delete('/' + id)
}
