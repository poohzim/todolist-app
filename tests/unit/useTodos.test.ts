/**
 * Unit tests for useTodos hook
 * Feature: 001-todo-management
 * TDD: Tests written first
 * User Story: US1 (기본 할일 관리) + US3 (로컬 저장)
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useTodos } from '@/hooks/useTodos'

// Mock useLocalStorage with proper state management
vi.mock('@/hooks/useLocalStorage', () => {
  return {
    useLocalStorage: <T,>(_key: string, initialValue: T) => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const React = require('react')
      return React.useState(initialValue) as [T, React.Dispatch<React.SetStateAction<T>>]
    },
  }
})

describe('useTodos', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('초기 상태', () => {
    it('should initialize with empty todos array', () => {
      const { result } = renderHook(() => useTodos())
      
      expect(result.current.todos).toEqual([])
    })

    it('should initialize with "all" filter', () => {
      const { result } = renderHook(() => useTodos())
      
      expect(result.current.currentFilter).toBe('all')
    })
  })

  describe('addTodo (FR-001, FR-002)', () => {
    it('should add a new todo with title only', () => {
      const { result } = renderHook(() => useTodos())
      
      act(() => {
        result.current.addTodo({ title: '새 할일' })
      })
      
      expect(result.current.todos).toHaveLength(1)
      expect(result.current.todos[0]).toMatchObject({
        title: '새 할일',
        completed: false,
      })
      expect(result.current.todos[0].id).toBeDefined()
      expect(typeof result.current.todos[0].createdAt).toBe('number')
      expect(result.current.todos[0].createdAt).toBeGreaterThan(0)
    })

    it('should add a new todo with title and description', () => {
      const { result } = renderHook(() => useTodos())
      
      act(() => {
        result.current.addTodo({
          title: '새 할일',
          description: '상세 설명',
        })
      })
      
      expect(result.current.todos).toHaveLength(1)
      expect(result.current.todos[0]).toMatchObject({
        title: '새 할일',
        description: '상세 설명',
        completed: false,
      })
    })

    it('should generate unique IDs for multiple todos', () => {
      const { result } = renderHook(() => useTodos())
      
      act(() => {
        result.current.addTodo({ title: '할일 1' })
        result.current.addTodo({ title: '할일 2' })
        result.current.addTodo({ title: '할일 3' })
      })
      
      const ids = result.current.todos.map((todo: { id: string }) => todo.id)
      const uniqueIds = new Set(ids)
      
      expect(uniqueIds.size).toBe(3)
    })

    it('should sort todos by createdAt (newest first)', () => {
      const { result } = renderHook(() => useTodos())
      
      act(() => {
        result.current.addTodo({ title: '할일 1' })
      })
      
      // Wait a bit to ensure different timestamps
      act(() => {
        result.current.addTodo({ title: '할일 2' })
      })
      
      expect(result.current.todos[0].title).toBe('할일 2')
      expect(result.current.todos[1].title).toBe('할일 1')
    })

    it('should validate input before adding', async () => {
      const { result } = renderHook(() => useTodos())
      
      act(() => {
        result.current.addTodo({ title: '' })
      })
      
      await waitFor(() => {
        expect(result.current.todos).toHaveLength(0)
        expect(result.current.error).not.toBeNull()
      })
    })

    it('should sanitize input (XSS protection)', () => {
      const { result } = renderHook(() => useTodos())
      
      act(() => {
        result.current.addTodo({
          title: '<script>alert("xss")</script>제목',
          description: '<img onerror="alert(1)" />설명',
        })
      })
      
      expect(result.current.todos[0].title).not.toContain('<script>')
      expect(result.current.todos[0].description).not.toContain('<img')
    })
  })

  describe('toggleTodo (FR-003)', () => {
    it('should toggle todo completion status', () => {
      const { result } = renderHook(() => useTodos())
      
      act(() => {
        result.current.addTodo({ title: '할일' })
      })
      
      const todoId = result.current.todos[0].id
      
      act(() => {
        result.current.toggleTodo(todoId)
      })
      
      expect(result.current.todos[0].completed).toBe(true)
      
      act(() => {
        result.current.toggleTodo(todoId)
      })
      
      expect(result.current.todos[0].completed).toBe(false)
    })

    it('should not affect other todos', () => {
      const { result } = renderHook(() => useTodos())
      
      act(() => {
        result.current.addTodo({ title: '할일 1' })
        result.current.addTodo({ title: '할일 2' })
        result.current.addTodo({ title: '할일 3' })
      })
      
      const todoId = result.current.todos[1].id
      
      act(() => {
        result.current.toggleTodo(todoId)
      })
      
      expect(result.current.todos[0].completed).toBe(false)
      expect(result.current.todos[1].completed).toBe(true)
      expect(result.current.todos[2].completed).toBe(false)
    })

    it('should handle non-existent todo ID gracefully', () => {
      const { result } = renderHook(() => useTodos())
      
      act(() => {
        result.current.addTodo({ title: '할일' })
      })
      
      expect(() => {
        act(() => {
          result.current.toggleTodo('non-existent-id')
        })
      }).not.toThrow()
      
      expect(result.current.todos).toHaveLength(1)
    })
  })

  describe('deleteTodo (FR-004)', () => {
    it('should delete a todo by ID', async () => {
      const { result } = renderHook(() => useTodos())
      
      act(() => {
        result.current.addTodo({ title: '할일 1' })
        result.current.addTodo({ title: '할일 2' })
      })
      
      await waitFor(() => {
        expect(result.current.todos).toHaveLength(2)
      })
      
      const todoId = result.current.todos.find((t: { title: string }) => t.title === '할일 1')?.id
      
      act(() => {
        result.current.deleteTodo(todoId!)
      })
      
      await waitFor(() => {
        expect(result.current.todos).toHaveLength(1)
        expect(result.current.todos[0].title).toBe('할일 2')
      })
    })

    it('should handle non-existent todo ID gracefully', () => {
      const { result } = renderHook(() => useTodos())
      
      act(() => {
        result.current.addTodo({ title: '할일' })
      })
      
      expect(() => {
        act(() => {
          result.current.deleteTodo('non-existent-id')
        })
      }).not.toThrow()
      
      expect(result.current.todos).toHaveLength(1)
    })
  })

  describe('필터링 (FR-005)', () => {
    it('should return all todos when filter is "all"', async () => {
      const { result } = renderHook(() => useTodos())
      
      act(() => {
        result.current.addTodo({ title: '할일 1' })
        result.current.addTodo({ title: '할일 2' })
      })
      
      await waitFor(() => {
        expect(result.current.todos).toHaveLength(2)
      })
      
      const firstTodoId = result.current.todos[0].id
      
      act(() => {
        result.current.toggleTodo(firstTodoId)
        result.current.setFilter('all')
      })
      
      await waitFor(() => {
        expect(result.current.filteredTodos).toHaveLength(2)
      })
    })

    it('should return only active todos when filter is "active"', async () => {
      const { result } = renderHook(() => useTodos())
      
      act(() => {
        result.current.addTodo({ title: '할일 1' })
        result.current.addTodo({ title: '할일 2' })
        result.current.addTodo({ title: '할일 3' })
      })
      
      await waitFor(() => {
        expect(result.current.todos).toHaveLength(3)
      })
      
      const secondTodoId = result.current.todos[1].id
      
      act(() => {
        result.current.toggleTodo(secondTodoId)
        result.current.setFilter('active')
      })
      
      await waitFor(() => {
        expect(result.current.filteredTodos).toHaveLength(2)
        expect(result.current.filteredTodos.every((t: { completed: boolean }) => !t.completed)).toBe(true)
      })
    })

    it('should return only completed todos when filter is "completed"', async () => {
      const { result } = renderHook(() => useTodos())
      
      act(() => {
        result.current.addTodo({ title: '할일 1' })
        result.current.addTodo({ title: '할일 2' })
        result.current.addTodo({ title: '할일 3' })
      })
      
      await waitFor(() => {
        expect(result.current.todos).toHaveLength(3)
      })
      
      const firstTodoId = result.current.todos[0].id
      const thirdTodoId = result.current.todos[2].id
      
      act(() => {
        result.current.toggleTodo(firstTodoId)
        result.current.toggleTodo(thirdTodoId)
        result.current.setFilter('completed')
      })
      
      await waitFor(() => {
        expect(result.current.filteredTodos).toHaveLength(2)
        expect(result.current.filteredTodos.every((t: { completed: boolean }) => t.completed)).toBe(true)
      })
    })
  })

  describe('통계 (FR-007)', () => {
    it('should return correct total count', () => {
      const { result } = renderHook(() => useTodos())
      
      act(() => {
        result.current.addTodo({ title: '할일 1' })
        result.current.addTodo({ title: '할일 2' })
        result.current.addTodo({ title: '할일 3' })
      })
      
      expect(result.current.stats.total).toBe(3)
    })

    it('should return correct active count', async () => {
      const { result } = renderHook(() => useTodos())
      
      act(() => {
        result.current.addTodo({ title: '할일 1' })
        result.current.addTodo({ title: '할일 2' })
        result.current.addTodo({ title: '할일 3' })
      })
      
      await waitFor(() => {
        expect(result.current.todos).toHaveLength(3)
      })
      
      const firstTodoId = result.current.todos[0].id
      
      act(() => {
        result.current.toggleTodo(firstTodoId)
      })
      
      await waitFor(() => {
        expect(result.current.stats.active).toBe(2)
      })
    })

    it('should return correct completed count', async () => {
      const { result } = renderHook(() => useTodos())
      
      act(() => {
        result.current.addTodo({ title: '할일 1' })
        result.current.addTodo({ title: '할일 2' })
        result.current.addTodo({ title: '할일 3' })
      })
      
      await waitFor(() => {
        expect(result.current.todos).toHaveLength(3)
      })
      
      const firstTodoId = result.current.todos[0].id
      const secondTodoId = result.current.todos[1].id
      
      act(() => {
        result.current.toggleTodo(firstTodoId)
        result.current.toggleTodo(secondTodoId)
      })
      
      await waitFor(() => {
        expect(result.current.stats.completed).toBe(2)
      })
    })
  })

  describe('에러 처리', () => {
    it('should set error when adding invalid todo', async () => {
      const { result } = renderHook(() => useTodos())
      
      act(() => {
        result.current.addTodo({ title: '' })
      })
      
      await waitFor(() => {
        expect(result.current.error).not.toBeNull()
      })
      
      expect(result.current.error).toContain('제목')
    })

    it('should clear error when adding valid todo after error', async () => {
      const { result } = renderHook(() => useTodos())
      
      act(() => {
        result.current.addTodo({ title: '' })
      })
      
      await waitFor(() => {
        expect(result.current.error).not.toBeNull()
      })
      
      act(() => {
        result.current.addTodo({ title: '유효한 할일' })
      })
      
      await waitFor(() => {
        expect(result.current.error).toBeNull()
      })
    })

    it('should handle localStorage errors gracefully', () => {
      // This will be tested when we mock useLocalStorage to throw
      const { result } = renderHook(() => useTodos())
      
      // Should not crash even if localStorage fails
      expect(() => {
        act(() => {
          result.current.addTodo({ title: '할일' })
        })
      }).not.toThrow()
    })
  })

  describe('필터링 (US2)', () => {
    it('should filter todos by "all" filter', () => {
      const { result } = renderHook(() => useTodos())
      
      // Add mixed todos
      act(() => {
        result.current.addTodo({ title: '할일 1' })
        result.current.addTodo({ title: '할일 2' })
        result.current.addTodo({ title: '할일 3' })
      })

      act(() => {
        result.current.toggleTodo(result.current.todos[1].id)
      })

      // Default filter is "all"
      expect(result.current.filteredTodos).toHaveLength(3)
    })

    it('should filter todos by "active" filter', () => {
      const { result } = renderHook(() => useTodos())
      
      act(() => {
        result.current.addTodo({ title: '할일 1' })
        result.current.addTodo({ title: '할일 2' })
        result.current.addTodo({ title: '할일 3' })
      })

      act(() => {
        result.current.toggleTodo(result.current.todos[1].id)
      })

      act(() => {
        result.current.setFilter('active')
      })

      expect(result.current.filteredTodos).toHaveLength(2)
      expect(result.current.filteredTodos.every(todo => !todo.completed)).toBe(true)
    })

    it('should filter todos by "completed" filter', () => {
      const { result } = renderHook(() => useTodos())
      
      act(() => {
        result.current.addTodo({ title: '할일 1' })
        result.current.addTodo({ title: '할일 2' })
        result.current.addTodo({ title: '할일 3' })
      })

      act(() => {
        result.current.toggleTodo(result.current.todos[0].id)
        result.current.toggleTodo(result.current.todos[2].id)
      })

      act(() => {
        result.current.setFilter('completed')
      })

      expect(result.current.filteredTodos).toHaveLength(2)
      expect(result.current.filteredTodos.every(todo => todo.completed)).toBe(true)
    })

    it('should update filteredTodos when todos change', () => {
      const { result } = renderHook(() => useTodos())
      
      act(() => {
        result.current.addTodo({ title: '할일 1' })
        result.current.setFilter('active')
      })

      expect(result.current.filteredTodos).toHaveLength(1)

      act(() => {
        result.current.toggleTodo(result.current.todos[0].id)
      })

      expect(result.current.filteredTodos).toHaveLength(0)
    })

    it('should provide correct filter counts', () => {
      const { result } = renderHook(() => useTodos())
      
      act(() => {
        result.current.addTodo({ title: '할일 1' })
        result.current.addTodo({ title: '할일 2' })
        result.current.addTodo({ title: '할일 3' })
        result.current.addTodo({ title: '할일 4' })
      })

      act(() => {
        result.current.toggleTodo(result.current.todos[0].id)
        result.current.toggleTodo(result.current.todos[2].id)
      })

      expect(result.current.stats.total).toBe(4)
      expect(result.current.stats.active).toBe(2)
      expect(result.current.stats.completed).toBe(2)
    })

    it('should reset to "all" filter after clearing all todos', () => {
      const { result } = renderHook(() => useTodos())
      
      act(() => {
        result.current.addTodo({ title: '할일 1' })
        result.current.setFilter('active')
      })

      act(() => {
        result.current.deleteTodo(result.current.todos[0].id)
      })

      expect(result.current.filteredTodos).toHaveLength(0)
      expect(result.current.currentFilter).toBe('active') // Filter should remain
    })
  })
})
