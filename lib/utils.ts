/**
 * Utility functions for Todo Management Application
 * Feature: 001-todo-management
 */

/**
 * Generates a unique ID for a todo item (FR-002)
 * 
 * Uses crypto.randomUUID() if available (modern browsers),
 * falls back to timestamp + random for compatibility
 * 
 * @returns Unique ID string
 * 
 * @example
 * const id = generateId()
 * // "550e8400-e29b-41d4-a716-446655440000" or "1706025600000-0.123456"
 */
export function generateId(): string {
  // Use crypto.randomUUID() if available (modern browsers)
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  
  // Fallback: timestamp + random
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`
}

/**
 * Sanitizes user input to prevent XSS attacks
 * 
 * Escapes HTML special characters and trims whitespace
 * 
 * @param input - Raw user input string
 * @returns Sanitized string safe for display
 * 
 * @example
 * sanitizeInput('<script>alert("xss")</script>')
 * // "&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;"
 */
export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
}

/**
 * Formats a Unix timestamp to a human-readable date string
 * 
 * @param timestamp - Unix timestamp in milliseconds
 * @returns Formatted date string (YYYY-MM-DD HH:mm)
 * 
 * @example
 * formatDate(1706025600000)
 * // "2026-01-23 12:00"
 */
export function formatDate(timestamp: number): string {
  const date = new Date(timestamp)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

/**
 * Sorts todos by creation time (newest first)
 * 
 * @param todos - Array of todo items
 * @returns Sorted array (immutable - does not modify original)
 * 
 * @example
 * const sorted = sortTodosByCreatedAt(todos)
 * // [newest, ..., oldest]
 */
export function sortTodosByCreatedAt<T extends { createdAt: number }>(
  todos: T[]
): T[] {
  return [...todos].sort((a, b) => b.createdAt - a.createdAt)
}
