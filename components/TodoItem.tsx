/**
 * TodoItem Component
 * Feature: 001-todo-management
 * User Story: US1 (기본 할일 관리)
 * 
 * Displays a single todo item with checkbox and delete button
 */

'use client'

import { memo } from 'react'
import { formatDate } from '@/lib/utils'
import type { Todo } from '@/lib/types'

export interface TodoItemProps {
  /** Todo item to display */
  todo: Todo
  /** Callback fired when checkbox is toggled */
  onToggle: (id: string) => void
  /** Callback fired when delete button is clicked */
  onDelete: (id: string) => void
  /** Optional CSS class name */
  className?: string
}

/**
 * TodoItem component for displaying a single todo
 * 
 * Features:
 * - Checkbox for completion status
 * - Strike-through text for completed todos
 * - Delete button
 * - Optional description display
 * - Creation date display
 * - Accessible controls with proper labels
 * 
 * @param props - Component props
 * @returns List item element
 */
const TodoItemComponent = ({ todo, onToggle, onDelete, className = '' }: TodoItemProps) => {
  const handleToggle = () => {
    onToggle(todo.id)
  }

  const handleDelete = () => {
    onDelete(todo.id)
  }

  return (
    <li
      className={`p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm hover:shadow-md transition-shadow ${className}`}
    >
      <div className="flex items-start gap-3">
        {/* Checkbox - 44x44px touch target */}
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={handleToggle}
          aria-checked={todo.completed}
          aria-label={`${todo.title} 완료 여부`}
          className="mt-1 w-6 h-6 min-w-11 min-h-11 sm:w-5 sm:h-5 sm:min-w-0 sm:min-h-0 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:ring-offset-0 cursor-pointer"
        />

        {/* Content */}
        <div className="flex-1 min-w-0" onClick={handleToggle}>
          {/* Title */}
          <h3
            className={`text-base font-medium cursor-pointer ${
              todo.completed
                ? 'line-through opacity-60 text-gray-500 dark:text-gray-400'
                : 'text-gray-900 dark:text-gray-100'
            }`}
          >
            {todo.title}
          </h3>

          {/* Description */}
          {todo.description && (
            <p
              className={`mt-1 text-sm ${
                todo.completed
                  ? 'opacity-50 text-gray-400 dark:text-gray-500'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              {todo.description}
            </p>
          )}

          {/* Created Date */}
          <p className="mt-2 text-xs text-gray-400 dark:text-gray-500">
            {formatDate(todo.createdAt)}
          </p>
        </div>

        {/* Delete Button - 44x44px touch target */}
        <button
          onClick={handleDelete}
          aria-label={`${todo.title} 삭제`}
          className="shrink-0 px-3 py-2 min-w-11 min-h-11 flex items-center justify-center text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 dark:focus:ring-red-400"
        >
          삭제
        </button>
      </div>
    </li>
  )
}

export const TodoItem = memo(TodoItemComponent)
