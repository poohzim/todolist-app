# Data Model: Todo Management Application

**Feature**: 001-todo-management  
**Date**: 2026-01-23  
**Input**: spec.md Key Entities + research.md

## Core Entities

### 1. Todo

할일 항목을 나타내는 핵심 엔티티입니다.

**Attributes**:
- `id: string` - 고유 식별자 (UUID v4 or timestamp-based)
  - 생성 시 자동 생성
  - 변경 불가 (immutable)
  - 예: `"550e8400-e29b-41d4-a716-446655440000"` 또는 `"1706025600000"`

- `title: string` - 할일 제목 (필수)
  - 최소 길이: 1자
  - 최대 길이: 200자
  - Validation: 빈 문자열 불허, trim 처리
  - XSS 방지: HTML 이스케이프 처리
  - 예: `"장보기"`, `"프로젝트 마감일 확인"`

- `description?: string` - 할일 설명 (선택)
  - 최대 길이: 1000자
  - Null/Undefined 허용
  - 빈 문자열과 undefined는 동일하게 처리
  - XSS 방지: HTML 이스케이프 처리
  - 예: `"우유, 계란, 빵 구매"`, `undefined`

- `completed: boolean` - 완료 상태
  - Default: `false` (생성 시)
  - 토글 가능
  - 예: `true`, `false`

- `createdAt: number` - 생성 시간 (Unix timestamp, milliseconds)
  - 생성 시 자동 설정 (`Date.now()`)
  - 변경 불가 (immutable)
  - 정렬 기준: 최신순 (내림차순)
  - 예: `1706025600000` (2026-01-23T12:00:00.000Z)

**TypeScript Interface**:
```typescript
export interface Todo {
  id: string
  title: string
  description?: string
  completed: boolean
  createdAt: number
}

// Create Todo input (without auto-generated fields)
export interface CreateTodoInput {
  title: string
  description?: string
}

// Update Todo input (partial update)
export interface UpdateTodoInput {
  id: string
  completed?: boolean
  // Note: title/description 수정은 Out of Scope
}
```

**Relationships**:
- 독립적인 엔티티 (관계 없음)
- 필터와의 관계는 클라이언트 사이드 computed property

**State Transitions**:
```
[Created] --toggle--> [Completed]
    ^                      |
    |--------toggle--------|
    
[Created] --delete--> [Deleted]
[Completed] --delete--> [Deleted]
```

**Business Rules**:
- 제목이 비어있으면 생성/업데이트 불가 (FR-012)
- 완료된 할일도 삭제 가능 (FR-004)
- 생성 후 제목/설명 수정 불가 (Out of Scope - 이번 버전)
- 할일은 최신 생성 순으로 정렬 (FR-015, Clarifications)

---

### 2. Filter

현재 활성화된 필터 상태를 나타내는 값 타입입니다.

**Values**:
- `'all'` - 모든 할일 표시 (진행중 + 완료)
- `'active'` - 진행중인 할일만 표시 (completed: false)
- `'completed'` - 완료된 할일만 표시 (completed: true)

**TypeScript Type**:
```typescript
export type FilterType = 'all' | 'active' | 'completed'

export const FILTERS: Record<FilterType, string> = {
  all: '전체',
  active: '진행중',
  completed: '완료'
} as const
```

**Default Value**: `'all'`

**Filtering Logic**:
```typescript
function filterTodos(todos: Todo[], filter: FilterType): Todo[] {
  switch (filter) {
    case 'active':
      return todos.filter(todo => !todo.completed)
    case 'completed':
      return todos.filter(todo => todo.completed)
    case 'all':
    default:
      return todos
  }
}
```

**Persistence**: 
- 로컬 스토리지에 저장하지 않음 (세션 상태)
- 페이지 새로고침 시 'all'로 초기화

---

### 3. Theme

사용자 테마 설정을 나타냅니다.

**Values**:
- `'light'` - 라이트 모드
- `'dark'` - 다크 모드
- `'system'` - 시스템 설정 따름 (prefers-color-scheme)

**TypeScript Type**:
```typescript
export type ThemeMode = 'light' | 'dark' | 'system'
```

**Default Value**: `'system'` (사용자 OS 설정 감지)

**Resolved Theme**:
- `system` 선택 시 실제 적용되는 테마는 OS 설정에 따라 `light` 또는 `dark`
- `next-themes`의 `resolvedTheme` 속성으로 확인

**Persistence**: 
- 로컬 스토리지에 자동 저장 (next-themes가 처리)
- Key: `'theme'` (next-themes default)
- 페이지 새로고침 시 유지 (FR-009)

---

## Storage Schema

### LocalStorage Keys

```typescript
export const STORAGE_KEYS = {
  TODOS: 'todos',           // Todo[] 배열 저장
  THEME: 'theme',           // ThemeMode 저장 (next-themes 자동 처리)
} as const
```

### Todos Storage Format

```json
{
  "todos": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "장보기",
      "description": "우유, 계란, 빵 구매",
      "completed": false,
      "createdAt": 1706025600000
    },
    {
      "id": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
      "title": "회의 참석",
      "completed": true,
      "createdAt": 1706022000000
    }
  ]
}
```

**Storage Constraints**:
- 최대 크기: 5MB (브라우저 제한)
- 예상 크기: ~500 할일 × ~500 bytes = ~250KB (여유 있음)
- Encoding: UTF-8 JSON

---

## Validation Rules

### Todo Creation

```typescript
function validateCreateTodo(input: CreateTodoInput): ValidationResult {
  const errors: string[] = []
  
  // Title validation (FR-012)
  if (!input.title || input.title.trim().length === 0) {
    errors.push('제목은 필수입니다')
  }
  if (input.title.length > 200) {
    errors.push('제목은 최대 200자까지 입력 가능합니다')
  }
  
  // Description validation
  if (input.description && input.description.length > 1000) {
    errors.push('설명은 최대 1000자까지 입력 가능합니다')
  }
  
  return {
    valid: errors.length === 0,
    errors
  }
}
```

### Data Sanitization

```typescript
// XSS 방지 (Security 요구사항)
function sanitizeInput(input: string): string {
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .trim()
}
```

---

## Edge Cases

### 1. 긴 제목 처리 (Edge Case from spec)
- 200자 이상 입력 시 Validation 에러 표시
- UI에서는 말줄임표(...) 적용 + 호버 시 툴팁으로 전체 텍스트 표시

### 2. LocalStorage 실패 (FR-016, Clarifications)
- `QuotaExceededError`: 경고 표시, 메모리 전용 모드 전환
- 브라우저 미지원: 경고 표시, 메모리 전용 모드
- 세션 동안 데이터 유지, 새로고침 시 손실 경고

### 3. 대량 데이터 (SC-004)
- 100개 할일 테스트 케이스 필수
- 정렬/필터링 성능: 1초 이내 (useMemo 최적화)
- 가상화는 500개 이하에서 불필요

### 4. 동시성 (Assumptions)
- 여러 탭 동기화 미지원 (현재 버전)
- 단일 탭 사용 가정

---

## Implementation Guidelines

1. **Type Safety**: 모든 데이터는 TypeScript interface 준수
2. **Immutability**: Todo 생성 후 id, createdAt 변경 불가
3. **Validation**: 클라이언트 사이드 validation 철저히
4. **Error Handling**: LocalStorage 접근 시 항상 try-catch
5. **Performance**: 배열 조작 시 불변성 유지 (spread, filter, map)
6. **Testing**: 각 validation 규칙에 대한 unit test 작성

---

**Data Model Complete** ✅ - Contracts & Quickstart 진행 가능
