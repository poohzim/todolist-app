/**
 * Home Page - Todo Management Application
 * Feature: 001-todo-management
 * User Story: US1 (기본 할일 관리) + US2 (필터링) + US3 (로컬 저장) + US4 (다크모드)
 */

'use client'

import { useTodos } from '@/hooks/useTodos'
import { TodoForm } from '@/components/TodoForm'
import { TodoList } from '@/components/TodoList'
import { ErrorBanner } from '@/components/ErrorBanner'
import TodoFilters from '@/components/TodoFilters'
import ThemeToggle from '@/components/ThemeToggle'

export default function Home() {
  const {
    filteredTodos,
    currentFilter,
    stats,
    error,
    addTodo,
    toggleTodo,
    deleteTodo,
    setFilter,
  } = useTodos()

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Header with Theme Toggle */}
        <header className="mb-8 relative">
          <div className="absolute right-0 top-0">
            <ThemeToggle />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 text-center">
            TodoList App
          </h1>
          <p className="mt-2 text-center text-gray-600 dark:text-gray-400">
            할일 관리 애플리케이션
          </p>
        </header>

        {/* Error Banner */}
        {error && (
          <div className="mb-6">
            <ErrorBanner
              message={error}
              type="error"
            />
          </div>
        )}

        {/* Add Todo Form */}
        <div className="mb-8 bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
            새 할일 추가
          </h2>
          <TodoForm onSubmit={addTodo} />
        </div>

        {/* Stats */}
        <div className="mb-6 grid grid-cols-3 gap-2 sm:gap-4">
          <div data-testid="stats-total" className="bg-white dark:bg-gray-800 rounded-lg shadow p-3 sm:p-4 text-center">
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">전체</p>
            <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100">
              {stats.total}
            </p>
          </div>
          <div data-testid="stats-active" className="bg-white dark:bg-gray-800 rounded-lg shadow p-3 sm:p-4 text-center">
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">진행중</p>
            <p className="text-xl sm:text-2xl font-bold text-blue-600 dark:text-blue-400">
              {stats.active}
            </p>
          </div>
          <div data-testid="stats-completed" className="bg-white dark:bg-gray-800 rounded-lg shadow p-3 sm:p-4 text-center">
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">완료</p>
            <p className="text-xl sm:text-2xl font-bold text-green-600 dark:text-green-400">
              {stats.completed}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6">
          <TodoFilters
            currentFilter={currentFilter}
            onFilterChange={setFilter}
            counts={{
              all: stats.total,
              active: stats.active,
              completed: stats.completed,
            }}
          />
        </div>

        {/* Todo List */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
            할일 목록
          </h2>
          <TodoList
            todos={filteredTodos}
            onToggle={toggleTodo}
            onDelete={deleteTodo}
          />
        </div>
      </div>
    </div>
  )
}
