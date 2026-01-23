# Todo Management Component Contracts

**Feature**: 001-todo-management  
**Date**: 2026-01-23  
**Type**: React Component Interfaces

이 문서는 할일 관리 앱의 React 컴포넌트 계약을 정의합니다. Props, Events, Accessibility 요구사항을 포함합니다.

---

## Component: `TodoForm`

할일 추가 폼 컴포넌트입니다 (FR-001).

### Interface

```typescript
interface TodoFormProps {
  onSubmit: (input: CreateTodoInput) => void
  className?: string
}

interface CreateTodoInput {
  title: string
  description?: string
}
```

### Props

| Name | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `onSubmit` | `(input: CreateTodoInput) => void` | ✅ | - | 할일 추가 핸들러 |
| `className` | `string` | ❌ | `''` | 추가 CSS 클래스 |

### Events

#### `onSubmit`

**Trigger**: 폼 제출 (Enter 키 또는 추가 버튼 클릭)

**Payload**:
```typescript
{
  title: string        // 1-200자
  description?: string // 0-1000자
}
```

**Validation**:
- 제목 빈 문자열 → 에러 메시지 표시
- 제목 200자 초과 → 에러 메시지 표시
- 설명 1000자 초과 → 에러 메시지 표시

**Post-Submit**:
- 입력 필드 초기화 (FR-013)
- 제목 입력 필드에 포커스

---

### Accessibility (WCAG 2.1 AA)

```typescript
// 제목 입력
<label htmlFor="todo-title">할일 제목</label>
<input
  id="todo-title"
  type="text"
  aria-label="할일 제목"
  aria-required="true"
  aria-invalid={titleError ? "true" : "false"}
  aria-describedby={titleError ? "title-error" : undefined}
  maxLength={200}
/>
{titleError && (
  <span id="title-error" role="alert">
    {titleError}
  </span>
)}

// 설명 입력
<label htmlFor="todo-description">설명 (선택사항)</label>
<textarea
  id="todo-description"
  aria-label="할일 설명"
  aria-describedby="description-hint"
  maxLength={1000}
/>
<span id="description-hint" className="sr-only">
  최대 1000자까지 입력 가능합니다
</span>

// 추가 버튼
<button
  type="submit"
  aria-label="할일 추가"
  disabled={isSubmitting}
>
  추가
</button>
```

**Keyboard Support**:
- `Enter`: 폼 제출 (textarea 내 제외)
- `Tab`: 필드 간 이동
- `Shift + Tab`: 역순 이동

**Screen Reader Announcements**:
- 할일 추가 성공: "할일이 추가되었습니다"
- Validation 에러: aria-live="polite"로 에러 메시지 읽기

---

### Visual Design

**Layout** (모바일):
```
┌─────────────────────────┐
│ [제목 입력]              │
│ [설명 입력 (선택)]       │
│          [추가 버튼]     │
└─────────────────────────┘
```

**Layout** (데스크톱):
```
┌────────────────────────────────────────┐
│ [제목 입력]  [설명 입력]  [추가 버튼]  │
└────────────────────────────────────────┘
```

**States**:
- Default: 테두리 회색
- Focus: 테두리 파란색 + outline
- Error: 테두리 빨간색 + 에러 메시지
- Disabled: 회색 처리

---

## Component: `TodoList`

할일 목록 컨테이너 컴포넌트입니다 (FR-002, FR-010).

### Interface

```typescript
interface TodoListProps {
  todos: Todo[]
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  emptyMessage?: string
  className?: string
}
```

### Props

| Name | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `todos` | `Todo[]` | ✅ | - | 표시할 할일 목록 |
| `onToggle` | `(id: string) => void` | ✅ | - | 완료 토글 핸들러 |
| `onDelete` | `(id: string) => void` | ✅ | - | 삭제 핸들러 |
| `emptyMessage` | `string` | ❌ | `'할일이 없습니다'` | 빈 목록 메시지 |
| `className` | `string` | ❌ | `''` | 추가 CSS 클래스 |

