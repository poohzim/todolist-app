/**
 * Unit tests for TodoItem component
 * Feature: 001-todo-management
 * TDD: Tests written first
 * User Story: US1 (기본 할일 관리)
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TodoItem } from '@/components/TodoItem'
import type { Todo } from '@/lib/types'

const mockTodo: Todo = {
  id: 'test-id-1',
  title: '테스트 할일',
  description: '테스트 설명',
  completed: false,
  createdAt: new Date('2025-01-01').getTime(),
}

describe('TodoItem', () => {
  describe('렌더링', () => {
    it('should render todo title', () => {
      render(
        <TodoItem
          todo={mockTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      expect(screen.getByText('테스트 할일')).toBeInTheDocument()
    })

    it('should render todo description when provided', () => {
      render(
        <TodoItem
          todo={mockTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      expect(screen.getByText('테스트 설명')).toBeInTheDocument()
    })

    it('should not render description when not provided', () => {
      const todoWithoutDescription = { ...mockTodo, description: undefined }
      
      render(
        <TodoItem
          todo={todoWithoutDescription}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      expect(screen.queryByText('테스트 설명')).not.toBeInTheDocument()
    })

    it('should render checkbox', () => {
      render(
        <TodoItem
          todo={mockTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      expect(screen.getByRole('checkbox')).toBeInTheDocument()
    })

    it('should render delete button', () => {
      render(
        <TodoItem
          todo={mockTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      expect(screen.getByRole('button', { name: /삭제/i })).toBeInTheDocument()
    })

    it('should render formatted date', () => {
      render(
        <TodoItem
          todo={mockTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      // Date should be formatted (e.g., "2025.01.01" or similar)
      expect(screen.getByText(/2025/)).toBeInTheDocument()
    })
  })

  describe('체크박스 상태 (FR-003)', () => {
    it('should show unchecked checkbox for active todo', () => {
      render(
        <TodoItem
          todo={mockTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      const checkbox = screen.getByRole('checkbox') as HTMLInputElement
      expect(checkbox.checked).toBe(false)
    })

    it('should show checked checkbox for completed todo', () => {
      const completedTodo = { ...mockTodo, completed: true }
      
      render(
        <TodoItem
          todo={completedTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      const checkbox = screen.getByRole('checkbox') as HTMLInputElement
      expect(checkbox.checked).toBe(true)
    })

    it('should apply strikethrough to completed todo title', () => {
      const completedTodo = { ...mockTodo, completed: true }
      
      render(
        <TodoItem
          todo={completedTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      const title = screen.getByText('테스트 할일')
      expect(title.className).toContain('line-through')
    })

    it('should not apply strikethrough to active todo title', () => {
      render(
        <TodoItem
          todo={mockTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      const title = screen.getByText('테스트 할일')
      expect(title.className).not.toContain('line-through')
    })
  })

  describe('상호작용', () => {
    it('should call onToggle when checkbox is clicked', async () => {
      const user = userEvent.setup()
      const onToggle = vi.fn()
      
      render(
        <TodoItem
          todo={mockTodo}
          onToggle={onToggle}
          onDelete={vi.fn()}
        />
      )
      
      const checkbox = screen.getByRole('checkbox')
      await user.click(checkbox)
      
      expect(onToggle).toHaveBeenCalledTimes(1)
      expect(onToggle).toHaveBeenCalledWith('test-id-1')
    })

    it('should call onDelete when delete button is clicked', async () => {
      const user = userEvent.setup()
      const onDelete = vi.fn()
      
      render(
        <TodoItem
          todo={mockTodo}
          onToggle={vi.fn()}
          onDelete={onDelete}
        />
      )
      
      const deleteButton = screen.getByRole('button', { name: /삭제/i })
      await user.click(deleteButton)
      
      expect(onDelete).toHaveBeenCalledTimes(1)
      expect(onDelete).toHaveBeenCalledWith('test-id-1')
    })

    it('should toggle on label click', async () => {
      const user = userEvent.setup()
      const onToggle = vi.fn()
      
      render(
        <TodoItem
          todo={mockTodo}
          onToggle={onToggle}
          onDelete={vi.fn()}
        />
      )
      
      const label = screen.getByText('테스트 할일')
      await user.click(label)
      
      expect(onToggle).toHaveBeenCalledTimes(1)
    })
  })

  describe('접근성', () => {
    it('should have proper checkbox label', () => {
      render(
        <TodoItem
          todo={mockTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      const checkbox = screen.getByRole('checkbox')
      expect(checkbox).toHaveAccessibleName()
    })

    it('should have proper delete button label', () => {
      render(
        <TodoItem
          todo={mockTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      const deleteButton = screen.getByRole('button', { name: /삭제/i })
      expect(deleteButton).toHaveAttribute('aria-label')
    })

    it('should use semantic HTML list item', () => {
      const { container } = render(
        <TodoItem
          todo={mockTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      expect(container.querySelector('li')).toBeInTheDocument()
    })

    it('should indicate completed state to screen readers', () => {
      const completedTodo = { ...mockTodo, completed: true }
      
      render(
        <TodoItem
          todo={completedTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      const checkbox = screen.getByRole('checkbox')
      expect(checkbox).toHaveAttribute('aria-checked', 'true')
    })
  })

  describe('스타일링 (다크모드)', () => {
    it('should apply different styles for completed todo', () => {
      const completedTodo = { ...mockTodo, completed: true }
      
      render(
        <TodoItem
          todo={completedTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      const title = screen.getByText('테스트 할일')
      expect(title.className).toContain('line-through')
      expect(title.className).toContain('opacity')
    })

    it('should apply Tailwind classes', () => {
      const { container } = render(
        <TodoItem
          todo={mockTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      const listItem = container.querySelector('li')
      expect(listItem?.className).toBeTruthy()
    })

    it('should have hover styles on delete button', () => {
      render(
        <TodoItem
          todo={mockTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      const deleteButton = screen.getByRole('button', { name: /삭제/i })
      expect(deleteButton.className).toContain('hover:')
    })
  })

  describe('엣지 케이스', () => {
    it('should handle very long title gracefully', () => {
      const longTitleTodo = {
        ...mockTodo,
        title: 'A'.repeat(100),
      }
      
      render(
        <TodoItem
          todo={longTitleTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      expect(screen.getByText('A'.repeat(100))).toBeInTheDocument()
    })

    it('should handle very long description gracefully', () => {
      const longDescriptionTodo = {
        ...mockTodo,
        description: 'A'.repeat(500),
      }
      
      render(
        <TodoItem
          todo={longDescriptionTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      expect(screen.getByText('A'.repeat(500))).toBeInTheDocument()
    })

    it('should handle special characters in title', () => {
      const specialTodo = {
        ...mockTodo,
        title: '<script>alert("xss")</script>',
      }
      
      render(
        <TodoItem
          todo={specialTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
        />
      )
      
      // React automatically escapes HTML
      expect(screen.getByText('<script>alert("xss")</script>')).toBeInTheDocument()
    })
  })
})
