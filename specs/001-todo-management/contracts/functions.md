# Todo Management Function Contracts

**Feature**: 001-todo-management  
**Date**: 2026-01-23  
**Type**: Client-Side Function Interfaces

이 문서는 할일 관리 앱의 클라이언트 사이드 함수 계약을 정의합니다. REST API가 아닌 브라우저 내 함수 호출 인터페이스입니다.

---

## Hook: `useTodos`

할일 CRUD 작업 및 필터링을 제공하는 메인 비즈니스 로직 훅입니다.

### Interface

```typescript
interface UseTodosReturn {
  // State
  todos: Todo[]
  filter: FilterType
  filteredTodos: Todo[]
  isLoading: boolean
  error: string | null
  
  // Actions
  addTodo: (input: CreateTodoInput) => void
  toggleTodo: (id: string) => void
  deleteTodo: (id: string) => void
  setFilter: (filter: FilterType) => void
  clearError: () => void
}

function useTodos(): UseTodosReturn
```

### Operations

#### 1. `addTodo`

**Purpose**: 새 할일 추가 (FR-001)

**Input**:
```typescript
interface CreateTodoInput {
  title: string
  description?: string
}
```

**Behavior**:
- 제목 validation (빈 문자열 불허)
- 고유 ID 자동 생성 (UUID v4 or timestamp)
- `createdAt` 자동 설정 (`Date.now()`)
- `completed` 기본값 `false`
- LocalStorage 자동 저장
- 입력 필드 초기화 트리거 (FR-013)

**Error Cases**:
- 제목 없음: `"제목은 필수입니다"`
- 제목 200자 초과: `"제목은 최대 200자까지 입력 가능합니다"`
- 설명 1000자 초과: `"설명은 최대 1000자까지 입력 가능합니다"`
- LocalStorage 실패: 경고 표시, 메모리 모드로 계속

**Example**:
```typescript
const { addTodo } = useTodos()

addTodo({ 
  title: '장보기', 
  description: '우유, 계란, 빵 구매' 
})
// Result: Todo with id, createdAt auto-generated
```

---

#### 2. `toggleTodo`

**Purpose**: 할일 완료 상태 토글 (FR-003)

**Input**:
```typescript
id: string  // Todo ID
```

**Behavior**:
- `completed` 상태 반전 (`true` ↔ `false`)
- LocalStorage 자동 업데이트
- 시각적 변화 적용 (line-through + opacity 0.6)
- 필터링 영향 즉시 반영

**Error Cases**:
- ID 없음: 무시 (silent fail)
- LocalStorage 실패: 메모리 상태만 업데이트

**Example**:
```typescript
const { toggleTodo } = useTodos()

toggleTodo('550e8400-e29b-41d4-a716-446655440000')
// Result: completed: false → true (or vice versa)
```

---

#### 3. `deleteTodo`

**Purpose**: 할일 영구 삭제 (FR-004)

**Input**:
```typescript
id: string  // Todo ID
```

**Behavior**:
- 배열에서 해당 할일 제거
- LocalStorage 자동 업데이트
- 복원 불가능 (실행 취소 미지원)

**Error Cases**:
- ID 없음: 무시 (silent fail)
- LocalStorage 실패: 메모리 상태만 업데이트

**Example**:
```typescript
const { deleteTodo } = useTodos()

deleteTodo('550e8400-e29b-41d4-a716-446655440000')
// Result: Todo removed from list
```

---

#### 4. `setFilter`

**Purpose**: 할일 필터 변경 (FR-005)

**Input**:
```typescript
filter: FilterType  // 'all' | 'active' | 'completed'
```

**Behavior**:
- 현재 필터 상태 변경
- `filteredTodos` 자동 재계산 (useMemo)
- LocalStorage 저장하지 않음 (세션 상태)

**Error Cases**: 없음 (TypeScript enum으로 보장)

**Example**:
```typescript
const { setFilter, filteredTodos } = useTodos()

setFilter('active')
// Result: filteredTodos = todos.filter(t => !t.completed)
```

---

### Computed Properties

#### `filteredTodos`

**Purpose**: 현재 필터에 따라 계산된 할일 목록

**Logic**:
```typescript
const filteredTodos = useMemo(() => {
  switch (filter) {
    case 'active': return todos.filter(t => !t.completed)
    case 'completed': return todos.filter(t => t.completed)
    case 'all':
    default: return todos
  }
}, [todos, filter])
```

**Sorting**: 항상 최신 생성 순 (createdAt 내림차순)

---

### State Management

**Initial State**:
```typescript
{
  todos: [],              // LocalStorage에서 로드 or 빈 배열
  filter: 'all',          // 항상 'all'로 시작
  isLoading: true,        // 초기 로드 중
  error: null             // 에러 없음
}
```