### Events

#### `onToggle`

**Trigger**: 체크박스 클릭

**Payload**: `id: string` (Todo ID)

---

#### `onDelete`

**Trigger**: 삭제 버튼 클릭

**Payload**: `id: string` (Todo ID)

---

### Accessibility

```typescript
<ul role="list" aria-label="할일 목록">
  {todos.length === 0 ? (
    <li role="status" aria-live="polite">
      {emptyMessage}
    </li>
  ) : (
    todos.map(todo => (
      <TodoItem
        key={todo.id}
        todo={todo}
        onToggle={onToggle}
        onDelete={onDelete}
      />
    ))
  )}
</ul>
```

**Screen Reader**:
- 빈 목록: "할일이 없습니다" 읽기
- 목록 업데이트: aria-live="polite"로 변경 알림

---

### Visual Design

**Layout**:
```
┌─────────────────────────────┐
│ ☐ 장보기                  🗑 │
│   우유, 계란, 빵 구매        │
├─────────────────────────────┤
│ ☑ 운동하기                🗑 │
│   (완료된 할일 스타일)       │
└─────────────────────────────┘
```

**Empty State**:
```
┌─────────────────────────────┐
│                             │
│      할일이 없습니다        │
│                             │
└─────────────────────────────┘
```

---

## Component: `TodoItem`

개별 할일 아이템 컴포넌트입니다 (FR-002, FR-003, FR-004).

### Interface

```typescript
interface TodoItemProps {
  todo: Todo
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  className?: string
}
```

### Props

| Name | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `todo` | `Todo` | ✅ | - | 할일 데이터 |
| `onToggle` | `(id: string) => void` | ✅ | - | 완료 토글 핸들러 |
| `onDelete` | `(id: string) => void` | ✅ | - | 삭제 핸들러 |
| `className` | `string` | ❌ | `''` | 추가 CSS 클래스 |

### Events

#### `onToggle`

**Trigger**: 체크박스 또는 할일 텍스트 클릭

**Payload**: `id: string`

**Visual Feedback**: 완료 시 line-through + opacity 0.6

---

#### `onDelete`

**Trigger**: 삭제 버튼 클릭

**Payload**: `id: string`

**Confirmation**: 없음 (즉시 삭제)

---

### Accessibility

```typescript
<li className="todo-item">
  {/* Checkbox */}
  <input
    type="checkbox"
    id={`todo-checkbox-${todo.id}`}
    checked={todo.completed}
    onChange={() => onToggle(todo.id)}
    aria-label={`${todo.title} 완료 체크`}
  />
  
  {/* Label */}
  <label
    htmlFor={`todo-checkbox-${todo.id}`}
    className={todo.completed ? 'line-through opacity-60' : ''}
  >
    <span className="font-medium">{todo.title}</span>
    {todo.description && (
      <span className="text-sm text-gray-600 dark:text-gray-400">
        {todo.description}
      </span>
    )}
  </label>
  
  {/* Delete Button */}
  <button
    onClick={() => onDelete(todo.id)}
    aria-label={`${todo.title} 삭제`}
    className="delete-button"
  >
    <TrashIcon aria-hidden="true" />
  </button>
</li>
```

**Keyboard Support**:
- `Space`: 체크박스 토글 (체크박스에 포커스)
- `Enter`: 체크박스 토글 또는 삭제 (버튼에 포커스)
- `Tab`: 다음 할일로 이동

**Screen Reader**:
- 완료 체크: "{제목} 완료됨"
- 완료 해제: "{제목} 완료 취소됨"
- 삭제: "{제목} 삭제됨"

---

### Visual Design

**Active State**:
```
☐ [장보기]                  [🗑]
  우유, 계란, 빵 구매
```

**Completed State**:
```
☑ 장보기                    [🗑]
  우유, 계란, 빵 구매
  (line-through + opacity 0.6)
```

**Hover**:
- 배경색 약간 어두워짐
- 삭제 버튼 강조

**Focus**:
- 체크박스/버튼에 outline 표시

