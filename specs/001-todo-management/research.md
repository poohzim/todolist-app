# Research: Todo Management Application

**Feature**: 001-todo-management  
**Date**: 2026-01-23  
**Status**: Complete

## Overview

이 문서는 할일 관리 앱 구현을 위한 기술 조사 결과를 포함합니다. Technical Context의 모든 "NEEDS CLARIFICATION" 항목을 해결하고, 선택된 기술 스택에 대한 모범 사례와 구현 패턴을 문서화합니다.

## 기술 스택 결정

### 1. Next.js App Router 사용

**Decision**: Next.js 16 App Router 사용  
**Rationale**:
- React Server Components 지원으로 최적화된 성능
- 파일 시스템 기반 라우팅으로 직관적인 구조
- `app/` 디렉토리가 안정화되어 프로덕션 사용 권장
- 단일 페이지 앱(SPA)이지만 향후 확장 가능성 고려

**Alternatives Considered**:
- Create React App: 더 이상 권장되지 않으며, Next.js가 더 나은 DX 제공
- Vite + React Router: 가능하지만 Next.js의 최적화 및 에코시스템 이점이 더 큼

**Best Practices**:
- `'use client'` 지시어를 필요한 클라이언트 컴포넌트에만 사용
- Server Components를 기본으로 사용하되, 이벤트 핸들러나 hooks 필요 시 Client Components로 전환
- 레이아웃에서 ThemeProvider는 별도 Client Component로 분리하여 성능 최적화

---

### 2. 다크모드 구현 (next-themes)

**Decision**: `next-themes` 라이브러리 사용  
**Rationale**:
- Next.js App Router와 완벽한 호환성
- 시스템 테마 자동 감지 (`prefers-color-scheme`)
- Tailwind CSS `dark:` 클래스와 seamless 통합
- 로컬 스토리지 자동 저장으로 테마 지속성 보장
- 2줄 코드로 구현 가능 ("Perfect Next.js dark mode in 2 lines of code")

**Alternatives Considered**:
- 직접 구현: Context API + localStorage 조합 가능하지만 보일러플레이트 코드 증가
- CSS variables만 사용: 시스템 테마 감지 및 지속성 수동 처리 필요

**Implementation Pattern**:
```typescript
// app/layout.tsx
import { ThemeProvider } from 'next-themes'

export default function RootLayout({ children }) {
  return (
    <html suppressHydrationWarning>
      <body>
        <ThemeProvider 
          attribute="class"
          defaultTheme="system"
          enableSystem={true}
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}

// components/ThemeToggle.tsx
'use client'
import { useTheme } from 'next-themes'

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  return (
    <button onClick={() => setTheme(resolvedTheme === 'light' ? 'dark' : 'light')}>
      Toggle Theme
    </button>
  )
}
```

**Tailwind Configuration**:
```javascript
// tailwind.config.js
module.exports = {
  darkMode: 'selector', // next-themes uses 'class' by default
  // ... rest of config
}
```

---

### 3. 로컬 스토리지 구현 패턴

**Decision**: 커스텀 `useLocalStorage` 훅 + `useTodos` 훅 조합  
**Rationale**:
- 관심사 분리: 저장 로직과 비즈니스 로직 분리
- 재사용 가능한 useLocalStorage 훅으로 다른 기능에도 활용
- 에러 처리 및 타입 안전성 보장
- SSR 호환성 (서버에서 localStorage 접근 방지)

**Implementation Pattern**:
```typescript
// hooks/useLocalStorage.ts
import { useState, useEffect } from 'react'

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(initialValue)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    if (!isClient) return

    try {
      const item = window.localStorage.getItem(key)
      if (item) {
        setStoredValue(JSON.parse(item))
      }
    } catch (error) {
      console.error(`Error loading ${key} from localStorage:`, error)
      // FR-016: 로컬 스토리지 실패 시 경고 표시 (메모리 전용 모드)
    }
  }, [key, isClient])

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)
      
      if (isClient) {
        window.localStorage.setItem(key, JSON.stringify(valueToStore))
      }
    } catch (error) {
      console.error(`Error saving ${key} to localStorage:`, error)
      // 로컬 스토리지 실패 시에도 메모리 상태는 업데이트
    }
  }

  return [storedValue, setValue] as const
}
```

