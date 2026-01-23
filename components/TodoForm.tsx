/**
 * TodoForm Component
 * Feature: 001-todo-management
 * User Story: US1 (기본 할일 관리)
 * 
 * Form for creating new todos with title and optional description
 */

'use client'

import { useState, FormEvent } from 'react'
import { VALIDATION } from '@/lib/constants'
import type { CreateTodoInput } from '@/lib/types'

export interface TodoFormProps {
  /** Callback fired when form is submitted with valid data */
  onSubmit: (input: CreateTodoInput) => void
  /** Optional CSS class name */
  className?: string
}

/**
 * TodoForm component for creating new todos
 * 
 * Features:
 * - Title input (required, 1-100 chars)
 * - Description textarea (optional, max 500 chars)
 * - Client-side validation with error messages
 * - Auto-clear after successful submission
 * - Accessible form controls with proper labels
 * 
 * @param props - Component props
 * @returns Form element
 */
export function TodoForm({ onSubmit, className = '' }: TodoFormProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    
    // Validate title
    const trimmedTitle = title.trim()
    if (trimmedTitle.length === 0) {
      setError('제목을 입력해주세요')
      return
    }
    
    if (trimmedTitle.length > VALIDATION.TITLE_MAX_LENGTH) {
      setError(`제목은 최대 ${VALIDATION.TITLE_MAX_LENGTH}자까지 입력 가능합니다`)
      return
    }
    
    // Validate description (optional)
    if (description.length > VALIDATION.DESCRIPTION_MAX_LENGTH) {
      setError(`설명은 최대 ${VALIDATION.DESCRIPTION_MAX_LENGTH}자까지 입력 가능합니다`)
      return
    }
    
    // Clear error
    setError('')
    
    // Submit with trimmed values
    const input: CreateTodoInput = {
      title: trimmedTitle,
      description: description.trim() || undefined,
    }
    
    onSubmit(input)
    
    // Clear form
    setTitle('')
    setDescription('')
  }

  return (
    <form onSubmit={handleSubmit} className={`space-y-4 ${className}`}>
      {/* Title and Description Row (responsive) */}
      <div className="flex flex-col md:flex-row md:gap-4">
        {/* Title Input */}
        <div className="flex-1">
          <label
            htmlFor="todo-title"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            제목 <span className="text-red-500">*</span>
          </label>
          <input
            id="todo-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={VALIDATION.TITLE_MAX_LENGTH}
            aria-required="true"
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? 'todo-title-error' : undefined}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 min-h-[44px] text-base"
            placeholder="할일을 입력하세요"
          />
          {error && (
            <p
              id="todo-title-error"
              className="mt-1 text-sm text-red-600 dark:text-red-400"
              role="alert"
            >
              {error}
            </p>
          )}
        </div>

        {/* Description Textarea */}
        <div className="flex-1 mt-4 md:mt-0">
          <label
            htmlFor="todo-description"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            설명 (선택)
          </label>
          <textarea
            id="todo-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={VALIDATION.DESCRIPTION_MAX_LENGTH}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 resize-none min-h-[88px] text-base"
            placeholder="상세 설명을 입력하세요 (선택사항)"
          />
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        className="w-full md:w-auto md:px-8 px-4 py-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900 transition-colors min-h-[44px] text-base"
      >
        할일 추가
      </button>
    </form>
  )
}
