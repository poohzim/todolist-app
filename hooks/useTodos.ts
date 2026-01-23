/**
 * Custom hook for managing todos with localStorage persistence
 * Feature: 001-todo-management (US1, US2, US3)
 */

import { useCallback, useMemo, useState, useEffect } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { validateCreateTodo } from '@/lib/validation'
import { generateId, sanitizeInput, sortTodosByCreatedAt } from '@/lib/utils'
import { STORAGE_KEYS } from '@/lib/constants'
import type { Todo, CreateTodoInput, FilterType } from '@/lib/types'

interface UseTodosReturn {
  todos: Todo[]
  filteredTodos: Todo[]
  currentFilter: FilterType
  stats: { total: number; active: number; completed: number }
  error: string | null
  addTodo: (input: CreateTodoInput) => void
  /** Toggle todo completion status (FR-003) */
  toggleTodo: (id: string) => void
  /** Delete a todo (FR-004) */
  deleteTodo: (id: string) => void
  /** Set filter type (FR-005) */
  setFilter: (filter: FilterType) => void
}

/**
 * Hook for managing todos with localStorage persistence
 * 
 * Features:
 * - CRUD operations (Create, Read, Update, Delete)
 * - Automatic localStorage sync
 * - Input validation and sanitization (XSS protection)
 * - Filtering (all/active/completed)
 * - Statistics (total/active/completed counts)
 * - Error handling with user-friendly messages
 * 
 * @returns {UseTodosReturn} Todo management functions and state
 */
export function useTodos(): UseTodosReturn {
  const [todos, setTodos, storageError] = useLocalStorage<Todo[]>(STORAGE_KEYS.TODOS, [])
  const [currentFilter, setCurrentFilter] = useState<FilterType>('all')
  const [error, setError] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  // Show storage error if present
  useEffect(() => {
    if (storageError) {
      setError(storageError)
    }
  }, [storageError])

  // Prevent hydration mismatch - wait for client-side mount
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])

  // Use empty array during SSR to prevent hydration mismatch
  const displayTodos = useMemo(() => (mounted ? todos : []), [mounted, todos])

  const addTodo = useCallback(
    (input: CreateTodoInput) => {
      const validation = validateCreateTodo(input)
      if (!validation.isValid) {
        setError(validation.errors[0])
        return
      }

      setError(null)

      const sanitizedTitle = sanitizeInput(input.title.trim())
      const sanitizedDescription = input.description?.trim()
        ? sanitizeInput(input.description.trim())
        : undefined

      const newTodo: Todo = {
        id: generateId(),
        title: sanitizedTitle,
        description: sanitizedDescription,
        completed: false,
        createdAt: Date.now(),
      }

      // Add to todos and sort (newest first)
      setTodos((prevTodos) => sortTodosByCreatedAt([newTodo, ...prevTodos]))
    },
    [setTodos]
  )

  const toggleTodo = useCallback(
    (id: string) => {
      setTodos((prevTodos) =>
        prevTodos.map((todo) =>
          todo.id === id ? { ...todo, completed: !todo.completed } : todo
        )
      )
    },
    [setTodos]
  )

  const deleteTodo = useCallback(
    (id: string) => {
      setTodos((prevTodos) => prevTodos.filter((todo) => todo.id !== id))
    },
    [setTodos]
  )

  const setFilter = useCallback((filter: FilterType) => {
    setCurrentFilter(filter)
  }, [])

  const filteredTodos = useMemo(() => {
    switch (currentFilter) {
      case 'active':
        return displayTodos.filter((todo) => !todo.completed)
      case 'completed':
        return displayTodos.filter((todo) => todo.completed)
      case 'all':
      default:
        return displayTodos
    }
  }, [displayTodos, currentFilter])

  /**
   * Calculate statistics (FR-007)
   */
  const stats = useMemo(() => {
    const total = displayTodos.length
    const completed = displayTodos.filter((todo) => todo.completed).length
    const active = total - completed

    return { total, active, completed }
  }, [displayTodos])

  return {
    todos: displayTodos,
    filteredTodos,
    currentFilter,
    stats,
    error,
    addTodo,
    toggleTodo,
    deleteTodo,
    setFilter,
  }
}