**Best Practices**:
- 항상 `try-catch`로 에러 처리
- SSR 시 `window` 체크 (Next.js에서는 `useEffect` 사용)
- JSON 직렬화/역직렬화 시 타입 안전성 유지
- 5MB 제한 고려 (일반적으로 할일 ~500개는 문제없음)

---

### 4. 상태 관리 전략

**Decision**: React Hooks 기반 로컬 상태 관리 (Redux/Zustand 불필요)  
**Rationale**:
- 단일 페이지 앱으로 전역 상태가 복잡하지 않음
- `useTodos` 커스텀 훅으로 충분히 관리 가능
- Context API도 불필요 (prop drilling 문제 없음)
- 번들 크기 최소화 및 성능 최적화

**State Structure**:
```typescript
// lib/types.ts
export type Todo = {
  id: string                    // UUID or timestamp-based ID
  title: string                 // Required, max 200 chars
  description?: string          // Optional, max 1000 chars
  completed: boolean            // true/false
  createdAt: number            // Timestamp (for sorting)
}

export type FilterType = 'all' | 'active' | 'completed'

export type ThemeMode = 'light' | 'dark' | 'system'
```

---

### 5. 테스트 전략

**Decision**: Vitest (unit/integration) + Playwright (E2E)  
**Rationale**:
- **Vitest**: Vite 기반으로 빠른 실행 속도, Jest 호환 API, ESM native 지원
- **React Testing Library**: 사용자 관점 테스트, 접근성 중심 쿼리
- **Playwright**: 크로스 브라우저 E2E, 강력한 auto-wait, 안정적인 테스트

**Test Coverage Goals**:
- Unit tests: 개별 hooks, utils, components (isolated)
- Integration tests: 전체 todo 플로우 (add → complete → filter → delete)
- E2E tests: 실제 브라우저에서 사용자 시나리오 검증
- Target: 80%+ coverage (SC-009)

**Testing Patterns**:
```typescript
// tests/unit/hooks/useTodos.test.ts
import { renderHook, act } from '@testing-library/react'
import { useTodos } from '@/hooks/useTodos'

describe('useTodos', () => {
  it('should add a new todo', () => {
    const { result } = renderHook(() => useTodos())
    
    act(() => {
      result.current.addTodo({ title: 'Test todo', description: 'Test desc' })
    })
    
    expect(result.current.todos).toHaveLength(1)
    expect(result.current.todos[0].title).toBe('Test todo')
  })
})

// tests/e2e/todo-crud.spec.ts
import { test, expect } from '@playwright/test'

test('user can create and complete a todo', async ({ page }) => {
  await page.goto('/')
  
  // Add todo
  await page.getByRole('textbox', { name: /title/i }).fill('Buy groceries')
  await page.getByRole('button', { name: /add/i }).click()
  
  // Verify added
  await expect(page.getByText('Buy groceries')).toBeVisible()
  
  // Complete todo
  await page.getByRole('checkbox', { name: /buy groceries/i }).click()
  
  // Verify completed (line-through + opacity)
  const todo = page.getByText('Buy groceries')
  await expect(todo).toHaveCSS('text-decoration', /line-through/)
  await expect(todo).toHaveCSS('opacity', '0.6')
})
```

---

### 6. 접근성 구현

**Decision**: ARIA 속성 + semantic HTML + RTL 접근성 쿼리  
**Rationale**:
- WCAG 2.1 AA 준수 (SC-006)
- 키보드 내비게이션 완전 지원 (SC-005)
- 스크린 리더 호환성

**Best Practices**:
```typescript
// components/TodoItem.tsx
<li role="listitem" aria-label={`Todo: ${todo.title}`}>
  <input
    type="checkbox"
    checked={todo.completed}
    onChange={onToggle}
    aria-label={`Mark "${todo.title}" as ${todo.completed ? 'incomplete' : 'complete'}`}
  />
  <span 
    style={{ 
      textDecoration: todo.completed ? 'line-through' : 'none',
      opacity: todo.completed ? 0.6 : 1 
    }}
  >
    {todo.title}
  </span>
  <button 
    onClick={onDelete}
    aria-label={`Delete "${todo.title}"`}
  >
    Delete
  </button>
</li>
```

