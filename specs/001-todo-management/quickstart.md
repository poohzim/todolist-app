# Todo Management - Developer Quickstart

**Feature**: 001-todo-management  
**Date**: 2026-01-23  
**Status**: Phase 1 Complete  

이 가이드는 할일 관리 앱 개발을 시작하기 위한 온보딩 문서입니다.

---

## 1. Setup Instructions

### Prerequisites

다음이 설치되어 있어야 합니다:

- **Node.js**: v20.x 이상
- **npm** 또는 **yarn**
- **Git**
- **VSCode** (권장)

### Installation

```bash
# 1. 저장소 복제
git clone <repository-url>
cd todolist-app

# 2. 브랜치 체크아웃
git checkout 001-todo-management

# 3. 의존성 설치
npm install

# 4. 개발 서버 시작
npm run dev
```

브라우저에서 `http://localhost:3000` 접속

---

## 2. Architecture Overview

### Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Framework** | Next.js 16 (App Router) | React 기반 풀스택 프레임워크 |
| **UI Library** | React 19 | 컴포넌트 기반 UI |
| **Language** | TypeScript 5+ | 타입 안전성 |
| **Styling** | Tailwind CSS 4 | 유틸리티 CSS |
| **State Management** | React Hooks | 클라이언트 상태 관리 |
| **Persistence** | LocalStorage API | 브라우저 저장소 |
| **Theme** | next-themes 0.3+ | 다크모드 |
| **Testing** | Vitest 4 + RTL | 단위/통합 테스트 |
| **E2E Testing** | Playwright 1.57+ | 브라우저 테스트 |

### Architecture Pattern

```
┌─────────────────────────────────────────┐
│           Browser (Client-Side)          │
├─────────────────────────────────────────┤
│  React Components (UI)                  │
│  ├── TodoForm                           │
│  ├── TodoList                           │
│  ├── TodoItem                           │
│  ├── TodoFilters                        │
│  └── ThemeToggle                        │
├─────────────────────────────────────────┤
│  Custom Hooks (Business Logic)          │
│  ├── useTodos (CRUD + filtering)        │
│  ├── useLocalStorage (persistence)      │
│  └── useTheme (from next-themes)        │
├─────────────────────────────────────────┤
│  LocalStorage API (Data Layer)          │
│  └── { todos: Todo[], theme: string }   │
└─────────────────────────────────────────┘

No Backend, No Database, No API Routes
```

**Key Principle**: 모든 로직이 브라우저에서 실행됩니다. 서버는 정적 HTML/CSS/JS만 제공합니다.

---

## 3. Project Structure

```
todolist-app/
├── app/                          # Next.js App Router
│   ├── layout.tsx                # 루트 레이아웃 (ThemeProvider)
│   ├── page.tsx                  # 메인 페이지 (Todo 앱)
│   └── globals.css               # Tailwind + 다크모드 스타일
│
├── components/                   # React 컴포넌트
│   ├── TodoForm.tsx              # 할일 추가 폼
│   ├── TodoList.tsx              # 할일 목록 컨테이너
│   ├── TodoItem.tsx              # 개별 할일 아이템
│   ├── TodoFilters.tsx           # 필터 버튼 그룹
│   ├── ThemeToggle.tsx           # 다크모드 토글
│   └── ErrorBanner.tsx           # 에러 표시 배너
│
├── hooks/                        # 커스텀 훅
│   ├── useTodos.ts               # 할일 CRUD + 필터링
│   └── useLocalStorage.ts        # LocalStorage 추상화
│
├── lib/                          # 유틸리티
│   ├── types.ts                  # TypeScript 타입 정의
│   ├── validation.ts             # 입력 검증 함수
│   └── utils.ts                  # 헬퍼 함수 (sanitize, generateId)
│
├── tests/                        # 테스트
│   ├── unit/                     # 단위 테스트 (Vitest)
│   │   ├── useTodos.test.ts
│   │   ├── useLocalStorage.test.ts
│   │   └── components/
│   │       ├── TodoForm.test.tsx
│   │       └── TodoItem.test.tsx
│   └── e2e/                      # E2E 테스트 (Playwright)
│       ├── todo-crud.spec.ts
│       ├── filtering.spec.ts
│       └── dark-mode.spec.ts
│
├── .specify/                     # SpecKit 문서
│   ├── memory/
│   │   └── constitution.md       # 프로젝트 헌법
│   └── scripts/
│       └── powershell/           # 워크플로우 스크립트
│
└── specs/                        # 기능 명세
    └── 001-todo-management/
        ├── spec.md               # 요구사항
        ├── plan.md               # 구현 계획
        ├── research.md           # 기술 조사
        ├── data-model.md         # 데이터 모델
        ├── contracts/            # API/컴포넌트 계약
        └── checklists/           # 검증 체크리스트
```