---

## Component: `TodoFilters`

필터 버튼 그룹 컴포넌트입니다 (FR-005).

### Interface

```typescript
interface TodoFiltersProps {
  currentFilter: FilterType
  onFilterChange: (filter: FilterType) => void
  counts?: {
    all: number
    active: number
    completed: number
  }
  className?: string
}

type FilterType = 'all' | 'active' | 'completed'
```

### Props

| Name | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `currentFilter` | `FilterType` | ✅ | - | 현재 필터 |
| `onFilterChange` | `(filter: FilterType) => void` | ✅ | - | 필터 변경 핸들러 |
| `counts` | `{ all, active, completed }` | ❌ | - | 각 필터별 개수 |
| `className` | `string` | ❌ | `''` | 추가 CSS 클래스 |

### Events

#### `onFilterChange`

**Trigger**: 필터 버튼 클릭

**Payload**: `filter: FilterType`

**Visual Feedback**: 선택된 버튼 강조

---

### Accessibility

```typescript
<div role="group" aria-label="할일 필터">
  <button
    onClick={() => onFilterChange('all')}
    aria-pressed={currentFilter === 'all'}
    aria-label={`전체 할일 ${counts?.all || 0}개`}
  >
    전체 {counts?.all && `(${counts.all})`}
  </button>
  
  <button
    onClick={() => onFilterChange('active')}
    aria-pressed={currentFilter === 'active'}
    aria-label={`진행중인 할일 ${counts?.active || 0}개`}
  >
    진행중 {counts?.active && `(${counts.active})`}
  </button>
  
  <button
    onClick={() => onFilterChange('completed')}
    aria-pressed={currentFilter === 'completed'}
    aria-label={`완료된 할일 ${counts?.completed || 0}개`}
  >
    완료 {counts?.completed && `(${counts.completed})`}
  </button>
</div>
```

**Keyboard Support**:
- `Tab`: 버튼 간 이동
- `Enter` / `Space`: 버튼 클릭
- `Arrow Left/Right`: 버튼 간 이동 (선택사항)

**Screen Reader**:
- 필터 변경: "{필터명} 선택됨, {개수}개의 할일"

---

### Visual Design

**Layout** (모바일):
```
┌─────────────────────────┐
│ [전체] [진행중] [완료]   │
└─────────────────────────┘
```

**Layout** (데스크톱):
```
┌──────────────────────────────┐
│ [전체 (5)] [진행중 (3)] [완료 (2)] │
└──────────────────────────────┘
```

**States**:
- Active: 파란색 배경 + 흰색 텍스트
- Inactive: 회색 텍스트 + 투명 배경
- Hover: 배경색 약간 어두워짐
- Focus: outline 표시

---

## Component: `ThemeToggle`

다크모드 토글 버튼 컴포넌트입니다 (FR-007).

### Interface

```typescript
interface ThemeToggleProps {
  className?: string
}
```

### Props

| Name | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `className` | `string` | ❌ | `''` | 추가 CSS 클래스 |

### Internal State

`useTheme()` 훅에서 테마 상태 관리:

```typescript
const { resolvedTheme, setTheme } = useTheme()

const toggleTheme = () => {
  setTheme(resolvedTheme === 'light' ? 'dark' : 'light')
}
```

---

### Accessibility

```typescript
<button
  onClick={toggleTheme}
  aria-label={
    resolvedTheme === 'light' 
      ? '다크 모드로 전환' 
      : '라이트 모드로 전환'
  }
  aria-pressed={resolvedTheme === 'dark'}
>
  {resolvedTheme === 'light' ? (
    <MoonIcon aria-hidden="true" />
  ) : (
    <SunIcon aria-hidden="true" />
  )}
</button>
```

**Keyboard Support**:
- `Enter` / `Space`: 테마 토글

**Screen Reader**:
- 토글 시: "다크 모드로 전환됨" 또는 "라이트 모드로 전환됨"

---

### Visual Design

**Light Mode Button**:
```
[🌙]  (달 아이콘)
```

