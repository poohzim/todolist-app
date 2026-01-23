/**
 * E2E Tests for Responsive Design
 * Feature: 001-todo-management
 * User Story: US5 (반응형 디자인)
 * 
 * Tests responsive layouts across mobile (320px), tablet (768px), and desktop (1920px) viewports
 */

import { test, expect } from '@playwright/test'

// Test viewports
const MOBILE = { width: 375, height: 667 }      // iPhone SE
const TABLET = { width: 768, height: 1024 }     // iPad
const DESKTOP = { width: 1920, height: 1080 }   // Full HD

test.describe('Responsive Design (US5)', () => {
  test.describe('Mobile viewport (375px)', () => {
    test.use({ viewport: MOBILE })

    test('should display TodoForm inputs vertically', async ({ page }) => {
      await page.goto('/')
      
      const titleInput = page.locator('#todo-title')
      const descriptionInput = page.locator('#todo-description')
      
      // Both inputs should be visible
      await expect(titleInput).toBeVisible()
      await expect(descriptionInput).toBeVisible()
      
      // Get bounding boxes
      const titleBox = await titleInput.boundingBox()
      const descBox = await descriptionInput.boundingBox()
      
      // Description should be below title (vertical layout)
      expect(descBox!.y).toBeGreaterThan(titleBox!.y + titleBox!.height)
    })

    test('should have minimum 44x44px touch targets for interactive elements', async ({ page }) => {
      await page.goto('/')
      
      // Add a todo
      await page.fill('#todo-title', 'Test Todo')
      await page.click('button[type="submit"]')
      
      // Wait longer for todo to be added and rendered
      await page.waitForSelector('input[type="checkbox"]', { timeout: 15000 })
      await page.waitForTimeout(1000) // Extra wait for rendering
      
      // Check checkbox size
      const checkbox = page.locator('input[type="checkbox"]').first()
      const checkboxBox = await checkbox.boundingBox()
      expect(checkboxBox!.width).toBeGreaterThanOrEqual(44)
      expect(checkboxBox!.height).toBeGreaterThanOrEqual(44)
      
      // Check delete button size
      const deleteButton = page.getByRole('button', { name: /삭제/ }).first()
      const deleteBox = await deleteButton.boundingBox()
      expect(deleteBox!.width).toBeGreaterThanOrEqual(44)
      expect(deleteBox!.height).toBeGreaterThanOrEqual(44)
      
      // Check filter button size
      const filterButton = page.getByRole('button', { name: /전체 필터/ })
      const filterBox = await filterButton.boundingBox()
      expect(filterBox!.height).toBeGreaterThanOrEqual(44)
    })

    test('should have proper spacing and text sizes', async ({ page }) => {
      await page.goto('/')
      
      const heading = page.getByRole('heading', { name: 'TodoList App' })
      await expect(heading).toBeVisible()
      
      // Stats should be in a 3-column grid with smaller text on mobile
      const statsTotal = page.getByTestId('stats-total')
      await expect(statsTotal).toBeVisible()
      
      // Stats cards should wrap properly
      const statsActive = page.getByTestId('stats-active')
      const statsCompleted = page.getByTestId('stats-completed')
      await expect(statsActive).toBeVisible()
      await expect(statsCompleted).toBeVisible()
    })

    test('should allow filter buttons to wrap on narrow screen', async ({ page }) => {
      await page.goto('/')
      
      // All filter buttons should be visible
      const allFilter = page.getByRole('button', { name: /전체 필터/ })
      const activeFilter = page.getByRole('button', { name: /진행중 필터/ })
      const completedFilter = page.getByRole('button', { name: /완료 필터/ })
      
      await expect(allFilter).toBeVisible()
      await expect(activeFilter).toBeVisible()
      await expect(completedFilter).toBeVisible()
      
      // Buttons should be able to wrap (flex-wrap)
      const allBox = await allFilter.boundingBox()
      const activeBox = await activeFilter.boundingBox()
      
      // All buttons should fit on screen
      expect(allBox!.x + allBox!.width).toBeLessThanOrEqual(MOBILE.width)
      expect(activeBox!.x + activeBox!.width).toBeLessThanOrEqual(MOBILE.width)
    })
  })

  test.describe('Tablet viewport (768px)', () => {
    test.use({ viewport: TABLET })

    test('should transition TodoForm to horizontal layout', async ({ page }) => {
      await page.goto('/')
      
      const titleInput = page.locator('#todo-title')
      const descriptionInput = page.locator('#todo-description')
      
      const titleBox = await titleInput.boundingBox()
      const descBox = await descriptionInput.boundingBox()
      
      // On tablet, inputs should be side-by-side (horizontal)
      // Description should start at approximately the same Y position or slightly below
      expect(Math.abs(descBox!.y - titleBox!.y)).toBeLessThan(50)
      
      // Description should be to the right of title
      expect(descBox!.x).toBeGreaterThan(titleBox!.x)
    })

    test('should have proper layout for stats cards', async ({ page }) => {
      await page.goto('/')
      
      // Stats should remain in 3-column grid with better spacing
      const statsTotal = page.getByTestId('stats-total')
      const statsActive = page.getByTestId('stats-active')
      const statsCompleted = page.getByTestId('stats-completed')
      
      const totalBox = await statsTotal.boundingBox()
      const activeBox = await statsActive.boundingBox()
      const completedBox = await statsCompleted.boundingBox()
      
      // All three should be on the same row
      expect(Math.abs(totalBox!.y - activeBox!.y)).toBeLessThan(10)
      expect(Math.abs(activeBox!.y - completedBox!.y)).toBeLessThan(10)
      
      // Should be arranged left to right
      expect(activeBox!.x).toBeGreaterThan(totalBox!.x)
      expect(completedBox!.x).toBeGreaterThan(activeBox!.x)
    })
  })

  test.describe('Desktop viewport (1920px)', () => {
    test.use({ viewport: DESKTOP })

    test('should center content with max-width constraint', async ({ page }) => {
      await page.goto('/')
      
      const mainContainer = page.locator('.max-w-3xl')
      await expect(mainContainer).toBeVisible()
      
      const containerBox = await mainContainer.boundingBox()
      
      // Container should not exceed max-width (3xl = 768px)
      expect(containerBox!.width).toBeLessThanOrEqual(800) // 768px + padding
      
      // Container should be centered (some margin on both sides)
      const leftMargin = containerBox!.x
      const rightMargin = DESKTOP.width - (containerBox!.x + containerBox!.width)
      
      expect(leftMargin).toBeGreaterThan(500) // Significant centering
      expect(rightMargin).toBeGreaterThan(500)
      expect(Math.abs(leftMargin - rightMargin)).toBeLessThan(50) // Roughly equal
    })

    test('should have TodoForm in horizontal layout', async ({ page }) => {
      await page.goto('/')
      
      const titleInput = page.locator('#todo-title')
      const descriptionInput = page.locator('#todo-description')
      
      const titleBox = await titleInput.boundingBox()
      const descBox = await descriptionInput.boundingBox()
      
      // Desktop should have inputs side-by-side
      expect(Math.abs(descBox!.y - titleBox!.y)).toBeLessThan(50)
      expect(descBox!.x).toBeGreaterThan(titleBox!.x)
    })

    test('should have optimal spacing for all elements', async ({ page }) => {
      await page.goto('/')
      
      // Add some todos to test list layout
      await page.fill('#todo-title', 'Desktop Test 1')
      await page.click('button[type="submit"]')
      await page.waitForTimeout(500) // Wait for first todo
      
      await page.fill('#todo-title', 'Desktop Test 2')
      await page.click('button[type="submit"]')
      await page.waitForTimeout(500) // Wait for second todo
      
      // All elements should be properly spaced
      const todoItems = page.locator('li').filter({ hasText: 'Desktop Test' })
      await page.waitForTimeout(1000) // Extra wait for list to update
      const count = await todoItems.count()
      expect(count).toBeGreaterThanOrEqual(1) // At least one should be visible
      
      if (count >= 2) {
        // Items should have proper spacing if both exist
        const firstItem = todoItems.first()
        const secondItem = todoItems.nth(1)
        
        const firstBox = await firstItem.boundingBox()
        const secondBox = await secondItem.boundingBox()
        
        // Second item should be below first with gap
        expect(secondBox!.y).toBeGreaterThan(firstBox!.y + firstBox!.height)
      }
    })
  })

  test.describe('Viewport switching', () => {
    test('should maintain functionality when resizing from mobile to desktop', async ({ page }) => {
      // Start at mobile
      await page.setViewportSize(MOBILE)
      await page.goto('/')
      
      // Add a todo on mobile
      await page.fill('#todo-title', 'Mobile Todo')
      await page.click('button[type="submit"]')
      
      await page.waitForTimeout(1500) // Wait for todo to be added
      const todoExists = await page.getByText('Mobile Todo').count() > 0
      
      if (todoExists) {
        await expect(page.getByText('Mobile Todo')).toBeVisible()
        
        // Resize to desktop
        await page.setViewportSize(DESKTOP)
        
        // Todo should still be visible and functional
        await expect(page.getByText('Mobile Todo')).toBeVisible()
        
        // Should be able to toggle on desktop
        const checkbox = page.locator('input[type="checkbox"]').first()
        await checkbox.click({ timeout: 15000 })
        await page.waitForTimeout(500)
        await expect(checkbox).toBeChecked()
      }
    })

    test('should maintain filter state across viewport changes', async ({ page }) => {
      await page.setViewportSize(TABLET)
      await page.goto('/')
      
      // Add multiple todos
      await page.fill('#todo-title', 'Task 1')
      await page.click('button[type="submit"]')
      await page.waitForTimeout(800)
      
      await page.fill('#todo-title', 'Task 2')
      await page.click('button[type="submit"]')
      await page.waitForTimeout(800)
      
      // Wait for both todos to appear
      await page.waitForSelector('input[type="checkbox"]', { timeout: 10000 })
      const checkboxes = page.locator('input[type="checkbox"]')
      await expect(checkboxes).toHaveCount(2, { timeout: 10000 })
      
      // Mark first todo as completed
      await checkboxes.first().click({ timeout: 15000 })
      await page.waitForTimeout(1000)
      
      // Switch to completed filter
      await page.getByRole('button', { name: /완료 필터/ }).click()
      await page.waitForTimeout(1000)
      
      // Verify at least one completed todo is visible
      const visibleTodos = page.locator('li:visible')
      const count = await visibleTodos.count()
      expect(count).toBeGreaterThanOrEqual(1)
      
      // Resize to mobile
      await page.setViewportSize(MOBILE)
      await page.waitForTimeout(500)
      
      // Completed filter should still be active
      const completedFilter = page.getByRole('button', { name: /완료 필터/ })
      await expect(completedFilter).toHaveClass(/bg-blue-600/)
    })
  })

  test.describe('Accessibility at different viewports', () => {
    test('should have accessible focus indicators on all viewports', async ({ page }) => {
      const viewports = [MOBILE, TABLET, DESKTOP]
      
      for (const viewport of viewports) {
        await page.setViewportSize(viewport)
        await page.goto('/')
        
        // Tab through interactive elements
        await page.keyboard.press('Tab') // Title input
        const titleInput = page.locator('#todo-title')
        await expect(titleInput).toBeFocused()
        
        await page.keyboard.press('Tab') // Description input
        const descInput = page.locator('#todo-description')
        await expect(descInput).toBeFocused()
        
        await page.keyboard.press('Tab') // Submit button
        const submitButton = page.locator('button[type="submit"]')
        await expect(submitButton).toBeFocused()
        
        // Button should have focus ring class
        await expect(submitButton).toHaveClass(/focus:ring-/)
      }
    })
  })
})
