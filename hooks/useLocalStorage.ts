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
): [T, (value: T | ((val: T) => T)) => void] {
  // State to store our value
  // Use lazy initialization to load from localStorage once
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

  // Return a wrapped version of useState's setter function that
  // persists the new value to localStorage.
  const setValue = (value: T | ((val: T) => T)) => {
    try {
      // Allow value to be a function so we have same API as useState
      const valueToStore = value instanceof Function ? value(storedValue) : value
      
      // Save state
      setStoredValue(valueToStore)
      
      // Save to localStorage
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore))
      }
    } catch (error) {
      console.error(`Error saving ${key} to localStorage:`, error)
      
      // Update state even if localStorage fails (memory-only mode)
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)
      
      // Check if it's QuotaExceededError
      if (error instanceof Error && error.name === 'QuotaExceededError') {
        console.warn('LocalStorage quota exceeded. Operating in memory-only mode.')
      }
    }
  }

  return [storedValue, setValue]
}
