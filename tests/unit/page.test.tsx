/**
 * Unit tests for Home Page (TodoList App)
 * Feature: 001-todo-management
 * User Story: US1 (기본 할일 관리) + US3 (로컬 저장)
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import Home from '@/app/page'

// Mock the hooks and components
vi.mock('@/hooks/useTodos', () => ({
  useTodos: () => ({
    filteredTodos: [],
    stats: { total: 0, active: 0, completed: 0 },
    error: null,
    addTodo: vi.fn(),
    toggleTodo: vi.fn(),
    deleteTodo: vi.fn(),
  }),
}))

vi.mock('@/components/TodoForm', () => ({
  TodoForm: () => <div data-testid="todo-form">TodoForm Component</div>,
}))

vi.mock('@/components/TodoList', () => ({
  TodoList: () => <div data-testid="todo-list">TodoList Component</div>,
}))

vi.mock('@/components/ErrorBanner', () => ({
  ErrorBanner: () => <div data-testid="error-banner">ErrorBanner Component</div>,
}))

describe('Home Page', () => {
  it('renders the main heading', () => {
    render(<Home />)
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toBeInTheDocument()
    expect(heading).toHaveTextContent(/TodoList App/i)
  })

  it('renders the TodoForm component', () => {
    render(<Home />)
    expect(screen.getByTestId('todo-form')).toBeInTheDocument()
  })

  it('renders the TodoList component', () => {
    render(<Home />)
    expect(screen.getByTestId('todo-list')).toBeInTheDocument()
  })

  it('renders stats cards', () => {
    render(<Home />)
    expect(screen.getByTestId('stats-total')).toBeInTheDocument()
    expect(screen.getByTestId('stats-active')).toBeInTheDocument()
    expect(screen.getByTestId('stats-completed')).toBeInTheDocument()
  })
})