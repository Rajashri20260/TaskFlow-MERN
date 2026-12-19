import { CalendarDays, Menu } from 'lucide-react'
export default function Navbar({ toggle }) {
  return (
    <header>
      <button className="mobile" aria-label="Open navigation" onClick={toggle}>
        <Menu />
      </button>
      <b>My Workspace</b>
      <span className="date">
        <CalendarDays />
        {new Date().toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })}
      </span>
    </header>
  )
}
