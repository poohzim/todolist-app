/**
 * Unit Tests for TodoFilters Component
 * Feature: 001-todo-management
 * User Story: US2 (할일 필터링)
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TodoFilters from '@/components/TodoFilters'

describe('TodoFilters', () => {
  it('should render all filter buttons', () => {
    const mockOnFilterChange = vi.fn()
    render(
      <TodoFilters currentFilter="all" onFilterChange={mockOnFilterChange} />
    )

    expect(screen.getByRole('button', { name: /전체/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /진행중/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /완료/i })).toBeInTheDocument()
  })

  it('should highlight the active filter', () => {
    const mockOnFilterChange = vi.fn()
    render(
      <TodoFilters currentFilter="active" onFilterChange={mockOnFilterChange} />
    )

    const activeButton = screen.getByRole('button', { name: /진행중/i })
    const allButton = screen.getByRole('button', { name: /전체/i })

    // Active filter should have different styling
    expect(activeButton).toHaveClass(/bg-blue/)
    expect(allButton).not.toHaveClass(/bg-blue/)
  })

  it('should call onFilterChange when a filter button is clicked', async () => {
    const user = userEvent.setup()
    const mockOnFilterChange = vi.fn()

    render(
      <TodoFilters currentFilter="all" onFilterChange={mockOnFilterChange} />
    )

    const activeButton = screen.getByRole('button', { name: /진행중/i })
    await user.click(activeButton)

    expect(mockOnFilterChange).toHaveBeenCalledWith('active')
    expect(mockOnFilterChange).toHaveBeenCalledTimes(1)
  })

  it('should not call onFilterChange when clicking the already active filter', async () => {
    const user = userEvent.setup()
    const mockOnFilterChange = vi.fn()

    render(
      <TodoFilters currentFilter="completed" onFilterChange={mockOnFilterChange} />
    )

    const completedButton = screen.getByRole('button', { name: /완료/i })
    await user.click(completedButton)

    // Should not call if already active
    expect(mockOnFilterChange).not.toHaveBeenCalled()
  })

  it('should show todo count for each filter type', () => {
    const mockOnFilterChange = vi.fn()
    const counts = {
      all: 10,
      active: 6,
      completed: 4,
    }

    render(
      <TodoFilters
        currentFilter="all"
        onFilterChange={mockOnFilterChange}
        counts={counts}
      />
    )

    expect(screen.getByText('전체')).toBeInTheDocument()
    expect(screen.getByText('10')).toBeInTheDocument()
    expect(screen.getByText('진행중')).toBeInTheDocument()
    expect(screen.getByText('6')).toBeInTheDocument()
    expect(screen.getByText('완료')).toBeInTheDocument()
    expect(screen.getByText('4')).toBeInTheDocument()
  })

  it('should be keyboard accessible', async () => {
    const user = userEvent.setup()
    const mockOnFilterChange = vi.fn()

    render(
      <TodoFilters currentFilter="all" onFilterChange={mockOnFilterChange} />
    )

    // Tab to the button
    await user.tab()
    await user.tab()

    // Press Enter
    await user.keyboard('{Enter}')

    expect(mockOnFilterChange).toHaveBeenCalledWith('active')
  })

  it('should render correctly with zero todos', () => {
    const mockOnFilterChange = vi.fn()
    const counts = {
      all: 0,
      active: 0,
      completed: 0,
    }

    render(
      <TodoFilters
        currentFilter="all"
        onFilterChange={mockOnFilterChange}
        counts={counts}
      />
    )

    expect(screen.getByText('전체')).toBeInTheDocument()
    expect(screen.getAllByText('0')).toHaveLength(3)
  })

  it('should apply responsive styles', () => {
    const mockOnFilterChange = vi.fn()
    const { container } = render(
      <TodoFilters currentFilter="all" onFilterChange={mockOnFilterChange} />
    )

    const filterContainer = container.firstChild
    expect(filterContainer).toHaveClass(/flex/)
    expect(filterContainer).toHaveClass(/gap/)
  })
})
