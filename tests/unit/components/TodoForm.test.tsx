/**
 * Unit tests for TodoForm component
 * Feature: 001-todo-management
 * TDD: Tests written first
 * User Story: US1 (기본 할일 관리)
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TodoForm } from '@/components/TodoForm'

describe('TodoForm', () => {
  describe('렌더링', () => {
    it('should render title input', () => {
      render(<TodoForm onSubmit={vi.fn()} />)
      
      expect(screen.getByLabelText(/제목/i)).toBeInTheDocument()
    })

    it('should render description textarea', () => {
      render(<TodoForm onSubmit={vi.fn()} />)
      
      expect(screen.getByLabelText(/설명/i)).toBeInTheDocument()
    })

    it('should render submit button', () => {
      render(<TodoForm onSubmit={vi.fn()} />)
      
      expect(screen.getByRole('button', { name: /추가/i })).toBeInTheDocument()
    })

    it('should mark title as required', () => {
      render(<TodoForm onSubmit={vi.fn()} />)
      
      const titleInput = screen.getByLabelText(/제목/i)
      expect(titleInput).toHaveAttribute('aria-required', 'true')
    })

    it('should not mark description as required', () => {
      render(<TodoForm onSubmit={vi.fn()} />)
      
      const descriptionTextarea = screen.getByLabelText(/설명/i)
      expect(descriptionTextarea).not.toBeRequired()
    })
  })

  describe('입력 처리', () => {
    it('should update title input value', async () => {
      const user = userEvent.setup()
      render(<TodoForm onSubmit={vi.fn()} />)
      
      const titleInput = screen.getByLabelText(/제목/i) as HTMLInputElement
      
      await user.type(titleInput, '새 할일')
      
      expect(titleInput.value).toBe('새 할일')
    })

    it('should update description textarea value', async () => {
      const user = userEvent.setup()
      render(<TodoForm onSubmit={vi.fn()} />)
      
      const descriptionTextarea = screen.getByLabelText(/설명/i) as HTMLTextAreaElement
      
      await user.type(descriptionTextarea, '상세 설명')
      
      expect(descriptionTextarea.value).toBe('상세 설명')
    })

    it('should enforce max length for title', () => {
      render(<TodoForm onSubmit={vi.fn()} />)
      
      const titleInput = screen.getByLabelText(/제목/i)
      
      expect(titleInput).toHaveAttribute('maxLength', '200')
    })

    it('should enforce max length for description', () => {
      render(<TodoForm onSubmit={vi.fn()} />)
      
      const descriptionTextarea = screen.getByLabelText(/설명/i)
      
      expect(descriptionTextarea).toHaveAttribute('maxLength', '1000')
    })
  })

  describe('폼 제출 (FR-001)', () => {
    it('should call onSubmit with title when form is submitted', async () => {
      const user = userEvent.setup()
      const onSubmit = vi.fn()
      render(<TodoForm onSubmit={onSubmit} />)
      
      const titleInput = screen.getByLabelText(/제목/i)
      const submitButton = screen.getByRole('button', { name: /추가/i })
      
      await user.type(titleInput, '새 할일')
      await user.click(submitButton)
      
      expect(onSubmit).toHaveBeenCalledTimes(1)
      expect(onSubmit).toHaveBeenCalledWith({
        title: '새 할일',
        description: undefined,
      })
    })

    it('should call onSubmit with title and description', async () => {
      const user = userEvent.setup()
      const onSubmit = vi.fn()
      render(<TodoForm onSubmit={onSubmit} />)
      
      const titleInput = screen.getByLabelText(/제목/i)
      const descriptionTextarea = screen.getByLabelText(/설명/i)
      const submitButton = screen.getByRole('button', { name: /추가/i })
      
      await user.type(titleInput, '새 할일')
      await user.type(descriptionTextarea, '상세 설명')
      await user.click(submitButton)
      
      expect(onSubmit).toHaveBeenCalledWith({
        title: '새 할일',
        description: '상세 설명',
      })
    })

    it('should clear form after successful submission', async () => {
      const user = userEvent.setup()
      const onSubmit = vi.fn()
      render(<TodoForm onSubmit={onSubmit} />)
      
      const titleInput = screen.getByLabelText(/제목/i) as HTMLInputElement
      const descriptionTextarea = screen.getByLabelText(/설명/i) as HTMLTextAreaElement
      const submitButton = screen.getByRole('button', { name: /추가/i })
      
      await user.type(titleInput, '새 할일')
      await user.type(descriptionTextarea, '상세 설명')
      await user.click(submitButton)
      
      expect(titleInput.value).toBe('')
      expect(descriptionTextarea.value).toBe('')
    })

    it('should submit on Enter key in title input', async () => {
      const user = userEvent.setup()
      const onSubmit = vi.fn()
      render(<TodoForm onSubmit={onSubmit} />)
      
      const titleInput = screen.getByLabelText(/제목/i)
      
      await user.type(titleInput, '새 할일{Enter}')
      
      expect(onSubmit).toHaveBeenCalledTimes(1)
    })

    it('should not submit on Enter key in description textarea', async () => {
      const user = userEvent.setup()
      const onSubmit = vi.fn()
      render(<TodoForm onSubmit={onSubmit} />)
      
      const titleInput = screen.getByLabelText(/제목/i)
      const descriptionTextarea = screen.getByLabelText(/설명/i)
      
      await user.type(titleInput, '새 할일')
      await user.type(descriptionTextarea, '설명{Enter}더 많은 설명')
      
      expect(onSubmit).not.toHaveBeenCalled()
      expect((descriptionTextarea as HTMLTextAreaElement).value).toContain('\n')
    })
  })

  describe('검증 (FR-014)', () => {
    it('should not submit when title is empty', async () => {
      const user = userEvent.setup()
      const onSubmit = vi.fn()
      render(<TodoForm onSubmit={onSubmit} />)
      
      const submitButton = screen.getByRole('button', { name: /추가/i })
      
      await user.click(submitButton)
      
      expect(onSubmit).not.toHaveBeenCalled()
    })

    it('should show error message when title is empty', async () => {
      const user = userEvent.setup()
      render(<TodoForm onSubmit={vi.fn()} />)
      
      const submitButton = screen.getByRole('button', { name: /추가/i })
      
      await user.click(submitButton)
      
      expect(screen.getByText(/제목을 입력해주세요/i)).toBeInTheDocument()
    })

    it('should trim whitespace from title', async () => {
      const user = userEvent.setup()
      const onSubmit = vi.fn()
      render(<TodoForm onSubmit={onSubmit} />)
      
      const titleInput = screen.getByLabelText(/제목/i)
      const submitButton = screen.getByRole('button', { name: /추가/i })
      
      await user.type(titleInput, '  새 할일  ')
      await user.click(submitButton)
      
      expect(onSubmit).toHaveBeenCalledWith({
        title: '새 할일',
        description: undefined,
      })
    })

    it('should not submit when trimmed title is empty', async () => {
      const user = userEvent.setup()
      const onSubmit = vi.fn()
      render(<TodoForm onSubmit={onSubmit} />)
      
      const titleInput = screen.getByLabelText(/제목/i)
      const submitButton = screen.getByRole('button', { name: /추가/i })
      
      await user.type(titleInput, '   ')
      await user.click(submitButton)
      
      expect(onSubmit).not.toHaveBeenCalled()
    })

    it('should omit description if empty', async () => {
      const user = userEvent.setup()
      const onSubmit = vi.fn()
      render(<TodoForm onSubmit={onSubmit} />)
      
      const titleInput = screen.getByLabelText(/제목/i)
      const submitButton = screen.getByRole('button', { name: /추가/i })
      
      await user.type(titleInput, '새 할일')
      await user.click(submitButton)
      
      expect(onSubmit).toHaveBeenCalledWith({
        title: '새 할일',
        description: undefined,
      })
    })
  })

  describe('접근성', () => {
    it('should have proper labels for inputs', () => {
      render(<TodoForm onSubmit={vi.fn()} />)
      
      const titleInput = screen.getByLabelText(/제목/i)
      const descriptionTextarea = screen.getByLabelText(/설명/i)
      
      expect(titleInput).toBeInTheDocument()
      expect(descriptionTextarea).toBeInTheDocument()
    })

    it('should associate error message with title input', async () => {
      const user = userEvent.setup()
      render(<TodoForm onSubmit={vi.fn()} />)
      
      const submitButton = screen.getByRole('button', { name: /추가/i })
      await user.click(submitButton)
      
      const titleInput = screen.getByLabelText(/제목/i)
      const errorMessage = screen.getByText(/제목을 입력해주세요/i)
      
      expect(titleInput).toHaveAttribute('aria-invalid', 'true')
      expect(titleInput.getAttribute('aria-describedby')).toBeTruthy()
      expect(errorMessage).toHaveAttribute('id', titleInput.getAttribute('aria-describedby'))
    })

    it('should have semantic HTML', () => {
      const { container } = render(<TodoForm onSubmit={vi.fn()} />)
      
      expect(container.querySelector('form')).toBeInTheDocument()
    })
  })

  describe('스타일링 (다크모드)', () => {
    it('should apply Tailwind classes', () => {
      const { container } = render(<TodoForm onSubmit={vi.fn()} />)
      
      const form = container.querySelector('form')
      expect(form?.className).toBeTruthy()
    })
  })
})
