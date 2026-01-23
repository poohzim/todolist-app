/**
 * Unit tests for ErrorBanner component
 * Feature: 001-todo-management
 * TDD: Tests written first
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ErrorBanner } from '@/components/ErrorBanner'

describe('ErrorBanner', () => {
  it('should render error message', () => {
    render(<ErrorBanner message="에러 메시지" />)
    
    expect(screen.getByText('에러 메시지')).toBeInTheDocument()
  })

  it('should have alert role and aria-live', () => {
    render(<ErrorBanner message="Test message" />)
    
    const alert = screen.getByRole('alert')
    expect(alert).toBeInTheDocument()
    expect(alert).toHaveAttribute('aria-live', 'assertive')
  })

  it('should apply error type styles by default', () => {
    render(<ErrorBanner message="Error" />)
    
    const alert = screen.getByRole('alert')
    expect(alert.className).toContain('bg-red-100')
  })

  it('should apply warning type styles', () => {
    render(<ErrorBanner message="Warning" type="warning" />)
    
    const alert = screen.getByRole('alert')
    expect(alert.className).toContain('bg-yellow-100')
  })

  it('should apply info type styles', () => {
    render(<ErrorBanner message="Info" type="info" />)
    
    const alert = screen.getByRole('alert')
    expect(alert.className).toContain('bg-blue-100')
  })

  it('should not show dismiss button when onDismiss is not provided', () => {
    render(<ErrorBanner message="Message" />)
    
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('should show dismiss button when onDismiss is provided', () => {
    const onDismiss = vi.fn()
    render(<ErrorBanner message="Message" onDismiss={onDismiss} />)
    
    const dismissButton = screen.getByRole('button', { name: '알림 닫기' })
    expect(dismissButton).toBeInTheDocument()
  })

  it('should call onDismiss when dismiss button is clicked', async () => {
    const user = userEvent.setup()
    const onDismiss = vi.fn()
    
    render(<ErrorBanner message="Message" onDismiss={onDismiss} />)
    
    const dismissButton = screen.getByRole('button', { name: '알림 닫기' })
    await user.click(dismissButton)
    
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('should apply custom className', () => {
    render(<ErrorBanner message="Message" className="custom-class" />)
    
    const alert = screen.getByRole('alert')
    expect(alert.className).toContain('custom-class')
  })

  it('should display error icon for error type', () => {
    render(<ErrorBanner message="Error" type="error" />)
    
    expect(screen.getByText('❌')).toBeInTheDocument()
  })

  it('should display warning icon for warning type', () => {
    render(<ErrorBanner message="Warning" type="warning" />)
    
    expect(screen.getByText('⚠️')).toBeInTheDocument()
  })

  it('should display info icon for info type', () => {
    render(<ErrorBanner message="Info" type="info" />)
    
    expect(screen.getByText('ℹ️')).toBeInTheDocument()
  })

  it('should have aria-hidden on icon', () => {
    const { container } = render(<ErrorBanner message="Message" />)
    
    const icon = container.querySelector('[aria-hidden="true"]')
    expect(icon).toBeInTheDocument()
  })
})
