export interface Task {
  id: string
  title: string
  column: ColumnId
  createdAt: number
}

export type ColumnId = 'now' | 'soon' | 'later'
