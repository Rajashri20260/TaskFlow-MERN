import { useRef, useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { statuses, priorities } from '../options'

export default function TaskForm({ task, deleting, close, submit }) {
  const dialog = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])
  async function handleSubmit(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    if (!deleting && !data.title.trim()) return setError('Title is required')
    if (!data.dueDate) data.dueDate = null
    setBusy(true)
    try {
      await submit(data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Could not save changes. Please try again.',
      )
      setBusy(false)
    }
  }
  const action = deleting
    ? 'Delete Task'
    : task._id
      ? 'Save Changes'
      : 'Add Task'
  return (
    <dialog
      ref={dialog}
      aria-labelledby="form-title"
      onCancel={(event) => {
        event.preventDefault()
        if (!busy) close()
      }}
    >
      <form onSubmit={handleSubmit}>
        <div className="between">
          <h2 id="form-title">
            {task._id && !deleting ? 'Edit Task' : action}
          </h2>
          <button
            type="button"
            disabled={busy}
            onClick={close}
            aria-label="Close"
          >
            <X />
          </button>
        </div>
        {deleting ? (
          <p>Delete “{task.title}”? This cannot be undone.</p>
        ) : (
          <>
            <label>
              Title
              <input
                name="title"
                required
                maxLength={120}
                defaultValue={task.title}
                placeholder="Enter task title"
              />
            </label>
            <label>
              Description
              <textarea
                rows="4"
                name="description"
                maxLength={2000}
                defaultValue={task.description}
              />
            </label>
            <div className="pair">
              <label>
                Status
                <select name="status" defaultValue={task.status}>
                  {statuses.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label>
                Priority
                <select
                  name="priority"
                  defaultValue={task.priority || 'Medium'}
                >
                  {priorities.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Due date
              <input
                name="dueDate"
                type="date"
                max="9999-12-31"
                defaultValue={task.dueDate?.slice(0, 10)}
              />
            </label>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <footer>
          <button type="button" disabled={busy} onClick={close}>
            Cancel
          </button>
          <button className={deleting ? 'danger' : 'primary'} disabled={busy}>
            {busy ? 'Working…' : action}
          </button>
        </footer>
      </form>
    </dialog>
  )
}
