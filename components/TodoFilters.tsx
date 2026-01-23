/**
 * TodoFilters Component
 * Feature: 001-todo-management
 * User Story: US2 (할일 필터링)
 * 
 * Allows users to filter todos by "all", "active", or "completed" status.
 * 
 * @example
 * ```tsx
 * <TodoFilters
 *   currentFilter="all"
 *   onFilterChange={(filter) => setFilter(filter)}
 *   counts={{ all: 10, active: 6, completed: 4 }}
 * />
 * ```
 */

'use client'

import { memo } from 'react'
import type { FilterType } from '@/lib/types'

interface TodoFiltersProps {
  /** Current active filter */
  currentFilter: FilterType
  /** Callback when filter changes */
  onFilterChange: (filter: FilterType) => void
  /** Optional todo counts for each filter */
  counts?: {
    all: number
    active: number
    completed: number
  }
}

/**
 * Filter buttons for displaying todos by status
 */
const TodoFiltersComponent = ({
  currentFilter,
  onFilterChange,
  counts,
}: TodoFiltersProps) => {
  const filters: { value: FilterType; label: string }[] = [
    { value: 'all', label: '전체' },
    { value: 'active', label: '진행중' },
    { value: 'completed', label: '완료' },
  ]

  const handleFilterClick = (filter: FilterType) => {
    // Don't call callback if already active
    if (filter !== currentFilter) {
      onFilterChange(filter)
    }
  }

  return (
    <div
      className="flex gap-2 justify-center flex-wrap"
      role="group"
      aria-label="할일 필터"
    >
      {filters.map(({ value, label }) => {
        const isActive = currentFilter === value
        const count = counts?.[value]

        return (
          <button
            key={value}
            onClick={() => handleFilterClick(value)}
            className={`
              px-4 py-2 min-h-11 rounded-lg font-medium transition-all text-base
              ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md dark:bg-blue-500'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'
              }
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
              dark:focus:ring-offset-gray-900
            `}
            aria-pressed={isActive}
            aria-label={`${label} 필터${count !== undefined ? ` (${count}개)` : ''}`}
          >
            {label}
            {count !== undefined && (
              <span className="ml-2 text-sm opacity-90">
                {count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export default memo(TodoFiltersComponent)
