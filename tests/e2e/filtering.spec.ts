/**
 * E2E Tests for Todo Filtering
 * Feature: 001-todo-management
 * User Story: US2 (할일 필터링)
 * 
 * Tests:
 * - Filter by "all", "active", "completed"
 * - Filter interaction with todo actions
 * - Filter state persistence
 */

import { test, expect } from '@playwright/test'

test.describe('Todo Filtering', () => {
  test.beforeEach(async ({ page }) => {
    // Start with a clean state
    await page.goto('http://localhost:3000')
    await page.evaluate(() => localStorage.clear())
    await page.reload()
    await page.waitForLoadState('networkidle')
  })

  test('should display all three filter buttons', async ({ page }) => {
    await expect(page.getByRole('button', { name: /전체/ })).toBeVisible()
    await expect(page.getByRole('button', { name: /진행중/ })).toBeVisible()
    await expect(page.getByRole('button', { name: /완료/ })).toBeVisible()
  })

  test('should have "all" filter active by default', async ({ page }) => {
    const allButton = page.getByRole('button', { name: /전체/ })
    await expect(allButton).toHaveAttribute('aria-pressed', 'true')
  })

  test('should show all todos when "all" filter is active', async ({ page }) => {
    // Add mixed todos
    const todos = ['할일 1', '할일 2', '할일 3']
    for (const title of todos) {
      await page.getByLabel(/제목/i).click()
      await page.getByLabel(/제목/i).fill(title)
      await page.getByRole('button', { name: /추가/i }).click()
      await page.waitForSelector(`text=${title}`, { timeout: 5000 })
    }

    // Toggle one to completed
    await page.getByRole('checkbox', { name: /할일 2/i }).check({ timeout: 10000 })

    // All filter should show all 3
    await page.getByRole('button', { name: /전체/ }).click()
    await expect(page.getByText('할일 1')).toBeVisible()
    await expect(page.getByText('할일 2')).toBeVisible()
    await expect(page.getByText('할일 3')).toBeVisible()
  })

  test('should filter to show only active todos', async ({ page }) => {
    // Add mixed todos
    await page.getByLabel(/제목/i).click()
    await page.getByLabel(/제목/i).fill('진행중 할일')
    await page.getByRole('button', { name: /추가/i }).click()
    await page.waitForSelector('text=진행중 할일', { timeout: 5000 })

    await page.getByLabel(/제목/i).click()
    await page.getByLabel(/제목/i).fill('완료된 할일')
    await page.getByRole('button', { name: /추가/i }).click()
    await page.waitForSelector('text=완료된 할일', { timeout: 5000 })

    // Mark one as completed
    await page.getByRole('checkbox', { name: /완료된 할일/i }).check({ timeout: 10000 })
    await page.waitForTimeout(500)

    // Click active filter - use more specific selector
    await page.getByRole('button', { name: /진행중 필터/ }).click()
    await page.waitForTimeout(300)

    // Only active should be visible
    await expect(page.getByText('진행중 할일')).toBeVisible()
    await expect(page.getByText('완료된 할일')).not.toBeVisible()
  })

  test('should filter to show only completed todos', async ({ page }) => {
    // Add mixed todos
    await page.getByLabel(/제목/i).click()
    await page.getByLabel(/제목/i).fill('진행중 할일')
    await page.getByRole('button', { name: /추가/i }).click()
    await page.waitForSelector('text=진행중 할일', { timeout: 5000 })

    await page.getByLabel(/제목/i).click()
    await page.getByLabel(/제목/i).fill('완료된 할일')
    await page.getByRole('button', { name: /추가/i }).click()
    await page.waitForSelector('text=완료된 할일', { timeout: 5000 })

    // Mark one as completed
    await page.getByRole('checkbox', { name: /완료된 할일/i }).check({ timeout: 10000 })
    await page.waitForTimeout(500)

    // Click completed filter - use more specific selector
    await page.getByRole('button', { name: /완료 필터/ }).click()
    await page.waitForTimeout(300)

    // Only completed should be visible
    await expect(page.getByText('완료된 할일')).toBeVisible()
    await expect(page.getByText('진행중 할일')).not.toBeVisible()
  })

  test('should update filter count dynamically', async ({ page }) => {
    // Add a todo
    await page.getByLabel(/제목/i).click()
    await page.getByLabel(/제목/i).fill('새 할일')
    await page.getByRole('button', { name: /추가/i }).click()
    await page.waitForSelector('text=새 할일', { timeout: 5000 })

    // Check counts (1 total, 1 active, 0 completed)
    await expect(page.getByRole('button', { name: /전체.*1/ })).toBeVisible()
    await expect(page.getByRole('button', { name: /진행중.*1/ })).toBeVisible()
    await expect(page.getByRole('button', { name: /완료.*0/ })).toBeVisible()

    // Complete it
    await page.getByRole('checkbox', { name: /새 할일/i }).check({ timeout: 10000 })
    await page.waitForTimeout(500)

    // Counts should update (1 total, 0 active, 1 completed)
    await expect(page.getByRole('button', { name: /전체.*1/ })).toBeVisible()
    await expect(page.getByRole('button', { name: /진행중.*0/ })).toBeVisible()
    await expect(page.getByRole('button', { name: /완료.*1/ })).toBeVisible()
  })

  test('should hide todo when toggled and filtered', async ({ page }) => {
    // Add todo
    await page.getByLabel(/제목/i).click()
    await page.getByLabel(/제목/i).fill('동적 필터 테스트')
    await page.getByRole('button', { name: /추가/i }).click()
    await page.waitForSelector('text=동적 필터 테스트', { timeout: 5000 })

    // Switch to active filter - use more specific selector
    await page.getByRole('button', { name: /진행중 필터/ }).click()
    await page.waitForTimeout(300)
    await expect(page.getByText('동적 필터 테스트')).toBeVisible()

    // Complete the todo - wait for it to complete
    const checkbox = page.getByRole('checkbox', { name: /동적 필터 테스트/i })
    await checkbox.click()
    await page.waitForTimeout(1000) // Give more time for state update

    // Should disappear (no longer active)
    await expect(page.getByText('동적 필터 테스트')).not.toBeVisible()
  })

  test('should show todo when toggled back and filtered', async ({ page }) => {
    // Add and complete todo
    await page.getByLabel(/제목/i).click()
    await page.getByLabel(/제목/i).fill('토글 테스트')
    await page.getByRole('button', { name: /추가/i }).click()
    await page.waitForSelector('text=토글 테스트', { timeout: 5000 })

    const checkbox = page.getByRole('checkbox', { name: /토글 테스트/i })
    await checkbox.click()
    await page.waitForTimeout(1000)

    // Switch to completed filter - use more specific selector
    await page.getByRole('button', { name: /완료 필터/ }).click()
    await page.waitForTimeout(300)
    await expect(page.getByText('토글 테스트')).toBeVisible()

    // Uncheck it
    await checkbox.click()
    await page.waitForTimeout(1000)

    // Should disappear (no longer completed)
    await expect(page.getByText('토글 테스트')).not.toBeVisible()
  })

  test('should show empty state when filtered list is empty', async ({ page }) => {
    // Click active filter (no todos yet)
    await page.getByRole('button', { name: /진행중/ }).click()
    await page.waitForTimeout(300)

    // Should show empty state
    await expect(page.getByText(/할일이 없습니다/i)).toBeVisible()
  })

  test('should add new todo to correct filter', async ({ page }) => {
    // Switch to active filter - use more specific selector
    await page.getByRole('button', { name: /진행중 필터/ }).click()
    await page.waitForTimeout(300)

    // Add todo
    await page.getByLabel(/제목/i).click()
    await page.getByLabel(/제목/i).fill('새로운 활성 할일')
    await page.getByRole('button', { name: /추가/i }).click()
    await page.waitForSelector('text=새로운 활성 할일', { timeout: 5000 })

    // Should be visible in active filter
    await expect(page.getByText('새로운 활성 할일')).toBeVisible()
  })

  test('should switch between filters smoothly', async ({ page }) => {
    // Add mixed todos
    await page.getByLabel(/제목/i).click()
    await page.getByLabel(/제목/i).fill('할일 A')
    await page.getByRole('button', { name: /추가/i }).click()
    await page.waitForSelector('text=할일 A', { timeout: 5000 })

    await page.getByLabel(/제목/i).click()
    await page.getByLabel(/제목/i).fill('할일 B')
    await page.getByRole('button', { name: /추가/i }).click()
    await page.waitForSelector('text=할일 B', { timeout: 5000 })

    await page.getByRole('checkbox', { name: /할일 B/i }).click()
    await page.waitForTimeout(1000)

    // Switch to active - use more specific selectors
    await page.getByRole('button', { name: /진행중 필터/ }).click()
    await page.waitForTimeout(300)
    await expect(page.getByText('할일 A')).toBeVisible()
    await expect(page.getByText('할일 B')).not.toBeVisible()

    // Switch to completed
    await page.getByRole('button', { name: /완료 필터/ }).click()
    await page.waitForTimeout(300)
    await expect(page.getByText('할일 A')).not.toBeVisible()
    await expect(page.getByText('할일 B')).toBeVisible()

    // Switch to all
    await page.getByRole('button', { name: /전체/ }).click()
    await page.waitForTimeout(300)
    await expect(page.getByText('할일 A')).toBeVisible()
    await expect(page.getByText('할일 B')).toBeVisible()
  })
})
