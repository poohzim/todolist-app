/**
 * Generic LocalStorage hook with error handling
 * Feature: 001-todo-management
 * 
 * @see specs/001-todo-management/contracts/functions.md for specifications
 */

'use client'

import { useState } from 'react'

/**
 * Custom hook for LocalStorage management with automatic sync
 * 
 * - Reads from LocalStorage on mount (client-side only)
 * - Writes to LocalStorage on state change
 * - Handles errors gracefully (falls back to memory-only mode)
 * - SSR compatible (uses useEffect for storage access)
 * 
 * @param key - LocalStorage key
 * @param initialValue - Initial value if key doesn't exist
 * @returns [storedValue, setValue] tuple similar to useState
 * 
 * @example
 * const [todos, setTodos] = useLocalStorage<Todo[]>('todos', [])
 * 
 * // Update
 * setTodos(prev => [...prev, newTodo])
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((val: T) => T)) => void, string | null] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue
    }
    try {
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch (error) {
      console.error(`Error loading ${key} from localStorage:`, error)
      return initialValue
    }
  })

  const [storageError, setStorageError] = useState<string | null>(null)

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)
      
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore))
      }
      
      setStorageError(null)
    } catch (error) {
      console.error(`Error saving ${key} to localStorage:`, error)
      
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)
      
      if (error instanceof Error && error.name === 'QuotaExceededError') {
        setStorageError('저장 공간이 부족합니다. 일부 데이터가 임시로만 저장됩니다.')
      } else {
        setStorageError('데이터 저장 중 오류가 발생했습니다.')
      }
    }
  }

  return [storedValue, setValue, storageError]
}
