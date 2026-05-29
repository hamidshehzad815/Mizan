export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-ink-200/70">
      {label}
    </div>
  )
}