**Dark Mode Button**:
```
[☀️]  (태양 아이콘)
```

**Animation**:
- 아이콘 fade-in/out 전환 (300ms)
- 배경색 smooth transition

---

## Component: `ErrorBanner`

LocalStorage 실패 경고 배너 컴포넌트입니다 (FR-016).

### Interface

```typescript
interface ErrorBannerProps {
  message: string
  onDismiss?: () => void
  type?: 'error' | 'warning' | 'info'
  className?: string
}
```

### Props

| Name | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `message` | `string` | ✅ | - | 에러 메시지 |
| `onDismiss` | `() => void` | ❌ | - | 닫기 핸들러 |
| `type` | `'error' \| 'warning' \| 'info'` | ❌ | `'error'` | 배너 타입 |
| `className` | `string` | ❌ | `''` | 추가 CSS 클래스 |

---

### Accessibility

```typescript
<div
  role="alert"
  aria-live="assertive"
  className={`error-banner ${type}`}
>
  <span>{message}</span>
  {onDismiss && (
    <button
      onClick={onDismiss}
      aria-label="알림 닫기"
    >
      ✕
    </button>
  )}
</div>
```

**Screen Reader**:
- 배너 표시 시 즉시 메시지 읽기 (aria-live="assertive")

---

### Visual Design

**Warning Banner** (LocalStorage 실패):
```
┌─────────────────────────────────────────┐
│ ⚠️  저장 기능을 사용할 수 없습니다.     │
│     데이터는 현재 세션에만 유지됩니다.   │
│                                    [✕]  │
└─────────────────────────────────────────┘
```

**Colors**:
- Error: 빨간색 배경
- Warning: 노란색 배경
- Info: 파란색 배경

---

## Component Hierarchy

```
App (page.tsx)
├── ThemeToggle
├── ErrorBanner (조건부)
├── TodoForm
├── TodoFilters
└── TodoList
    └── TodoItem (multiple)
```

---

## Responsive Design

### Breakpoints

```typescript
// Tailwind breakpoints
sm: 640px   // 모바일
md: 768px   // 태블릿
lg: 1024px  // 데스크톱
xl: 1280px  // 큰 데스크톱
```

### Layout Changes

**모바일 (< 768px)**:
- 1 컬럼 레이아웃
- TodoForm: 세로 배치
- TodoFilters: 전체 너비 버튼

**데스크톱 (≥ 768px)**:
- TodoForm: 가로 배치
- TodoFilters: 인라인 버튼 그룹
- 최대 너비 600px (중앙 정렬)

---

## Testing Contracts

각 컴포넌트는 다음 테스트 케이스를 포함해야 합니다:

### TodoForm
- ✅ 제목 입력 렌더링
- ✅ 설명 입력 렌더링
- ✅ 유효한 입력으로 onSubmit 호출
- ✅ 빈 제목 시 에러 표시
- ✅ 제출 후 필드 초기화
- ✅ Enter 키로 제출

### TodoList
- ✅ 할일 목록 렌더링
- ✅ 빈 목록 메시지 렌더링
- ✅ onToggle 이벤트 전파
- ✅ onDelete 이벤트 전파

### TodoItem
- ✅ 제목과 설명 표시
- ✅ 체크박스 상태 반영
- ✅ 완료 시 line-through 적용
- ✅ 삭제 버튼 클릭 이벤트
- ✅ 체크박스 클릭 이벤트

### TodoFilters
- ✅ 3개 필터 버튼 렌더링
- ✅ 현재 필터 강조
- ✅ 필터 변경 이벤트
- ✅ 개수 표시 (선택사항)

### ThemeToggle
- ✅ 라이트/다크 모드 아이콘 전환
- ✅ 테마 토글 이벤트
- ✅ aria-label 업데이트

### ErrorBanner
- ✅ 메시지 표시
- ✅ 닫기 버튼 (선택사항)
- ✅ aria-live 속성

---

**Contracts Complete** ✅ - Quickstart 작성 가능
