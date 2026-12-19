import { Pencil, Trash2, CalendarDays } from 'lucide-react'
export default function TaskCard({ task, edit, remove }) {
  return (
    <div className="row">
      <div>
        <b>{task.title}</b>
        {task.description && <p>{task.description}</p>}
      </div>
      <span className={'badge ' + task.status.split(' ')[0]}>
        {task.status}
      </span>
      <span className={'badge ' + task.priority}>{task.priority}</span>
      <span className="date">
        <CalendarDays />
        {task.dueDate
          ? new Date(task.dueDate).toLocaleDateString('en-US', {
              timeZone: 'UTC',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })
          : 'No deadline'}
      </span>
      <div className="actions">
        <button aria-label={'Edit ' + task.title} onClick={() => edit(task)}>
          <Pencil />
        </button>
        <button
          aria-label={'Delete ' + task.title}
          onClick={() => remove(task)}
        >
          <Trash2 />
        </button>
      </div>
    </div>
  )
}
