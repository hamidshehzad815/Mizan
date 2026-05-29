import { DragDropContext, Draggable, Droppable } from '@hello-pangea/dnd'
import { useEffect, useMemo, useState } from 'react'
import { HabitForm } from '../components/habits/HabitForm.jsx'
import { useHabitManager } from '../hooks/useHabitManager.js'

function reorderList(list, startIndex, endIndex) {
  const result = Array.from(list)
  const [removed] = result.splice(startIndex, 1)
  result.splice(endIndex, 0, removed)
  return result
}

function HabitRow({ habit, onEdit, onDisable }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
      <div className="min-w-0">
        <div className="truncate text-sm font-semibold text-ink-100">
          {habit.name}
        </div>
        <div className="mt-1 flex flex-wrap gap-2 text-xs text-ink-200/60">
          <span className="rounded-full border border-white/10 bg-black/20 px-2 py-0.5">
            {habit.type.toUpperCase()}
          </span>
          <span className="rounded-full border border-white/10 bg-black/20 px-2 py-0.5">
            {habit.category}
          </span>
          {habit.is_timed ? (
            <span className="rounded-full border border-white/10 bg-black/20 px-2 py-0.5">
              Timed
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={onEdit}
          className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-ink-100 transition hover:bg-white/10"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={onDisable}
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-500/15"
        >
          Disable
        </button>
      </div>
    </div>
  )
}

export function HabitsPage() {
  const [tab, setTab] = useState('do')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const mgr = useHabitManager()

  useEffect(() => {
    mgr.refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const visible = useMemo(
    () => (tab === 'do' ? mgr.doHabits : mgr.dontHabits),
    [mgr.doHabits, mgr.dontHabits, tab],
  )

  async function onSubmit(payload) {
    setSubmitting(true)
    try {
      if (editing?.id) {
        await mgr.updateHabit(editing.id, {
          name: payload.name.trim(),
          category: payload.category,
          type: payload.type,
          is_timed: Boolean(payload.isTimed),
          goal_seconds: payload.isTimed ? payload.goalSeconds : null,
        })
      } else {
        await mgr.addHabit({
          name: payload.name,
          category: payload.category,
          type: payload.type,
          isTimed: payload.isTimed,
          goalSeconds: payload.goalSeconds,
        })
      }
      setShowForm(false)
      setEditing(null)
    } finally {
      setSubmitting(false)
    }
  }

  async function onDragEnd(result) {
    if (!result.destination) return
    if (result.destination.index === result.source.index) return

    const reordered = reorderList(visible, result.source.index, result.destination.index)
    const orderedIds = reordered.map((h) => h.id)
    await mgr.reorder(orderedIds)
  }

  return (
    <div>
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="font-heading text-xl font-semibold text-ink-100">
            Habit Manager
          </div>
          <div className="mt-1 text-sm text-ink-200/70">
            Add, edit, disable, and reorder your habits.
          </div>
          <div className="mt-1 text-xs text-ink-200/50">
            Note: Habit ordering requires running Supabase migration
            `supabase/migrations/002_habits_sort_order.sql`.
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditing(null)
            setShowForm(true)
          }}
          className="rounded-xl bg-gold-500 px-4 py-2 text-sm font-semibold text-black transition hover:bg-gold-400"
        >
          Add habit
        </button>
      </div>

      {mgr.error ? (
        <div className="mt-4 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
          {mgr.error}
        </div>
      ) : null}

      <div className="mt-6 flex gap-2">
        <button
          type="button"
          onClick={() => setTab('do')}
          className={[
            'rounded-xl px-3 py-2 text-sm font-semibold transition',
            tab === 'do'
              ? 'bg-gold-500/15 text-ink-100 ring-1 ring-gold-500/30'
              : 'bg-white/5 text-ink-200/70 hover:bg-white/10',
          ].join(' ')}
        >
          DO ({mgr.doHabits.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('dont')}
          className={[
            'rounded-xl px-3 py-2 text-sm font-semibold transition',
            tab === 'dont'
              ? 'bg-gold-500/15 text-ink-100 ring-1 ring-gold-500/30'
              : 'bg-white/5 text-ink-200/70 hover:bg-white/10',
          ].join(' ')}
        >
          DON’T ({mgr.dontHabits.length})
        </button>
      </div>

      <div className="mt-4">
        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId={`habits-${tab}`}>
            {(dropProvided) => (
              <div
                ref={dropProvided.innerRef}
                {...dropProvided.droppableProps}
                className="space-y-3"
              >
                {visible.map((h, idx) => (
                  <Draggable key={h.id} draggableId={h.id} index={idx}>
                    {(dragProvided) => (
                      <div
                        ref={dragProvided.innerRef}
                        {...dragProvided.draggableProps}
                        {...dragProvided.dragHandleProps}
                      >
                        <HabitRow
                          habit={h}
                          onEdit={() => {
                            setEditing(h)
                            setShowForm(true)
                          }}
                          onDisable={() => mgr.softDeleteHabit(h.id)}
                        />
                      </div>
                    )}
                  </Draggable>
                ))}
                {dropProvided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </div>

      {showForm ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 md:items-center">
          <div className="w-full max-w-lg">
            <HabitForm
              key={editing?.id ?? 'new'}
              initial={editing}
              onSubmit={onSubmit}
              onCancel={() => {
                setShowForm(false)
                setEditing(null)
              }}
              submitting={submitting}
            />
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default HabitsPage

