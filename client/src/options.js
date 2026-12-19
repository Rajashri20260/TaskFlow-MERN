export const statuses = ['Pending', 'In Progress', 'Completed']
export const priorities = ['Low', 'Medium', 'High']
export const defaults = { search: '', status: '', priority: '', sort: '' }

export function filterTasks(tasks, { search, status, priority, sort }) {
  const matches = tasks.filter(
    (task) =>
      task.title.toLowerCase().includes(search.trim().toLowerCase()) &&
      (!status || task.status === status) &&
      (!priority || task.priority === priority),
  )
  if (sort)
    matches.sort((a, b) => {
      // Undated tasks stay last in either direction.
      if (!a.dueDate || !b.dueDate)
        return Number(!!b.dueDate) - Number(!!a.dueDate)
      return a.dueDate.localeCompare(b.dueDate) * (sort === 'asc' ? 1 : -1)
    })
  return matches
}
