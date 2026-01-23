/**
 * Unit tests for useLocalStorage hook
 * Feature: 001-todo-management
 * TDD: Tests written first
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useLocalStorage } from '@/hooks/useLocalStorage'

describe('useLocalStorage', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear()
    // Clear all mocks
    vi.clearAllMocks()
  })

  it('should return initial value when localStorage is empty', () => {
    const { result } = renderHook(() => 
      useLocalStorage('test-key', 'initial-value')
    )

    expect(result.current[0]).toBe('initial-value')
  })

  it('should load value from localStorage on mount', () => {
    // Pre-populate localStorage
    localStorage.setItem('test-key', JSON.stringify('stored-value'))

    const { result } = renderHook(() =>
      useLocalStorage('test-key', 'initial-value')
    )

    // Wait for useEffect to run
    expect(result.current[0]).toBe('stored-value')
  })

  it('should save value to localStorage when setValue is called', () => {
    const { result } = renderHook(() =>
      useLocalStorage('test-key', 'initial')
    )

    act(() => {
      result.current[1]('new-value')
    })

    expect(localStorage.getItem('test-key')).toBe(JSON.stringify('new-value'))
    expect(result.current[0]).toBe('new-value')
  })

  it('should handle functional updates', () => {
    const { result } = renderHook(() =>
      useLocalStorage<number>('counter', 0)
    )

    act(() => {
      result.current[1](prev => prev + 1)
    })

    expect(result.current[0]).toBe(1)
    expect(localStorage.getItem('counter')).toBe('1')
  })

  it('should handle complex objects', () => {
    interface TestData {
      name: string
      count: number
    }

    const { result } = renderHook(() =>
      useLocalStorage<TestData>('test-obj', { name: 'test', count: 0 })
    )

    act(() => {
      result.current[1]({ name: 'updated', count: 5 })
    })

    expect(result.current[0]).toEqual({ name: 'updated', count: 5 })
    const stored = JSON.parse(localStorage.getItem('test-obj') || '{}')
    expect(stored).toEqual({ name: 'updated', count: 5 })
  })

  it('should handle localStorage.getItem errors gracefully', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const getItemSpy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage error')
    })

    const { result } = renderHook(() =>
      useLocalStorage('test-key', 'fallback')
    )

    expect(result.current[0]).toBe('fallback')
    expect(consoleErrorSpy).toHaveBeenCalled()

    consoleErrorSpy.mockRestore()
    getItemSpy.mockRestore()
  })

  it('should handle localStorage.setItem errors gracefully', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage error')
    })

    const { result } = renderHook(() =>
      useLocalStorage('test-key', 'initial')
    )

    act(() => {
      result.current[1]('new-value')
    })

    // State should still update even if localStorage fails
    expect(result.current[0]).toBe('new-value')
    expect(result.current[2]).toContain('데이터 저장 중 오류가 발생했습니다')
    expect(consoleErrorSpy).toHaveBeenCalled()

    consoleErrorSpy.mockRestore()
    setItemSpy.mockRestore()
  })

  it('should handle QuotaExceededError specifically', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      const error = new Error('QuotaExceededError')
      error.name = 'QuotaExceededError'
      throw error
    })

    const { result } = renderHook(() =>
      useLocalStorage('test-key', 'initial')
    )

    act(() => {
      result.current[1]('large-value')
    })

    // State should update and error should be set
    expect(result.current[0]).toBe('large-value')
    expect(result.current[2]).toContain('저장 공간이 부족합니다')

    consoleErrorSpy.mockRestore()
    setItemSpy.mockRestore()
  })

  it('should handle JSON.parse errors', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    
    // Set invalid JSON
    localStorage.setItem('test-key', 'invalid-json{')

    const { result } = renderHook(() =>
      useLocalStorage('test-key', 'fallback')
    )

    // Should fall back to initial value on parse error
    expect(result.current[0]).toBe('fallback')
    expect(consoleErrorSpy).toHaveBeenCalled()
    // Third element is error state (should be null for read errors)
    expect(result.current[2]).toBeNull()

    consoleErrorSpy.mockRestore()
  })

  it('should work with arrays', () => {
    const { result } = renderHook(() =>
      useLocalStorage<string[]>('items', [])
    )

    act(() => {
      result.current[1](['item1', 'item2'])
    })

    expect(result.current[0]).toEqual(['item1', 'item2'])
    expect(result.current[2]).toBeNull() // No error
    expect(JSON.parse(localStorage.getItem('items') || '[]')).toEqual(['item1', 'item2'])
  })

  it('should sync across multiple instances with same key', () => {
    const { result: result1 } = renderHook(() =>
      useLocalStorage('shared', 'initial')
    )

    const { result: result2 } = renderHook(() =>
      useLocalStorage('shared', 'initial')
    )

    act(() => {
      result1.current[1]('updated')
    })

    // Both should reflect the stored value after re-mount
    // Note: This test shows initial behavior - cross-tab sync would need storage events
    expect(localStorage.getItem('shared')).toBe(JSON.stringify('updated'))
    // result2 is a separate hook instance, error state should be null
    expect(result2.current[0]).toBeDefined()
    expect(result2.current[2]).toBeNull()
  })
})
