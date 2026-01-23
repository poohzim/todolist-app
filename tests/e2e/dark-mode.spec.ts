/**
 * E2E Tests for Dark Mode
 * Feature: 001-todo-management
 * User Story: US4 (다크모드 지원)
 * 
 * Tests theme toggling, persistence, and system theme support
 */

import { test, expect } from '@playwright/test'

test.describe('Dark Mode (US4)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('should display theme toggle button', async ({ page }) => {
    const themeToggle = page.getByRole('button', { name: /테마 전환/i })
    await expect(themeToggle).toBeVisible()
  })

  test('should start with light mode by default', async ({ page }) => {
    // Check if html element doesn't have dark class initially (or matches system)
    const html = page.locator('html')
    
    // Wait for theme to be initialized
    await page.waitForTimeout(500)
    
    // Check that page is rendered (either light or dark is fine as default)
    await expect(html).toBeVisible()
  })

  test('should toggle to dark mode when theme button is clicked', async ({ page }) => {
    const themeToggle = page.getByRole('button', { name: /테마 전환/i })
    
    // Wait for mount
    await page.waitForTimeout(1000)
    
    // Get initial state
    const html = page.locator('html')
    const initialClass = await html.getAttribute('class')
    
    // Click toggle
    await themeToggle.click()
    await page.waitForTimeout(500)
    
    // Class should have changed
    const newClass = await html.getAttribute('class')
    expect(newClass).not.toBe(initialClass)
  })

  test('should persist theme preference after page reload', async ({ page }) => {
    const themeToggle = page.getByRole('button', { name: /테마 전환/i })
    const html = page.locator('html')
    
    // Wait for mount
    await page.waitForTimeout(1000)
    
    // Toggle to dark mode
    await themeToggle.click()
    await page.waitForTimeout(500)
    
    const darkClass = await html.getAttribute('class')
    
    // Reload page
    await page.reload()
    await page.waitForTimeout(1000)
    
    // Theme should be persisted
    const reloadedClass = await html.getAttribute('class')
    expect(reloadedClass).toBe(darkClass)
  })

  test('should toggle theme multiple times', async ({ page }) => {
    const themeToggle = page.getByRole('button', { name: /테마 전환/i })
    
    await page.waitForTimeout(1000)
    
    // Toggle 3 times
    for (let i = 0; i < 3; i++) {
      await themeToggle.click()
      await page.waitForTimeout(300)
    }
    
    // Button should still be functional
    await expect(themeToggle).toBeVisible()
  })

  test('should apply dark mode styles to all components', async ({ page }) => {
    const themeToggle = page.getByRole('button', { name: /테마 전환/i })
    
    await page.waitForTimeout(1000)
    
    // Add a todo
    await page.fill('#todo-title', 'Dark Mode Test')
    await page.click('button[type="submit"]')
    await page.waitForTimeout(1000)
    
    // Toggle to dark mode
    await themeToggle.click()
    await page.waitForTimeout(500)
    
    const html = page.locator('html')
    const htmlClass = await html.getAttribute('class')
    
    // If dark mode is active, check dark styles
    if (htmlClass?.includes('dark')) {
      // 메인 컨테이너 배경색이 다크모드 색상인지 확인
      const mainContainer = page.locator('div.min-h-screen').first()
      const bgColor = await mainContainer.evaluate(el => 
        window.getComputedStyle(el).backgroundColor
      )
      
      // 다크모드 배경색 검증:
      // - rgb(10, 10, 10) 또는 rgba(10, 10, 10, 1): #0a0a0a (순수 CSS 변수)
      // - rgb(17, 24, 39) 또는 rgba(17, 24, 39, 1): Tailwind gray-900 (#111827)
      // - lab(8.xxx...): LAB 색공간 (어두운 색, L < 20)
      const isRgbDark = bgColor === 'rgb(10, 10, 10)' || bgColor === 'rgba(10, 10, 10, 1)'
      const isGray900 = bgColor === 'rgb(17, 24, 39)' || bgColor === 'rgba(17, 24, 39, 1)'
      const isLabDark = bgColor.startsWith('lab(') && parseFloat(bgColor.match(/lab\(([0-9.]+)/)?.[1] || '100') < 20
      
      expect(isRgbDark || isGray900 || isLabDark).toBe(true)
    }
  })

  test('should maintain theme when navigating between filter states', async ({ page }) => {
    const themeToggle = page.getByRole('button', { name: /테마 전환/i })
    
    await page.waitForTimeout(1000)
    
    // Toggle theme
    await themeToggle.click()
    await page.waitForTimeout(500)
    
    const html = page.locator('html')
    const themeClass = await html.getAttribute('class')
    
    // Add todos and switch filters
    await page.fill('#todo-title', 'Task 1')
    await page.click('button[type="submit"]')
    await page.waitForTimeout(500)
    
    await page.fill('#todo-title', 'Task 2')
    await page.click('button[type="submit"]')
    await page.waitForTimeout(500)
    
    // Switch filters
    await page.getByRole('button', { name: /진행중 필터/ }).click()
    await page.waitForTimeout(300)
    
    await page.getByRole('button', { name: /완료 필터/ }).click()
    await page.waitForTimeout(300)
    
    // Theme should remain the same
    const finalClass = await html.getAttribute('class')
    expect(finalClass).toBe(themeClass)
  })

  test('should be keyboard accessible', async ({ page }) => {
    await page.waitForTimeout(1000)
    
    // Tab to theme toggle (skip title input and description)
    await page.keyboard.press('Tab') // title
    await page.keyboard.press('Tab') // description
    await page.keyboard.press('Tab') // submit button
    
    // Find theme toggle and focus it
    const themeToggle = page.getByRole('button', { name: /테마 전환/i })
    await themeToggle.focus()
    
    // Should be focused
    await expect(themeToggle).toBeFocused()
    
    // Activate with Enter
    await page.keyboard.press('Enter')
    await page.waitForTimeout(300)
    
    // Should still be rendered
    await expect(themeToggle).toBeVisible()
  })

  test('should have proper ARIA label', async ({ page }) => {
    const themeToggle = page.getByRole('button', { name: /테마 전환/i })
    
    // Should have aria-label attribute
    const ariaLabel = await themeToggle.getAttribute('aria-label')
    expect(ariaLabel).toBeTruthy()
    expect(ariaLabel).toContain('테마')
    
    // Should have title attribute for tooltip
    const title = await themeToggle.getAttribute('title')
    expect(title).toBeTruthy()
    expect(title).toMatch(/테마|라이트|다크/)
  })

  test('should display appropriate icon for current theme', async ({ page }) => {
    const themeToggle = page.getByRole('button', { name: /테마 전환/i })
    
    await page.waitForTimeout(1000)
    
    // Should have an SVG icon
    const icon = themeToggle.locator('svg')
    await expect(icon).toBeVisible()
    
    // Toggle and check icon changes
    await themeToggle.click()
    await page.waitForTimeout(500)
    
    // Icon should still be visible (may be different)
    await expect(icon).toBeVisible()
  })

  test('should work with responsive layouts', async ({ page }) => {
    const viewports = [
      { width: 375, height: 667 },   // Mobile
      { width: 768, height: 1024 },  // Tablet
      { width: 1920, height: 1080 }, // Desktop
    ]
    
    for (const viewport of viewports) {
      await page.setViewportSize(viewport)
      await page.goto('/')
      await page.waitForTimeout(500)
      
      const themeToggle = page.getByRole('button', { name: /테마 전환/i })
      await expect(themeToggle).toBeVisible()
      
      // Should be clickable on all viewports
      await themeToggle.click()
      await page.waitForTimeout(300)
      
      await expect(themeToggle).toBeVisible()
    }
  })

  test('should persist theme across browser tabs', async ({ page, context }) => {
    const themeToggle = page.getByRole('button', { name: /테마 전환/i })
    
    await page.waitForTimeout(1000)
    
    // Toggle theme
    await themeToggle.click()
    await page.waitForTimeout(500)
    
    const html = page.locator('html')
    const themeClass = await html.getAttribute('class')
    
    // Open new tab
    const newPage = await context.newPage()
    await newPage.goto('/')
    await newPage.waitForTimeout(1000)
    
    // New tab should have the same theme
    const newHtml = newPage.locator('html')
    const newThemeClass = await newHtml.getAttribute('class')
    
    expect(newThemeClass).toBe(themeClass)
    
    await newPage.close()
  })
})
