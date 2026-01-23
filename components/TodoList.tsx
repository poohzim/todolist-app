/**
 * TodoList Component
 * Feature: 001-todo-management
 * User Story: US1 (기본 할일 관리)
 * 
 * Displays a list of todos or empty state
 */

'use client'

import { TodoItem } from './TodoItem'
import type { Todo } from '@/lib/types'

export interface TodoListProps {
  /** Array of todos to display */
  todos: Todo[]
  /** Callback fired when a todo's checkbox is toggled */
  onToggle: (id: string) => void
  /** Callback fired when a todo's delete button is clicked */
  onDelete: (id: string) => void
  /** Optional CSS class name */
  className?: string
}

/**
 * TodoList component for displaying multiple todos
 * 
 * Features:
 * - Renders list of TodoItem components
 * - Shows empty state when no todos
 * - Semantic HTML list element
 * - Proper spacing between items
 * 
 * @param props - Component props
 * @returns List element or empty state
 */
export function TodoList({ todos, onToggle, onDelete, className = '' }: TodoListProps) {
  // Empty state
  if (todos.length === 0) {
    return (
      <div className={`text-center py-12 ${className}`}>
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
          <svg
            className="w-8 h-8 text-gray-400 dark:text-gray-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            />
          </svg>
        </div>
        <p className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-1">
          할일이 없습니다
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          새로운 할일을 추가해보세요
        </p>
      </div>
    )
  }

  // Todo list
  return (
    <ul className={`space-y-3 ${className}`} role="list">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </ul>
  )
}
