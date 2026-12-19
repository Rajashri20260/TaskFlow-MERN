import { useState, useEffect } from 'react'
import {
  Plus,
  ListChecks,
  Clock3,
  LoaderCircle,
  CircleCheck,
} from 'lucide-react'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'
import StatsCard from '../components/StatsCard'
import TaskList from '../components/TaskList'
import TaskForm from '../components/TaskForm'
import { getTasks, saveTask, deleteTask } from '../services/taskService'
import { defaults, statuses } from '../options'

const icons = [ListChecks, Clock3, LoaderCircle, CircleCheck]
export default function Dashboard() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [filters, setFilters] = useState(defaults)
  const [open, setOpen] = useState(false)
  const [modal, setModal] = useState(null)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const data = await getTasks()
        if (active) setTasks(data)
      } catch {
        if (active) setError('Could not load tasks. Check the API connection.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [attempt])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 3000)
    return () => clearTimeout(timer)
  }, [notice])

  async function submit(data) {
    const id = modal.task._id
    if (modal.deleting) {
      await deleteTask(id)
      setTasks(tasks.filter((task) => task._id !== id))
    } else {
      const saved = await saveTask(data, id)
      setTasks(
        id
          ? tasks.map((task) => (task._id === id ? saved : task))
          : [saved, ...tasks],
      )
      if (!id) setFilters(defaults)
    }
    setNotice(
      modal.deleting ? 'Task deleted' : id ? 'Task updated' : 'Task created',
    )
    setModal(null)
  }
  return (
    <>
      <Sidebar
        open={open}
        close={() => setOpen(false)}
        status={filters.status}
        select={(status) => {
          setFilters({ ...defaults, status })
          setOpen(false)
        }}
      />
      <main>
        <Navbar toggle={() => setOpen(true)} />
        <div className="content">
          <div className="between">
            <div>
              <h1>Dashboard</h1>
              <p>Track your tasks and progress.</p>
            </div>
            <button
              className="primary"
              disabled={loading || !!error}
              onClick={() =>
                setModal({ task: { status: filters.status || 'Pending' } })
              }
            >
              <Plus />
              Add Task
            </button>
          </div>
          <div className="stats">
            {['Total Tasks', ...statuses].map((label, index) => (
              <StatsCard
                key={label}
                label={label}
                icon={icons[index]}
                color={['Total', 'Pending', 'In', 'Completed'][index]}
                count={
                  loading || error
                    ? '—'
                    : index
                      ? tasks.filter((task) => task.status === label).length
                      : tasks.length
                }
              />
            ))}
          </div>
          <TaskList
            tasks={tasks}
            filters={filters}
            setFilters={setFilters}
            loading={loading}
            error={error}
            retry={() => {
              setLoading(true)
              setError('')
              setAttempt(attempt + 1)
            }}
            edit={(task) => setModal({ task })}
            remove={(task) => setModal({ task, deleting: true })}
          />
        </div>
      </main>
      {modal && (
        <TaskForm {...modal} close={() => setModal(null)} submit={submit} />
      )}
      {notice && (
        <div className="toast" role="status">
          <CircleCheck />
          {notice}
        </div>
      )}
    </>
  )
}
