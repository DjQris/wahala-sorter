import { useState, useCallback } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import Column from './Column.tsx'
import type { Task, ColumnId } from './types.ts'

const COLUMN_META: { id: ColumnId; label: string }[] = [
  { id: 'now', label: 'Now' },
  { id: 'soon', label: 'Soon' },
  { id: 'later', label: 'Later' },
]

let nextId = 1
function generateId() {
  return `task-${nextId++}`
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [newTitle, setNewTitle] = useState('')
  const [activeTask, setActiveTask] = useState<Task | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  )

  const addTask = useCallback(() => {
    const title = newTitle.trim()
    if (!title) return
    const task: Task = {
      id: generateId(),
      title,
      column: 'now',
      createdAt: Date.now(),
    }
    setTasks(prev => [task, ...prev])
    setNewTitle('')
  }, [newTitle])

  const deleteTask = useCallback((id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id))
  }, [])

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const task = tasks.find(t => t.id === event.active.id)
      if (task) setActiveTask(task)
    },
    [tasks]
  )

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    setActiveTask(null)
    const { active, over } = event
    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    setTasks(prev => {
      const activeTask = prev.find(t => t.id === activeId)
      if (!activeTask) return prev

      if (overId in COLUMN_META.map(c => c.id)) {
        return prev.map(t =>
          t.id === activeId ? { ...t, column: overId as ColumnId } : t
        )
      }

      const overTask = prev.find(t => t.id === overId)
      if (!overTask) return prev

      const without = prev.filter(t => t.id !== activeId)
      const overIndex = without.findIndex(t => t.id === overId)
      const moved = { ...activeTask, column: overTask.column as ColumnId }
      const result = [...without]
      result.splice(overIndex, 0, moved)
      return result
    })
  }, [])

  const getColumnTasks = useCallback(
    (column: ColumnId) => tasks.filter(t => t.column === column),
    [tasks]
  )

  return (
    <div className="app">
      <header className="header">
        <h1>Wahala Sorter</h1>
        <p className="subtitle">Prioritise what matters</p>
      </header>

      <form
        className="add-form"
        onSubmit={e => {
          e.preventDefault()
          addTask()
        }}
      >
        <input
          className="add-input"
          type="text"
          placeholder="Add a new task…"
          value={newTitle}
          onChange={e => setNewTitle(e.target.value)}
        />
        <button className="add-btn" type="submit" disabled={!newTitle.trim()}>
          Add
        </button>
      </form>

      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="columns">
          {COLUMN_META.map(col => (
            <Column
              key={col.id}
              id={col.id}
              label={col.label}
              tasks={getColumnTasks(col.id)}
              onDelete={deleteTask}
            />
          ))}
        </div>
        <DragOverlay>
          {activeTask ? (
            <div className="task-card drag-overlay">
              <div className="task-title">{activeTask.title}</div>
              <div className="task-meta">
                <span className="task-column-tag">{COLUMN_META.find(c => c.id === activeTask.column)?.label}</span>
                <span className="task-time">
                  {new Date(activeTask.createdAt).toLocaleString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
