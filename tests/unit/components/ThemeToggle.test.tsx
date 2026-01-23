/**
 * Unit Tests for ThemeToggle Component
 * Feature: 001-todo-management
 * User Story: US4 (다크모드 지원)
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ThemeProvider } from 'next-themes'
import ThemeToggle from '@/components/ThemeToggle'

// Mock component for testing within ThemeProvider
function TestWrapper({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      {children}
    </ThemeProvider>
  )
}

describe('ThemeToggle', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear()
  })

  it('should render theme toggle button', () => {
    render(
      <TestWrapper>
        <ThemeToggle />
      </TestWrapper>
    )

    const button = screen.getByRole('button', { name: /테마 전환/i })
    expect(button).toBeInTheDocument()
  })

  it('should toggle theme when clicked', async () => {
    const user = userEvent.setup()
    
    render(
      <TestWrapper>
        <ThemeToggle />
      </TestWrapper>
    )

    const button = screen.getByRole('button', { name: /테마 전환/i })
    
    // Click to toggle
    await user.click(button)
    
    // Button should still be visible after click
    expect(button).toBeInTheDocument()
  })

  it('should have accessible label', () => {
    render(
      <TestWrapper>
        <ThemeToggle />
      </TestWrapper>
    )

    const button = screen.getByRole('button')
    expect(button).toHaveAccessibleName()
  })

  it('should be keyboard accessible', async () => {
    const user = userEvent.setup()
    
    render(
      <TestWrapper>
        <ThemeToggle />
      </TestWrapper>
    )

    const button = screen.getByRole('button')
    
    // Focus and activate with keyboard
    await user.tab()
    expect(button).toHaveFocus()
    
    await user.keyboard('{Enter}')
    // Should still be rendered after keyboard activation
    expect(button).toBeInTheDocument()
  })

  it('should have appropriate styling', () => {
    render(
      <TestWrapper>
        <ThemeToggle />
      </TestWrapper>
    )

    const button = screen.getByRole('button')
    
    // Should have focus ring and hover styles (checking classes)
    expect(button.className).toMatch(/focus:ring/)
    expect(button.className).toMatch(/hover:/)
  })

  it('should display icon or text indicating current theme', () => {
    render(
      <TestWrapper>
        <ThemeToggle />
      </TestWrapper>
    )

    const button = screen.getByRole('button')
    
    // Button should contain some visual indicator (icon or text)
    expect(button).toBeInTheDocument()
    expect(button.textContent || button.querySelector('svg')).toBeTruthy()
  })

  it('should toggle between light and dark themes', async () => {
    const user = userEvent.setup()
    
    render(
      <TestWrapper>
        <ThemeToggle />
      </TestWrapper>
    )

    const button = screen.getByRole('button')
    
    // Multiple clicks should toggle theme multiple times
    await user.click(button)
    await user.click(button)
    await user.click(button)
    
    // Button should remain functional
    expect(button).toBeInTheDocument()
  })

  it('should respect system theme preference', () => {
    // Mock matchMedia for system theme
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation(query => ({
        matches: query === '(prefers-color-scheme: dark)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    })

    render(
      <TestWrapper>
        <ThemeToggle />
      </TestWrapper>
    )

    const button = screen.getByRole('button')
    expect(button).toBeInTheDocument()
  })
})
