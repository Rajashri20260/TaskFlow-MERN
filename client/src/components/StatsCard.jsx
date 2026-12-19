export default function StatsCard({ label, count, icon: Icon, color }) {
  return (
    <article className={color}>
      <div>
        {label}
        <strong>{count}</strong>
      </div>
      <i>
        <Icon />
      </i>
    </article>
  )
}