---

## 4. Development Workflow

### Phase 1: Setup & Planning (Complete ✅)

1. ✅ Constitution 수립
2. ✅ Feature Spec 작성
3. ✅ Clarifications 수행
4. ✅ Technical Research
5. ✅ Data Model 정의
6. ✅ Contracts 작성

### Phase 2: Implementation (Next)

우선순위 순서대로 구현합니다:

#### P1 - 기본 할일 관리 (MVP)

```bash
# 1. 타입 정의
touch lib/types.ts          # Todo, FilterType 인터페이스

# 2. 유틸리티 함수
touch lib/utils.ts          # sanitizeInput, generateId
touch lib/validation.ts     # validateCreateTodo

# 3. LocalStorage 훅
touch hooks/useLocalStorage.ts

# 4. 비즈니스 로직 훅
touch hooks/useTodos.ts     # addTodo, toggleTodo, deleteTodo

# 5. UI 컴포넌트
touch components/TodoForm.tsx
touch components/TodoItem.tsx
touch components/TodoList.tsx

# 6. 메인 페이지 통합
# app/page.tsx 수정

# 7. 테스트 작성
touch tests/unit/useTodos.test.ts
touch tests/unit/components/TodoForm.test.tsx
touch tests/e2e/todo-crud.spec.ts

# 8. 실행 및 검증
npm run dev
npm run test
npm run test:e2e
```

#### P2 - 필터링 & 반응형 디자인

```bash
# 1. 필터 컴포넌트
touch components/TodoFilters.tsx

# 2. useTodos에 필터링 로직 추가

# 3. 반응형 스타일링 (Tailwind)

# 4. 테스트
touch tests/e2e/filtering.spec.ts
```

#### P3 - 다크모드

```bash
# 1. next-themes 설치
npm install next-themes

# 2. ThemeProvider 설정 (layout.tsx)

# 3. ThemeToggle 컴포넌트
touch components/ThemeToggle.tsx

# 4. 다크모드 스타일 (globals.css)

# 5. 테스트
touch tests/e2e/dark-mode.spec.ts
```

---

## 5. Key Patterns

### Pattern 1: Custom Hook for Business Logic

**useTodos.ts**:
```typescript
import { useState, useMemo } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { Todo, FilterType, CreateTodoInput } from '@/lib/types'
import { generateId, sanitizeInput } from '@/lib/utils'
import { validateCreateTodo } from '@/lib/validation'

export function useTodos() {
  const [todos, setTodos] = useLocalStorage<Todo[]>('todos', [])
  const [filter, setFilter] = useState<FilterType>('all')
  const [error, setError] = useState<string | null>(null)

  const addTodo = (input: CreateTodoInput) => {
    const validation = validateCreateTodo(input)
    if (!validation.isValid) {
      setError(validation.errors[0])
      return
    }

    const newTodo: Todo = {
      id: generateId(),
      title: sanitizeInput(input.title),
      description: input.description ? sanitizeInput(input.description) : undefined,
      completed: false,
      createdAt: Date.now()
    }

    setTodos(prev => [newTodo, ...prev])
    setError(null)
  }

  const toggleTodo = (id: string) => {
    setTodos(prev =>
      prev.map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    )
  }

  const deleteTodo = (id: string) => {
    setTodos(prev => prev.filter(todo => todo.id !== id))
  }

  const filteredTodos = useMemo(() => {
    const sorted = [...todos].sort((a, b) => b.createdAt - a.createdAt)
    switch (filter) {
      case 'active': return sorted.filter(t => !t.completed)
      case 'completed': return sorted.filter(t => t.completed)
      default: return sorted
    }
  }, [todos, filter])

  return {
    todos,
    filter,
    filteredTodos,
    error,
    addTodo,
    toggleTodo,
    deleteTodo,
    setFilter,
    clearError: () => setError(null)
  }
}
```

---

### Pattern 2: LocalStorage Abstraction

