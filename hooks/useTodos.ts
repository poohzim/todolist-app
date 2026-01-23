/**
 * Custom hook for managing todos with localStorage persistence
 * Feature: 001-todo-management
 * User Story: US1 (기본 할일 관리) + US3 (로컬 저장)
 * 
 * @example
 * ```tsx
 * const { todos, addTodo, toggleTodo, deleteTodo, filteredTodos, stats } = useTodos()
 * 
 * // Add a new todo
 * addTodo({ title: '새 할일', description: '설명' })
 * 
 * // Toggle completion status
 * toggleTodo(todoId)
 * 
 * // Delete a todo
 * deleteTodo(todoId)
 * 
 * // Filter todos
 * setFilter('active')
 * console.log(filteredTodos) // Only active todos
 * 
 * // Get statistics
 * console.log(stats) // { total: 10, active: 7, completed: 3 }
 * ```
 */

import { useCallback, useMemo, useState } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { validateCreateTodo } from '@/lib/validation'
import { generateId, sanitizeInput, sortTodosByCreatedAt } from '@/lib/utils'
import { STORAGE_KEYS } from '@/lib/constants'
import type { Todo, CreateTodoInput, FilterType } from '@/lib/types'

interface UseTodosReturn {
  /** All todos sorted by createdAt (newest first) */
  todos: Todo[]
  /** Filtered todos based on current filter */
  filteredTodos: Todo[]
  /** Current filter type */
  currentFilter: FilterType
  /** Statistics about todos */
  stats: {
    total: number
    active: number
    completed: number
  }
  /** Error message if any */
  error: string | null
  /** Add a new todo (FR-001, FR-002) */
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
  const [todos, setTodos] = useLocalStorage<Todo[]>(STORAGE_KEYS.TODOS, [])
  const [currentFilter, setCurrentFilter] = useState<FilterType>('all')
  const [error, setError] = useState<string | null>(null)

  /**
   * Add a new todo (FR-001, FR-002)
   * Validates input, sanitizes content, generates unique ID
   */
  const addTodo = useCallback(
    (input: CreateTodoInput) => {
      // Validate input (FR-014)
      const validation = validateCreateTodo(input)
      if (!validation.isValid) {
        setError(validation.errors[0]) // Use first error message
        return
      }

      // Clear previous error
      setError(null)

      // Sanitize input (XSS protection)
      const sanitizedTitle = sanitizeInput(input.title.trim())
      const sanitizedDescription = input.description?.trim()
        ? sanitizeInput(input.description.trim())
        : undefined

      // Create new todo
      const newTodo: Todo = {
        id: generateId(), // FR-002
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

  /**
   * Toggle todo completion status (FR-003)
   */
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

  /**
   * Delete a todo (FR-004)
   */
  const deleteTodo = useCallback(
    (id: string) => {
      setTodos((prevTodos) => prevTodos.filter((todo) => todo.id !== id))
    },
    [setTodos]
  )

  /**
   * Set filter type (FR-005)
   */
  const setFilter = useCallback((filter: FilterType) => {
    setCurrentFilter(filter)
  }, [])

  /**
   * Filter todos based on current filter (FR-005)
   */
  const filteredTodos = useMemo(() => {
    switch (currentFilter) {
      case 'active':
        return todos.filter((todo) => !todo.completed)
      case 'completed':
        return todos.filter((todo) => todo.completed)
      case 'all':
      default:
        return todos
    }
  }, [todos, currentFilter])

  /**
   * Calculate statistics (FR-007)
   */
  const stats = useMemo(() => {
    const total = todos.length
    const completed = todos.filter((todo) => todo.completed).length
    const active = total - completed

    return { total, active, completed }
  }, [todos])

  return {
    todos,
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
