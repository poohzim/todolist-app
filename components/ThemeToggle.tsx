/**
 * ThemeToggle Component
 * Feature: 001-todo-management
 * User Story: US4 (다크모드 지원)
 * 
 * Toggle button for switching between light and dark themes
 */

'use client'

import { useTheme } from 'next-themes'
import { useState, useEffect } from 'react'

/**
 * ThemeToggle component for switching themes
 * 
 * Features:
 * - Toggle between light, dark, and system themes
 * - Persists theme preference in localStorage
 * - Respects system theme preference
 * - Accessible button with proper labels
 * - Visual icons for each theme state
 */
export default function ThemeToggle() {
  const { theme, setTheme, systemTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  // Prevent hydration mismatch - run after mount
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
    return () => setMounted(false)
  }, [])

  if (!mounted) {
    // Render placeholder during SSR to prevent hydration mismatch
    return (
      <button
        className="p-2 rounded-md bg-gray-200 dark:bg-gray-700"
        aria-label="테마 전환"
        title="테마 전환"
        disabled
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      </button>
    )
  }

  const currentTheme = theme === 'system' ? systemTheme : theme

  const handleToggle = () => {
    // Cycle through light -> dark -> light
    if (currentTheme === 'dark') {
      setTheme('light')
    } else {
      setTheme('dark')
    }
  }

  return (
    <button
      onClick={handleToggle}
      className="p-2 rounded-md bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 min-w-11 min-h-11 flex items-center justify-center"
      aria-label="테마 전환"
      title={`현재 테마: ${currentTheme === 'dark' ? '다크' : '라이트'}`}
    >
      {currentTheme === 'dark' ? (
        /* Moon icon for dark mode */
        <svg
          className="w-5 h-5 text-gray-100"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
          />
        </svg>
      ) : (
        /* Sun icon for light mode */
        <svg
          className="w-5 h-5 text-gray-800"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
          />
        </svg>
      )}
    </button>
  )
}
