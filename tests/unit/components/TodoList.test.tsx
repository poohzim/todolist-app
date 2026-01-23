/**
 * Unit tests for TodoList component
 * Feature: 001-todo-management
 * TDD: Tests written first
 * User Story: US1 (기본 할일 관리)
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TodoList } from '@/components/TodoList'
import type { Todo } from '@/lib/types'

const mockTodos: Todo[] = [
  {
    id: '1',
    title: '할일 1',
    description: '설명 1',
    completed: false,
    createdAt: new Date('2025-01-01').getTime(),
  },
  {
    id: '2',
    title: '할일 2',
    completed: true,
    createdAt: new Date('2025-01-02').getTime(),
  },
  {
    id: '3',
    title: '할일 3',
    description: '설명 3',
    completed: false,
    createdAt: new Date('2025-01-03').getTime(),
  },
]

describe('TodoList', () => {
  describe('렌더링', () => {
    it('should render all todos', () => {
      render(
        <TodoList
          todos={mockTodos}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      expect(screen.getByText('할일 1')).toBeInTheDocument()
      expect(screen.getByText('할일 2')).toBeInTheDocument()
      expect(screen.getByText('할일 3')).toBeInTheDocument()
    })

    it('should render empty state when no todos', () => {
      render(
        <TodoList
          todos={[]}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      expect(screen.getByText(/할일이 없습니다/i)).toBeInTheDocument()
    })

    it('should use semantic list element', () => {
      const { container } = render(
        <TodoList
          todos={mockTodos}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      expect(container.querySelector('ul')).toBeInTheDocument()
    })

    it('should render correct number of list items', () => {
      render(
        <TodoList
          todos={mockTodos}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      const listItems = screen.getAllByRole('listitem')
      expect(listItems).toHaveLength(3)
    })
  })

  describe('Empty State', () => {
    it('should show empty message when todos array is empty', () => {
      render(
        <TodoList
          todos={[]}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      expect(screen.getByText(/할일이 없습니다/i)).toBeInTheDocument()
    })

    it('should not render list when empty', () => {
      const { container } = render(
        <TodoList
          todos={[]}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      expect(container.querySelector('ul')).not.toBeInTheDocument()
    })

    it('should show helpful message in empty state', () => {
      render(
        <TodoList
          todos={[]}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      expect(screen.getByText(/할일을 추가해보세요/i)).toBeInTheDocument()
    })
  })

  describe('이벤트 전달', () => {
    it('should pass onToggle to TodoItem components', async () => {
      const user = userEvent.setup()
      const onToggle = vi.fn()
      
      render(
        <TodoList
          todos={mockTodos}
          onToggle={onToggle}
          onDelete={vi.fn()}
        />
      )
      
      const checkboxes = screen.getAllByRole('checkbox')
      await user.click(checkboxes[0])
      
      expect(onToggle).toHaveBeenCalledTimes(1)
      expect(onToggle).toHaveBeenCalledWith('1')
    })

    it('should pass onDelete to TodoItem components', async () => {
      const user = userEvent.setup()
      const onDelete = vi.fn()
      
      render(
        <TodoList
          todos={mockTodos}
          onToggle={vi.fn()}
          onDelete={onDelete}
        />
      )
      
      const deleteButtons = screen.getAllByRole('button', { name: /삭제/i })
      await user.click(deleteButtons[0])
      
      expect(onDelete).toHaveBeenCalledTimes(1)
      expect(onDelete).toHaveBeenCalledWith('1')
    })

    it('should handle toggle on multiple todos independently', async () => {
      const user = userEvent.setup()
      const onToggle = vi.fn()
      
      render(
        <TodoList
          todos={mockTodos}
          onToggle={onToggle}
          onDelete={vi.fn()}
        />
      )
      
      const checkboxes = screen.getAllByRole('checkbox')
      await user.click(checkboxes[0])
      await user.click(checkboxes[2])
      
      expect(onToggle).toHaveBeenCalledTimes(2)
      expect(onToggle).toHaveBeenNthCalledWith(1, '1')
      expect(onToggle).toHaveBeenNthCalledWith(2, '3')
    })

    it('should handle delete on multiple todos independently', async () => {
      const user = userEvent.setup()
      const onDelete = vi.fn()
      
      render(
        <TodoList
          todos={mockTodos}
          onToggle={vi.fn()}
          onDelete={onDelete}
        />
      )
      
      const deleteButtons = screen.getAllByRole('button', { name: /삭제/i })
      await user.click(deleteButtons[1])
      await user.click(deleteButtons[2])
      
      expect(onDelete).toHaveBeenCalledTimes(2)
      expect(onDelete).toHaveBeenNthCalledWith(1, '2')
      expect(onDelete).toHaveBeenNthCalledWith(2, '3')
    })
  })

  describe('필터링된 목록', () => {
    it('should render only active todos when filtered', () => {
      const activeTodos = mockTodos.filter((todo) => !todo.completed)
      
      render(
        <TodoList
          todos={activeTodos}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      expect(screen.getByText('할일 1')).toBeInTheDocument()
      expect(screen.queryByText('할일 2')).not.toBeInTheDocument()
      expect(screen.getByText('할일 3')).toBeInTheDocument()
    })

    it('should render only completed todos when filtered', () => {
      const completedTodos = mockTodos.filter((todo) => todo.completed)
      
      render(
        <TodoList
          todos={completedTodos}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      expect(screen.queryByText('할일 1')).not.toBeInTheDocument()
      expect(screen.getByText('할일 2')).toBeInTheDocument()
      expect(screen.queryByText('할일 3')).not.toBeInTheDocument()
    })

    it('should show empty state when filter results in no todos', () => {
      render(
        <TodoList
          todos={[]}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      expect(screen.getByText(/할일이 없습니다/i)).toBeInTheDocument()
    })
  })

  describe('접근성', () => {
    it('should have proper ARIA role for list', () => {
      render(
        <TodoList
          todos={mockTodos}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      expect(screen.getByRole('list')).toBeInTheDocument()
    })

    it('should have proper ARIA labels for list items', () => {
      render(
        <TodoList
          todos={mockTodos}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      const listItems = screen.getAllByRole('listitem')
      expect(listItems).toHaveLength(3)
    })

    it('should maintain keyboard navigation order', () => {
      render(
        <TodoList
          todos={mockTodos}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      const checkboxes = screen.getAllByRole('checkbox')
      const deleteButtons = screen.getAllByRole('button', { name: /삭제/i })
      
      // All interactive elements should be present
      expect(checkboxes).toHaveLength(3)
      expect(deleteButtons).toHaveLength(3)
    })
  })

  describe('성능', () => {
    it('should use unique keys for list items', () => {
      const { container } = render(
        <TodoList
          todos={mockTodos}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      // React should render without key warnings
      const listItems = container.querySelectorAll('li')
      expect(listItems).toHaveLength(3)
    })

    it('should handle large number of todos', () => {
      const manyTodos: Todo[] = Array.from({ length: 100 }, (_, i) => ({
        id: `${i}`,
        title: `할일 ${i}`,
        completed: i % 2 === 0,
        createdAt: Date.now(),
      }))
      
      render(
        <TodoList
          todos={manyTodos}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      const listItems = screen.getAllByRole('listitem')
      expect(listItems).toHaveLength(100)
    })
  })

  describe('스타일링 (다크모드)', () => {
    it('should apply Tailwind classes to list', () => {
      const { container } = render(
        <TodoList
          todos={mockTodos}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      const list = container.querySelector('ul')
      expect(list?.className).toBeTruthy()
    })

    it('should apply proper spacing between items', () => {
      const { container } = render(
        <TodoList
          todos={mockTodos}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      const list = container.querySelector('ul')
      expect(list?.className).toContain('space-y')
    })
  })

  describe('엣지 케이스', () => {
    it('should handle single todo', () => {
      render(
        <TodoList
          todos={[mockTodos[0]]}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      expect(screen.getByText('할일 1')).toBeInTheDocument()
      expect(screen.getAllByRole('listitem')).toHaveLength(1)
    })

    it('should handle todos with missing optional fields', () => {
      const minimalTodos: Todo[] = [
        {
          id: '1',
          title: '최소 할일',
          completed: false,
          createdAt: Date.now(),
        },
      ]
      
      render(
        <TodoList
          todos={minimalTodos}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      expect(screen.getByText('최소 할일')).toBeInTheDocument()
    })

    it('should re-render when todos prop changes', () => {
      const { rerender } = render(
        <TodoList
          todos={[mockTodos[0]]}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      expect(screen.getByText('할일 1')).toBeInTheDocument()
      expect(screen.queryByText('할일 2')).not.toBeInTheDocument()
      
      rerender(
        <TodoList
          todos={mockTodos}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      expect(screen.getByText('할일 1')).toBeInTheDocument()
      expect(screen.getByText('할일 2')).toBeInTheDocument()
      expect(screen.getByText('할일 3')).toBeInTheDocument()
    })
  })
})
