/**
 * Input validation functions
 * Feature: 001-todo-management
 */

import { VALIDATION, ERROR_MESSAGES } from './constants'
import type { CreateTodoInput, ValidationResult } from './types'

/**
 * Validates todo creation input
 * 
 * Checks:
 * - Title is not empty (after trim)
 * - Title length ≤ 200 characters
 * - Description length ≤ 1000 characters (if provided)
 * 
 * @param input - Todo creation input data
 * @returns Validation result with errors if any
 * 
 * @example
 * const result = validateCreateTodo({ title: '' })
 * // { isValid: false, errors: ['제목은 필수입니다'] }
 */
export function validateCreateTodo(input: CreateTodoInput): ValidationResult {
  const errors: string[] = []
  
  // Validate title
  const trimmedTitle = input.title.trim()
  
  if (trimmedTitle.length < VALIDATION.TITLE_MIN_LENGTH) {
    errors.push(ERROR_MESSAGES.TITLE_REQUIRED)
  }
  
  if (trimmedTitle.length > VALIDATION.TITLE_MAX_LENGTH) {
    errors.push(ERROR_MESSAGES.TITLE_TOO_LONG)
  }
  
  // Validate description (optional)
  if (input.description && input.description.length > VALIDATION.DESCRIPTION_MAX_LENGTH) {
    errors.push(ERROR_MESSAGES.DESCRIPTION_TOO_LONG)
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  }
}

/**
 * Validates todo title input (quick validation for forms)
 * 
 * @param title - Title string to validate
 * @returns Error message if invalid, empty string if valid
 * 
 * @example
 * const error = validateTitle('')
 * // "제목은 필수입니다"
 */
export function validateTitle(title: string): string {
  const trimmed = title.trim()
  
  if (trimmed.length < VALIDATION.TITLE_MIN_LENGTH) {
    return ERROR_MESSAGES.TITLE_REQUIRED
  }
  
  if (trimmed.length > VALIDATION.TITLE_MAX_LENGTH) {
    return ERROR_MESSAGES.TITLE_TOO_LONG
  }
  
  return ''
}

/**
 * Validates todo description input
 * 
 * @param description - Description string to validate
 * @returns Error message if invalid, empty string if valid
 * 
 * @example
 * const error = validateDescription('a'.repeat(1001))
 * // "설명은 최대 1000자까지 입력 가능합니다"
 */
export function validateDescription(description: string): string {
  if (description.length > VALIDATION.DESCRIPTION_MAX_LENGTH) {
    return ERROR_MESSAGES.DESCRIPTION_TOO_LONG
  }
  
  return ''
}