**useLocalStorage.ts**:
```typescript
import { useState, useEffect } from 'react'

export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((val: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(initialValue)

  // 초기 로드 (클라이언트 사이드만)
  useEffect(() => {
    try {
      const item = window.localStorage.getItem(key)
      if (item) {
        setStoredValue(JSON.parse(item))
      }
    } catch (error) {
      console.error(`Error loading ${key} from localStorage`, error)
    }
  }, [key])

  // 값 설정 함수
  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)
      window.localStorage.setItem(key, JSON.stringify(valueToStore))
    } catch (error) {
      console.error(`Error saving ${key} to localStorage`, error)
      // 메모리 상태만 업데이트 (LocalStorage 실패 시)
      setStoredValue(value instanceof Function ? value(storedValue) : value)
    }
  }

  return [storedValue, setValue]
}
```

---

### Pattern 3: Accessible Component

**TodoItem.tsx**:
```typescript
import { Todo } from '@/lib/types'

interface TodoItemProps {
  todo: Todo
  onToggle: (id: string) => void
  onDelete: (id: string) => void
}

export function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  return (
    <li className="flex items-center gap-3 p-4 border-b dark:border-gray-700">
      <input
        type="checkbox"
        id={`todo-${todo.id}`}
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
        aria-label={`${todo.title} 완료 체크`}
        className="w-5 h-5"
      />
      
      <label
        htmlFor={`todo-${todo.id}`}
        className={`flex-1 cursor-pointer ${
          todo.completed ? 'line-through opacity-60' : ''
        }`}
      >
        <div className="font-medium">{todo.title}</div>
        {todo.description && (
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {todo.description}
          </div>
        )}
      </label>
      
      <button
        onClick={() => onDelete(todo.id)}
        aria-label={`${todo.title} 삭제`}
        className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
      >
        🗑
      </button>
    </li>
  )
}
```

---

### Pattern 4: Dark Mode with next-themes

**app/layout.tsx**:
```typescript
import { ThemeProvider } from 'next-themes'
import './globals.css'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
```

**components/ThemeToggle.tsx**:
```typescript
'use client'

import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  if (!mounted) return null  // SSR 방지

  return (
    <button
      onClick={() => setTheme(resolvedTheme === 'light' ? 'dark' : 'light')}
      aria-label={resolvedTheme === 'light' ? '다크 모드로 전환' : '라이트 모드로 전환'}
      className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800"
    >
      {resolvedTheme === 'light' ? '🌙' : '☀️'}
    </button>
  )
}
```

---

### Pattern 5: Test-First Development

**tests/unit/useTodos.test.ts**:
```typescript
import { renderHook, act } from '@testing-library/react'
import { useTodos } from '@/hooks/useTodos'

describe('useTodos', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  test('should add a new todo', () => {
    const { result } = renderHook(() => useTodos())

    act(() => {
      result.current.addTodo({ title: '장보기' })
    })

    expect(result.current.todos).toHaveLength(1)
    expect(result.current.todos[0].title).toBe('장보기')
    expect(result.current.todos[0].completed).toBe(false)
  })

  test('should reject empty title', () => {
    const { result } = renderHook(() => useTodos())

    act(() => {
      result.current.addTodo({ title: '' })
    })

    expect(result.current.todos).toHaveLength(0)
    expect(result.current.error).toBe('제목은 필수입니다')
  })

  test('should toggle todo completion', () => {
    const { result } = renderHook(() => useTodos())

    act(() => {
      result.current.addTodo({ title: '운동하기' })
    })

    const todoId = result.current.todos[0].id

    act(() => {
      result.current.toggleTodo(todoId)
    })

    expect(result.current.todos[0].completed).toBe(true)
  })
})
```

---

## 6. Testing Commands

### Unit & Integration Tests (Vitest)

```bash
# 모든 테스트 실행
npm run test

# Watch 모드
npm run test:watch

# 커버리지
npm run test:coverage
```

**Coverage Requirement**: 최소 80% (Constitution 원칙)

### E2E Tests (Playwright)

```bash
# 모든 브라우저
npm run test:e2e

# 특정 브라우저
npm run test:e2e -- --project=chromium

# UI 모드
npm run test:e2e -- --ui

# 디버그 모드
npm run test:e2e -- --debug
```

### Accessibility Tests

```bash
# Playwright에서 자동 접근성 검사
npm run test:e2e -- accessibility.spec.ts
```

---

## 7. Constitution Compliance

개발 시 다음 원칙을 준수해야 합니다:

### 원칙 I: TDD (NON-NEGOTIABLE)

- ✅ 테스트 먼저 작성
- ✅ 80% 이상 코드 커버리지
- ✅ CI에서 테스트 실패 시 병합 불가

### 원칙 II: Accessibility (WCAG 2.1 AA)

- ✅ 모든 상호작용 요소에 aria-label
- ✅ 키보드 탐색 지원 (Tab, Enter, Space)
- ✅ 스크린 리더 호환 (NVDA, JAWS)
- ✅ 색상 대비 4.5:1 이상

