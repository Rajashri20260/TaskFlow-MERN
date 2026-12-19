import { Search, RotateCcw, ClipboardCheck } from 'lucide-react'
import TaskCard from './TaskCard'
import { statuses, priorities, defaults, filterTasks } from '../options'

export default function TaskList({
  tasks,
  filters,
  setFilters,
  edit,
  remove,
  loading,
  error,
  retry,
}) {
  const visible = filterTasks(tasks, filters)
  function change(event) {
    setFilters({ ...filters, [event.target.name]: event.target.value })
  }
  return (
    <section>
      <h2>Tasks {!loading && !error && <em>{visible.length}</em>}</h2>
      <div className="filters">
        <div className="search">
          <Search />
          <input
            aria-label="Search tasks"
            name="search"
            placeholder="Search tasks..."
            value={filters.search}
            onChange={change}
          />
        </div>
        <select
          name="status"
          aria-label="Filter status"
          value={filters.status}
          onChange={change}
        >
          <option value="">All statuses</option>
          {statuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          name="priority"
          aria-label="Filter priority"
          value={filters.priority}
          onChange={change}
        >
          <option value="">All priorities</option>
          {priorities.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
        <select
          name="sort"
          aria-label="Sort by due date"
          value={filters.sort}
          onChange={change}
        >
          <option value="">Due date</option>
          <option value="asc">Earliest first</option>
          <option value="desc">Latest first</option>
        </select>
        <button onClick={() => setFilters(defaults)}>
          <RotateCcw />
          Clear filters
        </button>
      </div>
      {loading ? (
        <div className="empty" role="status">
          Loading tasks…
        </div>
      ) : error ? (
        <div className="empty" role="alert">
          {error}
          <button onClick={retry}>Try again</button>
        </div>
      ) : visible.length ? (
        <>
          <div className="row headings">
            <span>Task</span>
            <span>Status</span>
            <span>Priority</span>
            <span>Due date</span>
            <span>Actions</span>
          </div>
          {visible.map((task) => (
            <TaskCard key={task._id} task={task} edit={edit} remove={remove} />
          ))}
        </>
      ) : (
        <div className="empty">
          <i>
            <ClipboardCheck />
          </i>
          <h2>{tasks.length ? 'No matching tasks' : 'No tasks yet'}</h2>
          {tasks.length
            ? 'Try another search or clear your filters.'
            : 'Select Add Task to create your first task.'}
        </div>
      )}
    </section>
  )
}
