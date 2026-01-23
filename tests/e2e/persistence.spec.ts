/**
 * E2E Tests for LocalStorage Persistence
 * Feature: 001-todo-management
 * User Story: US3 (로컬 저장)
 * 
 * Tests:
 * - Data persists after page reload
 * - Data persists after browser tab close/reopen
 * - Multiple todos persist correctly
 * - Completed state persists
 * - Deleted todos don't reappear
 */

import { test, expect } from '@playwright/test'

test.describe('LocalStorage Persistence', () => {
  test.beforeEach(async ({ page }) => {
    // Start with a clean state
    await page.goto('http://localhost:3000')
    await page.evaluate(() => localStorage.clear())
    await page.reload()
  })

  test('should persist todos after page reload', async ({ page }) => {
    // Add two todos
    await page.getByLabel(/제목/i).fill('영속성 테스트 1')
    await page.getByLabel(/설명/i).fill('이 할일은 새로고침 후에도 남아있어야 합니다')
    await page.getByRole('button', { name: /추가/i }).click()
    
    await page.getByLabel(/제목/i).fill('영속성 테스트 2')
    await page.getByRole('button', { name: /추가/i }).click()
    
    // Verify todos are visible
    await expect(page.getByText('영속성 테스트 1')).toBeVisible()
    await expect(page.getByText('영속성 테스트 2')).toBeVisible()
    
    // Reload the page
    await page.reload()
    
    // Verify todos are still visible after reload
    await expect(page.getByText('영속성 테스트 1')).toBeVisible()
    await expect(page.getByText('이 할일은 새로고침 후에도 남아있어야 합니다')).toBeVisible()
    await expect(page.getByText('영속성 테스트 2')).toBeVisible()
    
    // Verify stats are correct
    await expect(page.locator('.bg-white.dark\\:bg-gray-800.rounded-lg.shadow').filter({ hasText: '전체' })).toContainText('2')
  })

  test('should persist completed state after page reload', async ({ page }) => {
    // Add a todo
    await page.getByLabel(/제목/i).fill('완료 상태 영속성 테스트')
    await page.getByRole('button', { name: /추가/i }).click()
    
    // Mark as completed
    await page.getByRole('checkbox', { name: /완료 상태 영속성 테스트/i }).check()
    
    // Verify it's completed
    const todoTitle = page.getByText('완료 상태 영속성 테스트').first()
    await expect(todoTitle).toHaveClass(/line-through/)
    await expect(page.locator('.bg-white.dark\\:bg-gray-800.rounded-lg.shadow').filter({ hasText: '완료' }).first()).toContainText('1')
    
    // Reload the page
    await page.reload()
    
    // Verify completed state persists
    await expect(todoTitle).toHaveClass(/line-through/)
    await expect(page.getByRole('checkbox', { name: /완료 상태 영속성 테스트/i })).toBeChecked()
    await expect(page.locator('.bg-white.dark\\:bg-gray-800.rounded-lg.shadow').filter({ hasText: '완료' }).first()).toContainText('1')
  })

  test('should persist multiple todos with mixed states', async ({ page }) => {
    // Add 4 todos
    const todos = [
      { title: '할일 A', completed: false },
      { title: '할일 B', completed: true },
      { title: '할일 C', completed: false },
      { title: '할일 D', completed: true },
    ]
    
    for (const todo of todos) {
      await page.getByLabel(/제목/i).fill(todo.title)
      await page.getByRole('button', { name: /추가/i }).click()
      
      if (todo.completed) {
        await page.getByRole('checkbox', { name: new RegExp(todo.title, 'i') }).check()
      }
    }
    
    // Verify initial state
    await expect(page.getByTestId('stats-total')).toContainText('4')
    await expect(page.getByTestId('stats-active')).toContainText('2')
    await expect(page.getByTestId('stats-completed')).toContainText('2')
    
    // Reload the page
    await page.reload()
    
    // Verify all todos and their states persist
    for (const todo of todos) {
      await expect(page.getByText(todo.title)).toBeVisible()
      
      const checkbox = page.getByRole('checkbox', { name: new RegExp(todo.title, 'i') })
      if (todo.completed) {
        await expect(checkbox).toBeChecked()
      } else {
        await expect(checkbox).not.toBeChecked()
      }
    }
    
    // Verify stats are correct
    await expect(page.getByTestId('stats-total')).toContainText('4')
    await expect(page.getByTestId('stats-active')).toContainText('2')
    await expect(page.getByTestId('stats-completed')).toContainText('2')
  })

  test('should not show deleted todos after reload', async ({ page }) => {
    // Add 3 todos
    await page.getByLabel(/제목/i).fill('할일 1')
    await page.getByRole('button', { name: /추가/i }).click()
    
    await page.getByLabel(/제목/i).fill('할일 2')
    await page.getByRole('button', { name: /추가/i }).click()
    
    await page.getByLabel(/제목/i).fill('할일 3')
    await page.getByRole('button', { name: /추가/i }).click()
    
    // Delete the second todo
    await page.getByRole('button', { name: /할일 2 삭제/i }).click()
    
    // Verify only 2 todos remain
    await expect(page.getByText('할일 1')).toBeVisible()
    await expect(page.getByText('할일 2')).not.toBeVisible()
    await expect(page.getByText('할일 3')).toBeVisible()
    
    // Reload the page
    await page.reload()
    
    // Verify deleted todo doesn't reappear
    await expect(page.getByText('할일 1')).toBeVisible()
    await expect(page.getByText('할일 2')).not.toBeVisible()
    await expect(page.getByText('할일 3')).toBeVisible()
    await expect(page.getByTestId('stats-total')).toContainText('2')
  })

  test('should persist empty state after deleting all todos', async ({ page }) => {
    // Add a todo
    await page.getByLabel(/제목/i).fill('마지막 할일')
    await page.getByRole('button', { name: /추가/i }).click()
    
    // Delete it
    await page.getByRole('button', { name: /마지막 할일 삭제/i }).click()
    
    // Verify empty state
    await expect(page.getByText(/할일이 없습니다/i)).toBeVisible()
    
    // Reload the page
    await page.reload()
    
    // Verify empty state persists
    await expect(page.getByText(/할일이 없습니다/i)).toBeVisible()
    await expect(page.getByTestId('stats-total')).toContainText('0')
  })

  test('should persist todo with description', async ({ page }) => {
    // Add todo with description
    await page.getByLabel(/제목/i).fill('상세 설명이 있는 할일')
    await page.getByLabel(/설명/i).fill('이것은 매우 긴 설명입니다. LocalStorage에 저장되고 페이지 새로고침 후에도 그대로 표시되어야 합니다.')
    await page.getByRole('button', { name: /추가/i }).click()
    
    // Verify description is visible
    await expect(page.getByText('이것은 매우 긴 설명입니다. LocalStorage에 저장되고 페이지 새로고침 후에도 그대로 표시되어야 합니다.')).toBeVisible()
    
    // Reload the page
    await page.reload()
    
    // Verify description persists
    await expect(page.getByText('상세 설명이 있는 할일')).toBeVisible()
    await expect(page.getByText('이것은 매우 긴 설명입니다. LocalStorage에 저장되고 페이지 새로고침 후에도 그대로 표시되어야 합니다.')).toBeVisible()
  })

  test('should verify localStorage key and data structure', async ({ page }) => {
    // Add a todo
    await page.getByLabel(/제목/i).fill('구조 검증 테스트')
    await page.getByRole('button', { name: /추가/i }).click()
    
    // Get localStorage data
    const localStorageData = await page.evaluate(() => {
      const data = localStorage.getItem('todos')
      return data ? JSON.parse(data) : null
    })
    
    // Verify data structure
    expect(localStorageData).toBeTruthy()
    expect(Array.isArray(localStorageData)).toBe(true)
    expect(localStorageData.length).toBe(1)
    
    const todo = localStorageData[0]
    expect(todo).toHaveProperty('id')
    expect(todo).toHaveProperty('title', '구조 검증 테스트')
    expect(todo).toHaveProperty('completed', false)
    expect(todo).toHaveProperty('createdAt')
    expect(typeof todo.id).toBe('string')
    expect(typeof todo.createdAt).toBe('number')
  })

  test('should handle localStorage quota exceeded gracefully', async ({ page }) => {
    // This test verifies error handling when localStorage is full
    // We'll mock a localStorage quota error
    await page.evaluate(() => {
      const originalSetItem = localStorage.setItem
      localStorage.setItem = function() {
        throw new Error('QuotaExceededError')
      }
    })
    
    // Try to add a todo
    await page.getByLabel(/제목/i).fill('할당량 초과 테스트')
    await page.getByRole('button', { name: /추가/i }).click()
    
    // The app should still function (todo added to memory)
    // But might show an error banner
    // Note: Actual implementation depends on error handling strategy
    await expect(page.getByText('할당량 초과 테스트')).toBeVisible()
  })

  test('should preserve todo order after reload', async ({ page }) => {
    // Add todos in specific order
    const todos = ['첫 번째', '두 번째', '세 번째', '네 번째']
    
    for (const title of todos) {
      await page.getByLabel(/제목/i).fill(title)
      await page.getByRole('button', { name: /추가/i }).click()
      // Ensure todo is added before continuing
      await page.getByText(title).waitFor({ state: 'visible' })
      // Small delay to ensure distinct timestamps
      await page.waitForTimeout(100)
    }
    
    // Get initial order (newest first, so reversed)
    const initialOrder = await page.locator('li h3').allTextContents()
    const expectedOrder = [...todos].reverse() // Newest first
    expect(initialOrder).toEqual(expectedOrder)
    
    // Reload the page and wait for content
    await page.reload()
    await page.waitForLoadState('networkidle')
    
    // Wait for todos to be loaded from localStorage
    await page.waitForSelector('li h3', { timeout: 5000 })
    
    // Verify order is preserved
    const reloadedOrder = await page.locator('li h3').allTextContents()
    expect(reloadedOrder).toEqual(expectedOrder)
  })

  test('should handle page navigation and return', async ({ page, context }) => {
    // Add a todo
    await page.getByLabel(/제목/i).fill('네비게이션 테스트')
    await page.getByRole('button', { name: /추가/i }).click()
    
    // Navigate away (to about:blank)
    await page.goto('about:blank')
    
    // Navigate back
    await page.goto('http://localhost:3000')
    
    // Verify todo persists
    await expect(page.getByText('네비게이션 테스트')).toBeVisible()
  })

  test('should persist across multiple sessions', async ({ page, context }) => {
    // Add todos in first session
    await page.getByLabel(/제목/i).fill('세션 1의 할일')
    await page.getByRole('button', { name: /추가/i }).click()
    
    // Close and create new page (simulates closing and reopening tab)
    await page.close()
    
    const newPage = await context.newPage()
    await newPage.goto('http://localhost:3000')
    
    // Verify data from previous session
    await expect(newPage.getByText('세션 1의 할일')).toBeVisible()
    
    // Add more todos in new session
    await newPage.getByLabel(/제목/i).fill('세션 2의 할일')
    await newPage.getByRole('button', { name: /추가/i }).click()
    
    // Verify both todos exist
    await expect(newPage.getByText('세션 1의 할일')).toBeVisible()
    await expect(newPage.getByText('세션 2의 할일')).toBeVisible()
    await expect(newPage.getByTestId('stats-total')).toContainText('2')
  })
})