**Persistence**:
- `todos`: LocalStorage 자동 동기화
- `filter`: 세션 상태 (저장 안 함)
- `isLoading`: 클라이언트 전용
- `error`: 클라이언트 전용

---

## Hook: `useLocalStorage<T>`

제네릭 LocalStorage 관리 훅입니다.

### Interface

```typescript
function useLocalStorage<T>(
  key: string, 
  initialValue: T
): [T, (value: T | ((val: T) => T)) => void]
```

### Operations

**Read**:
- 컴포넌트 마운트 시 LocalStorage에서 읽기
- JSON parsing 시도
- 실패 시 initialValue 사용
- SSR 호환 (useEffect 내에서만 접근)

**Write**:
- State 업데이트 + LocalStorage 저장
- JSON stringify 시도
- 실패 시 console.error + 메모리만 업데이트

**Error Handling**:
- `QuotaExceededError`: 경고 표시 (FR-016)
- `SecurityError`: 경고 표시
- Parse error: initialValue 사용

**Example**:
```typescript
const [todos, setTodos] = useLocalStorage<Todo[]>('todos', [])

// Update
setTodos(prev => [...prev, newTodo])
```

---

## Hook: `useTheme` (from next-themes)

테마 관리 훅입니다 (next-themes 라이브러리 제공).

### Interface

```typescript
interface UseThemeReturn {
  theme: string | undefined       // 현재 설정된 테마
  resolvedTheme: string | undefined // 실제 적용된 테마
  setTheme: (theme: string) => void
  systemTheme: 'light' | 'dark' | undefined
}

function useTheme(): UseThemeReturn
```

### Operations

**Get Theme**:
- `theme`: 사용자가 선택한 테마 ('light' | 'dark' | 'system')
- `resolvedTheme`: 실제 적용된 테마 ('light' | 'dark')
- `systemTheme`: OS 설정

**Set Theme**:
- `setTheme('light')`: 라이트 모드
- `setTheme('dark')`: 다크 모드
- `setTheme('system')`: 시스템 설정 따름

**Persistence**: 자동 LocalStorage 저장/로드

**Example**:
```typescript
const { resolvedTheme, setTheme } = useTheme()

const toggleTheme = () => {
  setTheme(resolvedTheme === 'light' ? 'dark' : 'light')
}
```

---

## Utility Functions

### `sanitizeInput`

**Purpose**: XSS 방지를 위한 입력 정제

**Interface**:
```typescript
function sanitizeInput(input: string): string
```

**Behavior**:
- HTML 특수 문자 이스케이프
- trim() 적용

**Example**:
```typescript
sanitizeInput('<script>alert("xss")</script>')
// Result: "&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;"
```

---

### `generateId`

**Purpose**: 고유 ID 생성

**Interface**:
```typescript
function generateId(): string
```

**Implementation Options**:
1. UUID v4: `crypto.randomUUID()` (modern browsers)
2. Timestamp: `Date.now().toString() + Math.random()`

**Example**:
```typescript
const id = generateId()
// Result: "550e8400-e29b-41d4-a716-446655440000"
```

---

### `sortTodosByCreatedAt`

**Purpose**: 할일을 생성 시간순으로 정렬

**Interface**:
```typescript
function sortTodosByCreatedAt(todos: Todo[]): Todo[]
```

**Behavior**:
- 내림차순 정렬 (최신이 맨 위)
- Immutable (원본 수정 안 함)

**Example**:
```typescript
const sorted = sortTodosByCreatedAt(todos)
// Result: [newest, ..., oldest]
```

---

## Testing Contracts

각 함수는 다음 테스트 케이스를 포함해야 합니다:

### `useTodos.addTodo`
- ✅ 유효한 입력으로 할일 생성
- ✅ 제목 없을 때 에러
- ✅ 제목 200자 초과 시 에러
- ✅ 설명 1000자 초과 시 에러
- ✅ LocalStorage 저장 확인
- ✅ ID 자동 생성 확인
- ✅ createdAt 자동 설정 확인

### `useTodos.toggleTodo`
- ✅ false → true 토글
- ✅ true → false 토글
- ✅ 존재하지 않는 ID 무시
- ✅ LocalStorage 업데이트 확인

### `useTodos.deleteTodo`
- ✅ 할일 삭제
- ✅ 존재하지 않는 ID 무시
- ✅ LocalStorage 업데이트 확인

### `useTodos.setFilter`
- ✅ 'all' 필터
- ✅ 'active' 필터 (completed: false)
- ✅ 'completed' 필터 (completed: true)

### `useLocalStorage`
- ✅ 초기값 로드
- ✅ LocalStorage에서 읽기
- ✅ LocalStorage에 쓰기
- ✅ Parse 에러 처리
- ✅ QuotaExceededError 처리
- ✅ SSR 호환성

---

**Contracts Complete** ✅ - Quickstart 작성 가능
