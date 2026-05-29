function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n))
}

export function pointsForDoCompletion({ isTimed, goalSeconds, secondsDone }) {
  if (!isTimed) return 10
  const goal = Math.max(1, Number(goalSeconds || 0))
  const done = clamp(Number(secondsDone || 0), 0, goal)
  if (done >= goal) return 20
  if (done / goal >= 0.5) return 10
  return 0
}

export function pointsDeltaForChange({ habit, prevLog, nextLog }) {
  // DO
  if (habit.type === 'do') {
    const prevCompleted = Boolean(prevLog?.completed)
    const nextCompleted = Boolean(nextLog?.completed)
    if (prevCompleted === nextCompleted) return 0

    const points = pointsForDoCompletion({
      isTimed: Boolean(habit.is_timed),
      goalSeconds: habit.goal_seconds,
      secondsDone:
        nextCompleted ? nextLog?.seconds_done ?? habit.goal_seconds : prevLog?.seconds_done,
    })
    return nextCompleted ? points : -points
  }

  // DON'T (completed=true means violated)
  if (habit.type === 'dont') {
    const prevViolated = Boolean(prevLog?.completed)
    const nextViolated = Boolean(nextLog?.completed)
    if (prevViolated === nextViolated) return 0
    // One-way rule: once violated for a day, no refunds for toggling back.
    return nextViolated ? -15 : 0
  }

  return 0
}

export function reasonForPointEvent({ habit, date, delta }) {
  const kind = habit.type === 'dont' ? 'dont' : habit.is_timed ? 'timed' : 'do'
  const dir = delta >= 0 ? 'add' : 'sub'
  return `points:${kind}:${dir}:${habit.id}:${date}:${Math.abs(delta)}`
}

export function missedDoPenaltyPoints(habit) {
  // End-of-day penalties (configurable)
  // Non-timed DO missed: -10
  // Timed DO missed: -20
  return habit?.is_timed ? -20 : -10
}