**Testing Accessibility**:
- RTL 쿼리 우선순위: `getByRole` > `getByLabelText` > `getByText`
- `getByTestId`는 최후의 수단으로만 사용
- 색상 대비 검증: Lighthouse CI에서 자동 체크

---

### 7. 성능 최적화 전략

**Decision**: React.memo + useMemo + useCallback + 가상화 (필요 시)  
**Rationale**:
- SC-004: 100개 할일에서 1초 내 반응
- 불필요한 리렌더링 방지

**Optimization Patterns**:
```typescript
// components/TodoItem.tsx
export const TodoItem = React.memo(({ todo, onToggle, onDelete }) => {
  // Memoize callbacks to prevent child re-renders
  const handleToggle = useCallback(() => onToggle(todo.id), [todo.id, onToggle])
  const handleDelete = useCallback(() => onDelete(todo.id), [todo.id, onDelete])
  
  return (
    // ... component JSX
  )
})

// components/TodoList.tsx
function TodoList({ todos, filter }) {
  // Memoize filtered todos to avoid recalculation on every render
  const filteredTodos = useMemo(() => {
    switch (filter) {
      case 'active': return todos.filter(t => !t.completed)
      case 'completed': return todos.filter(t => t.completed)
      default: return todos
    }
  }, [todos, filter])
  
  return (
    // ... render filteredTodos
  )
}
```

**When to Optimize**:
- 컴포넌트가 자주 리렌더링되는 경우
- 복잡한 계산을 포함하는 경우
- 자식 컴포넌트가 많은 경우
- 100개+ 항목을 렌더링하는 경우

---

### 8. UI/UX 디자인 시스템

**Decision**: Tailwind CSS + Headless UI patterns (v0.app 참고)  
**Rationale**:
- 빠른 프로토타이핑 및 일관된 디자인
- 다크모드 내장 지원 (`dark:` 유틸리티)
- v0.app 스타일: 모던하고 클린한 인터페이스
- Accessibility 내장 (proper contrast ratios)

**Design Tokens**:
```css
/* globals.css - Tailwind CSS 사용자 정의 */
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 47.4% 11.2%;
    --primary: 221.2 83.2% 53.3%;
    --destructive: 0 84.2% 60.2%;
  }
  
  .dark {
    --background: 224 71% 4%;
    --foreground: 213 31% 91%;
    --primary: 217.2 91.2% 59.8%;
    --destructive: 0 62.8% 30.6%;
  }
}
```

**Component Patterns**:
- 버튼: Rounded corners, hover/focus states, 44px min height (mobile)
- 입력 필드: Border + focus ring, clear validation states
- 할일 항목: Hover effect, smooth transitions, visual hierarchy

---

## 기술적 의사결정 요약

| 항목 | 선택 | 근거 |
|------|------|------|
| **Framework** | Next.js 16 App Router | RSC, 최적화, 안정성 |
| **Styling** | Tailwind CSS 4 | 빠른 개발, 다크모드, 일관성 |
| **Dark Mode** | next-themes | 시스템 감지, 지속성, 2줄 구현 |
| **State** | React Hooks (local) | 충분한 기능, 단순성 |
| **Storage** | LocalStorage API | 브라우저 내장, 오프라인 |
| **Testing** | Vitest + Playwright | 속도, 안정성, 크로스 브라우저 |
| **Type Safety** | TypeScript strict | 버그 방지, DX 향상 |
| **Accessibility** | ARIA + semantic HTML | WCAG AA, 키보드, SR |

---

## 구현 시 주의사항

1. **SSR Hydration**: `suppressHydrationWarning` 사용 (next-themes)
2. **LocalStorage 에러**: 항상 try-catch, FR-016 경고 표시
3. **Performance**: 100개+ 항목 시 React.memo 필수
4. **Accessibility**: RTL 쿼리 우선, ARIA 라벨 완성도
5. **Dark Mode**: Tailwind `dark:` 클래스 일관성 유지
6. **Testing**: TDD 사이클 엄격 준수 (Red-Green-Refactor)

---

**Research Complete** ✅ - Phase 1 Data Model & Contracts 진행 가능
