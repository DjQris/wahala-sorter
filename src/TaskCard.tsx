import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Task } from './types.ts'

interface Props {
  task: Task
  columnLabel: string
  onDelete: (id: string) => void
}

export default function TaskCard({ task, columnLabel, onDelete }: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} className="task-card" {...attributes} {...listeners}>
      <div className="task-header">
        <span className="task-title">{task.title}</span>
        <button
          className="delete-btn"
          onClick={e => {
            e.stopPropagation()
            onDelete(task.id)
          }}
          title="Delete task"
        >
          ✕
        </button>
      </div>
      <div className="task-meta">
        <span className="task-column-tag">{columnLabel}</span>
        <span className="task-time">
          {new Date(task.createdAt).toLocaleString(undefined, {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      </div>
    </div>
  )
}
