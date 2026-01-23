/**
 * E2E Tests for Todo CRUD Operations
 * Feature: 001-todo-management
 * User Story: US1 (기본 할일 관리) + US3 (로컬 저장)
 * 
 * Tests:
 * - Add new todo
 * - Toggle todo completion
 * - Delete todo
 * - Form validation
 */

import { test, expect } from '@playwright/test'

test.describe('Todo CRUD Operations', () => {
  test.beforeEach(async ({ page }) => {
    // Start with a clean state
    await page.goto('http://localhost:3000')
    await page.evaluate(() => localStorage.clear())
    await page.reload()
  })

  test('should add a new todo with title only', async ({ page }) => {
    // Type title
    const titleInput = page.getByLabel(/제목/i)
    await titleInput.click() // Ensure focus
    await titleInput.fill('새로운 할일')
    
    // Click add button
    await page.getByRole('button', { name: /추가/i }).click()
    
    // Wait for todo to appear
    await page.waitForSelector('text=새로운 할일', { timeout: 5000 })
    
    // Verify todo appears in the list
    await expect(page.getByText('새로운 할일')).toBeVisible()
    
    // Verify stats are updated
    await expect(page.getByTestId('stats-total')).toContainText('1')
    await expect(page.getByTestId('stats-active')).toContainText('1')
    await expect(page.getByTestId('stats-completed')).toContainText('0')
  })

  test('should add a new todo with title and description', async ({ page }) => {
    // Type title and description
    const titleInput = page.getByLabel(/제목/i)
    const descriptionInput = page.getByLabel(/설명/i)
    
    await titleInput.click()
    await titleInput.fill('프로젝트 완료하기')
    await descriptionInput.click()
    await descriptionInput.fill('모든 기능을 구현하고 테스트를 작성한다')
    
    // Click add button
    await page.getByRole('button', { name: /추가/i }).click()
    
    // Wait for todo to appear
    await page.waitForSelector('text=프로젝트 완료하기', { timeout: 5000 })
    
    // Verify todo appears with description
    await expect(page.getByText('프로젝트 완료하기')).toBeVisible()
    await expect(page.getByText('모든 기능을 구현하고 테스트를 작성한다')).toBeVisible()
  })

  test('should clear form after adding todo', async ({ page }) => {
    const titleInput = page.getByLabel(/제목/i)
    const descriptionInput = page.getByLabel(/설명/i)
    
    // Fill form
    await titleInput.click()
    await titleInput.fill('할일 1')
    await descriptionInput.click()
    await descriptionInput.fill('설명 1')
    
    // Submit
    await page.getByRole('button', { name: /추가/i }).click()
    
    // Wait for form to clear
    await page.waitForTimeout(500)
    
    // Verify form is cleared
    await expect(titleInput).toHaveValue('')
    await expect(descriptionInput).toHaveValue('')
  })

  test('should toggle todo completion', async ({ page }) => {
    // Add a todo
    const titleInput = page.getByLabel(/제목/i)
    await titleInput.click()
    await titleInput.fill('완료할 할일')
    await page.getByRole('button', { name: /추가/i }).click()
    
    // Wait for todo to appear
    await page.waitForSelector('text=완료할 할일', { timeout: 5000 })
    
    // Find and click checkbox
    const checkbox = page.getByRole('checkbox', { name: /완료할 할일/i })
    await checkbox.check({ timeout: 10000 })
    
    // Verify todo is marked as completed (has line-through)
    const todoTitle = page.getByText('완료할 할일').first()
    await expect(todoTitle).toHaveClass(/line-through/)
    
    // Verify stats are updated
    await expect(page.getByTestId('stats-active')).toContainText('0')
    await expect(page.getByTestId('stats-completed')).toContainText('1')
    
    // Uncheck to toggle back
    await checkbox.uncheck()
    
    // Verify todo is active again
    await expect(todoTitle).not.toHaveClass(/line-through/)
    await expect(page.getByTestId('stats-active')).toContainText('1')
    await expect(page.getByTestId('stats-completed')).toContainText('0')
  })

  test('should delete a todo', async ({ page }) => {
    // Add a todo
    const titleInput = page.getByLabel(/제목/i)
    await titleInput.click()
    await titleInput.fill('삭제할 할일')
    await page.getByRole('button', { name: /추가/i }).click()
    
    // Wait for todo to appear
    await page.waitForSelector('text=삭제할 할일', { timeout: 5000 })
    
    // Verify todo exists
    await expect(page.getByText('삭제할 할일')).toBeVisible()
    
    // Click delete button
    await page.getByRole('button', { name: /삭제할 할일 삭제/i }).click()
    
    // Verify todo is removed
    await expect(page.getByText('삭제할 할일')).not.toBeVisible()
    
    // Verify empty state is shown
    await expect(page.getByText(/할일이 없습니다/i)).toBeVisible()
    
    // Verify stats are updated
    await expect(page.getByTestId('stats-total')).toContainText('0')
  })

  test('should handle multiple todos', async ({ page }) => {
    // Add 3 todos
    const todos = ['할일 1', '할일 2', '할일 3']
    
    for (const todo of todos) {
      const titleInput = page.getByLabel(/제목/i)
      await titleInput.click()
      await titleInput.fill(todo)
      await page.getByRole('button', { name: /추가/i }).click()
      await page.waitForSelector(`text=${todo}`, { timeout: 5000 })
      await page.waitForTimeout(100) // Ensure distinct timestamps
    }
    
    // Verify all todos are visible
    for (const todo of todos) {
      await expect(page.getByText(todo)).toBeVisible()
    }
    
    // Verify count
    await expect(page.getByTestId('stats-total')).toContainText('3')
    
    // Complete one todo
    const checkbox2 = page.getByRole('checkbox', { name: /할일 2/i })
    await checkbox2.check({ timeout: 10000 })
    
    // Verify stats
    await expect(page.getByTestId('stats-active')).toContainText('2')
    await expect(page.getByTestId('stats-completed')).toContainText('1')
    
    // Delete one todo
    await page.getByRole('button', { name: /할일 1 삭제/i }).click()
    
    // Verify remaining todos
    await expect(page.getByText('할일 1')).not.toBeVisible()
    await expect(page.getByText('할일 2')).toBeVisible()
    await expect(page.getByText('할일 3')).toBeVisible()
    await expect(page.getByTestId('stats-total')).toContainText('2')
  })

  test('should show error when submitting empty title', async ({ page }) => {
    // Click add button without entering title
    await page.getByRole('button', { name: /추가/i }).click()
    
    // Verify error message is displayed
    await expect(page.getByText(/제목을 입력해주세요/i)).toBeVisible()
    
    // Verify no todo was added
    await expect(page.getByText(/할일이 없습니다/i)).toBeVisible()
  })

  test('should trim whitespace from title', async ({ page }) => {
    // Enter title with leading/trailing spaces
    const titleInput = page.getByLabel(/제목/i)
    await titleInput.click()
    await titleInput.fill('   공백이 있는 할일   ')
    await page.getByRole('button', { name: /추가/i }).click()
    
    // Wait for todo to appear
    await page.waitForSelector('text=공백이 있는 할일', { timeout: 5000 })
    
    // Verify trimmed title appears
    await expect(page.getByText('공백이 있는 할일')).toBeVisible()
  })

  test('should not submit when title is only whitespace', async ({ page }) => {
    // Enter only spaces
    const titleInput = page.getByLabel(/제목/i)
    await titleInput.click()
    await titleInput.fill('     ')
    await page.getByRole('button', { name: /추가/i }).click()
    
    // Verify error message
    await expect(page.getByText(/제목을 입력해주세요/i)).toBeVisible()
    
    // Verify no todo was added
    await expect(page.getByText(/할일이 없습니다/i)).toBeVisible()
  })

  test('should enforce maximum title length', async ({ page }) => {
    // Try to type more than 200 characters
    const longTitle = 'a'.repeat(250)
    const titleInput = page.getByLabel(/제목/i)
    await titleInput.click()
    await titleInput.fill(longTitle)
    
    // Verify input is limited to 200 characters
    const titleValue = await titleInput.inputValue()
    expect(titleValue.length).toBeLessThanOrEqual(200)
  })

  test('should enforce maximum description length', async ({ page }) => {
    // Try to type more than 1000 characters
    const longDescription = 'a'.repeat(1500)
    const descriptionInput = page.getByLabel(/설명/i)
    await descriptionInput.click()
    await descriptionInput.fill(longDescription)
    
    // Verify input is limited to 1000 characters
    const descriptionValue = await descriptionInput.inputValue()
    expect(descriptionValue.length).toBeLessThanOrEqual(1000)
  })

  test('should show empty state when no todos exist', async ({ page }) => {
    // Verify empty state is shown
    await expect(page.getByText(/할일이 없습니다/i)).toBeVisible()
    await expect(page.getByText(/새로운 할일을 추가해보세요/i)).toBeVisible()
  })

  test('should display todo creation date', async ({ page }) => {
    // Add a todo
    const titleInput = page.getByLabel(/제목/i)
    await titleInput.click()
    await titleInput.fill('날짜 확인용 할일')
    await page.getByRole('button', { name: /추가/i }).click()
    
    // Wait for todo to appear
    await page.waitForSelector('text=날짜 확인용 할일', { timeout: 5000 })
    
    // Verify date is displayed (format: YYYY-MM-DD HH:mm)
    const todoItem = page.locator('li').filter({ hasText: '날짜 확인용 할일' })
    await expect(todoItem.getByText(/\d{4}-\d{2}-\d{2} \d{2}:\d{2}/)).toBeVisible()
  })
})