### 원칙 III: Code Quality

- ✅ TypeScript strict mode
- ✅ ESLint 경고 0개
- ✅ Prettier로 자동 포맷팅
- ✅ 컴포넌트당 200줄 이하

### 원칙 IV: Performance

- ✅ Lighthouse 90점 이상
- ✅ Core Web Vitals 기준 달성
  - LCP < 2.5초
  - FID < 100ms
  - CLS < 0.1
- ✅ React.memo로 재렌더링 최적화

### 원칙 V: Incremental Development

- ✅ P1 → P2 → P3 순서로 구현
- ✅ 각 우선순위는 독립적으로 배포 가능
- ✅ Feature flag로 미완성 기능 숨기기

---

## 8. Common Tasks

### 새 컴포넌트 추가

```bash
# 1. 컴포넌트 파일 생성
touch components/NewComponent.tsx

# 2. 테스트 파일 생성
touch tests/unit/components/NewComponent.test.tsx

# 3. 스토리북 (선택사항)
touch components/NewComponent.stories.tsx
```

### 새 훅 추가

```bash
# 1. 훅 파일 생성
touch hooks/useNewHook.ts

# 2. 테스트 파일 생성
touch tests/unit/useNewHook.test.ts
```

### 디버깅

```bash
# React DevTools 설치
# Chrome Extension: React Developer Tools

# 브라우저 콘솔에서 LocalStorage 확인
localStorage.getItem('todos')

# 모든 데이터 초기화
localStorage.clear()
```

---

## 9. Troubleshooting

### Q: LocalStorage가 작동하지 않습니다

**A**: 다음을 확인하세요:
1. 브라우저 개인정보 보호 모드가 아닌지 확인
2. 브라우저 설정에서 쿠키/LocalStorage 허용 확인
3. 콘솔에서 `localStorage.setItem('test', 'value')` 시도
4. 5MB 용량 제한 확인 (할일 100개 = ~50KB)

### Q: 다크모드가 깜빡입니다

**A**: 
- `suppressHydrationWarning` 속성을 `<html>` 태그에 추가했는지 확인
- `ThemeProvider` mounted 상태 체크 확인
- `next-themes` 문서 참고: https://github.com/pacocoursey/next-themes

### Q: 테스트에서 LocalStorage 에러 발생

**A**:
```typescript
// tests/setup.ts
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  clear: vi.fn(),
}
global.localStorage = localStorageMock as any
```

### Q: TypeScript 타입 에러

**A**:
- `npm run type-check` 실행
- VSCode에서 "TypeScript: Restart TS Server" 실행
- `tsconfig.json` strict 설정 확인

---

## 10. Resources

### Documentation

- **Next.js**: https://nextjs.org/docs
- **React**: https://react.dev
- **Tailwind CSS**: https://tailwindcss.com/docs
- **next-themes**: https://github.com/pacocoursey/next-themes
- **Vitest**: https://vitest.dev
- **Playwright**: https://playwright.dev
- **WCAG 2.1**: https://www.w3.org/WAI/WCAG21/quickref/

### Internal Docs

- **Constitution**: `.specify/memory/constitution.md`
- **Feature Spec**: `specs/001-todo-management/spec.md`
- **Research**: `specs/001-todo-management/research.md`
- **Data Model**: `specs/001-todo-management/data-model.md`
- **Contracts**: `specs/001-todo-management/contracts/`

### Design Reference

- **v0.app**: https://v0.dev
- **Shadcn UI**: https://ui.shadcn.com (참고용, 직접 구현)

---

## 11. Next Steps

### Immediate Actions

1. **환경 설정 확인**:
   ```bash
   npm run dev       # 개발 서버 실행
   npm run test      # 테스트 실행
   npm run lint      # ESLint 실행
   ```

2. **첫 번째 구현**:
   - `lib/types.ts` - Todo 인터페이스 정의
   - `lib/utils.ts` - generateId, sanitizeInput 구현
   - `hooks/useLocalStorage.ts` - LocalStorage 훅

3. **테스트 작성**:
   - `tests/unit/useLocalStorage.test.ts` 먼저 작성 (TDD)

### After P1 Complete

- `/speckit.tasks` 명령으로 작업 티켓 생성
- GitHub Issues 연동
- CI/CD 파이프라인 설정

---

**Quickstart Complete** ✅ - Ready for Implementation!

**Questions?** Constitution (`.specify/memory/constitution.md`) 참고
