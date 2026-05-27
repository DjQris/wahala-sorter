import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import TaskCard from './TaskCard.tsx'
import type { Task, ColumnId } from './types.ts'

const COLUMN_COLORS: Record<ColumnId, string> = {
  now: 'var(--color-now)',
  soon: 'var(--color-soon)',
  later: 'var(--color-later)',
}

interface Props {
  id: ColumnId
  label: string
  tasks: Task[]
  onDelete: (id: string) => void
}

export default function Column({ id, label, tasks, onDelete }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id })

  return (
    <div
      ref={setNodeRef}
      className="column"
      data-is-over={isOver || undefined}
    >
      <div className="column-header" style={{ borderColor: COLUMN_COLORS[id] }}>
        <h2 style={{ color: COLUMN_COLORS[id] }}>{label}</h2>
        <span className="column-count">{tasks.length}</span>
      </div>
      <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
        <div className="column-body">
          {tasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              columnLabel={label}
              onDelete={onDelete}
            />
          ))}
          {tasks.length === 0 && (
            <p className="column-empty">Drop tasks here</p>
          )}
        </div>
      </SortableContext>
    </div>
  )
}
