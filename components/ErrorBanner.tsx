/**
 * ErrorBanner component for displaying error messages
 * Feature: 001-todo-management
 * 
 * @see specs/001-todo-management/contracts/components.md for specifications
 */

'use client'

import { memo } from 'react'

interface ErrorBannerProps {
  message: string
  onDismiss?: () => void
  type?: 'error' | 'warning' | 'info'
  className?: string
}

/**
 * Displays error/warning/info messages to users
 * 
 * Used for LocalStorage failures, validation errors, etc.
 * 
 * @param message - Error message to display
 * @param onDismiss - Optional dismiss handler
 * @param type - Banner type (error/warning/info)
 * @param className - Additional CSS classes
 * 
 * @example
 * <ErrorBanner 
 *   message="저장 기능을 사용할 수 없습니다" 
 *   type="warning" 
 *   onDismiss={() => setError(null)}
 * />
 */
const ErrorBannerComponent = ({
  message,
  onDismiss,
  type = 'error',
  className = '',
}: ErrorBannerProps) => {
  const typeStyles = {
    error: 'bg-red-100 dark:bg-red-900/20 border-red-400 dark:border-red-800 text-red-800 dark:text-red-200',
    warning: 'bg-yellow-100 dark:bg-yellow-900/20 border-yellow-400 dark:border-yellow-800 text-yellow-800 dark:text-yellow-200',
    info: 'bg-blue-100 dark:bg-blue-900/20 border-blue-400 dark:border-blue-800 text-blue-800 dark:text-blue-200',
  }

  const iconMap = {
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️',
  }

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={`border-l-4 p-4 ${typeStyles[type]} ${className}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span aria-hidden="true">{iconMap[type]}</span>
          <span>{message}</span>
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            aria-label="알림 닫기"
            className="ml-4 text-xl leading-none hover:opacity-70 transition-opacity"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  )
}

export const ErrorBanner = memo(ErrorBannerComponent)
