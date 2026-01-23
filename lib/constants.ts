/**
 * Application constants
 * Feature: 001-todo-management
 */

/**
 * LocalStorage keys
 */
export const STORAGE_KEYS = {
  TODOS: 'todos',
  THEME: 'theme', // next-themes uses 'theme' by default
} as const

/**
 * Filter constants
 */
export const FILTERS = {
  ALL: 'all',
  ACTIVE: 'active',
  COMPLETED: 'completed',
} as const

/**
 * Validation constraints
 */
export const VALIDATION = {
  TITLE_MIN_LENGTH: 1,
  TITLE_MAX_LENGTH: 200,
  DESCRIPTION_MAX_LENGTH: 1000,
} as const

/**
 * Theme constants
 */
export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system',
} as const

/**
 * Error messages (Korean)
 */
export const ERROR_MESSAGES = {
  TITLE_REQUIRED: '제목은 필수입니다',
  TITLE_TOO_LONG: '제목은 최대 200자까지 입력 가능합니다',
  DESCRIPTION_TOO_LONG: '설명은 최대 1000자까지 입력 가능합니다',
  STORAGE_UNAVAILABLE: '저장 기능을 사용할 수 없습니다. 데이터는 현재 세션에만 유지됩니다.',
  STORAGE_QUOTA_EXCEEDED: '저장 공간이 부족합니다. 일부 할일을 삭제해주세요.',
} as const
