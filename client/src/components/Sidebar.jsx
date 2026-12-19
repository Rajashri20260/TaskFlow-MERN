import {
  CheckCheck,
  LayoutDashboard,
  Clock3,
  CircleCheck,
  LoaderCircle,
} from 'lucide-react'
import { statuses } from '../options'
const icons = [LayoutDashboard, Clock3, LoaderCircle, CircleCheck]
export default function Sidebar({ status, select, open, close }) {
  return (
    <>
      {open && (
        <button
          aria-label="Close navigation"
          className="shade"
          onClick={close}
        />
      )}
      <aside className={open ? 'open' : ''}>
        <strong className="brand">
          <i>
            <CheckCheck />
          </i>
          TaskFlow
        </strong>
        <nav aria-label="Workspace">
          <small>WORKSPACE</small>
          {['', ...statuses].map((item, index) => {
            const Icon = icons[index]
            return (
              <button
                key={item}
                aria-current={status === item ? 'page' : undefined}
                onClick={() => select(item)}
              >
                <Icon />
                {item || 'Dashboard'}
              </button>
            )
          })}
        </nav>
      </aside>
    </>
  )
}
