# Implementation Plan: Todo Management Application

**Branch**: `001-todo-management` | **Date**: 2026-01-23 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-todo-management/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

할일 목록 웹 애플리케이션 구현 - 사용자가 할일을 추가, 완료, 삭제하고 필터링할 수 있는 반응형 Next.js 앱입니다. 로컬 스토리지를 통한 데이터 지속성, 다크모드 지원, WCAG AA 접근성 준수를 포함합니다. TDD 방식으로 Vitest(단위/통합) 및 Playwright(E2E)를 사용하여 80% 이상의 테스트 커버리지를 달성합니다.

## Technical Context

**Language/Version**: TypeScript 5+ / JavaScript ES2022  
**Primary Dependencies**: Next.js 16 (App Router), React 19, Tailwind CSS 4, next-themes 0.3+  
**Storage**: Browser LocalStorage API (no server/database)  
**Testing**: Vitest 4 (unit/integration), React Testing Library, Playwright 1.57+ (E2E)  
**Target Platform**: Modern browsers (Chrome, Firefox, Safari, Edge latest), responsive 320px-1920px+
**Project Type**: Web (single-page application with Next.js App Router)  
**Performance Goals**: Lighthouse 90+, LCP <2.5s, FID <100ms, CLS <0.1, 60 FPS animations  
**Constraints**: Offline-capable, 로컬 스토리지만 사용 (5MB 제한), 완전한 클라이언트 사이드 앱  
**Scale/Scope**: ~10-20 components, ~500개 할일 지원, 단일 페이지 앱, 서버 없음

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### I. 테스트 우선 개발 (NON-NEGOTIABLE)
- ✅ **PASS**: Spec에 25개 Acceptance Scenarios (GWT 형식), 각 User Story에 Independent Test 정의
- ✅ **PASS**: SC-009 테스트 커버리지 80% 이상 명시, Vitest + Playwright 조합
- ✅ **PASS**: Testing stack 정의됨 (Vitest, RTL, Playwright)
- **Action**: Phase 1에서 각 컴포넌트/훅에 대한 테스트 파일 생성, TDD 사이클 준수 필수

### II. 사용자 중심 접근성
- ✅ **PASS**: SC-005 키보드 내비게이션 요구사항, SC-006 WCAG 2.1 AA 색상 대비
- ✅ **PASS**: SC-007 터치 타겟 44x44px, Non-Functional Requirements에 접근성 명시
- ✅ **PASS**: Clarifications에서 완료된 할일 시각화 (취소선 + opacity 0.6) - 색상에만 의존하지 않음
- **Action**: RTL 테스트에서 getByRole, getByLabelText 우선 사용, ARIA 속성 구현

### III. 코드 품질과 일관성
- ✅ **PASS**: TypeScript strict 모드 사용 (tsconfig.json 확인 필요)
- ✅ **PASS**: ESLint, Prettier 포함 (package.json에 존재)
- ✅ **PASS**: 컴포넌트 100줄 제한 원칙 - 커스텀 훅으로 로직 분리 계획
- **Action**: JSDoc 주석 작성, 컴포넌트 단일 책임 원칙 준수 검증

### IV. 성능 최적화
- ✅ **PASS**: SC-002 Lighthouse 90+ 점수, SC-003 Core Web Vitals 기준 충족
- ✅ **PASS**: SC-004 100개 할일에서 1초 내 반응 요구사항
- ✅ **PASS**: SC-008 로컬 스토리지 50ms 이내 처리
- **Action**: React.memo, useMemo, useCallback 적절히 사용, Next.js Image (이 프로젝트에서는 불필요)

### V. 점진적 기능 개발
- ✅ **PASS**: 5개 User Stories with P1/P2/P3 우선순위
- ✅ **PASS**: P1 스토리 (기본 관리 + 로컬 저장)만으로 MVP 구성 가능
- ✅ **PASS**: 각 Story 독립적으로 테스트/배포 가능
- **Action**: Phase 2 Tasks에서 User Story별로 Task 분리

**Overall Status**: ✅ **PASS** - 모든 Constitution 원칙 충족. Phase 0 Research 진행 가능.

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
app/
├── page.tsx                 # Main todo management page
├── layout.tsx               # Root layout with ThemeProvider
├── globals.css              # Tailwind CSS global styles
└── favicon.ico

components/
├── TodoList.tsx             # Main todo list container
├── TodoItem.tsx             # Individual todo item display
├── TodoForm.tsx             # Add new todo form
├── TodoFilters.tsx          # Filter buttons (All/Active/Completed)
├── ThemeToggle.tsx          # Dark/Light mode toggle button
└── ErrorMessage.tsx         # Error message display

hooks/
├── useTodos.ts              # Todo CRUD operations + localStorage sync
├── useLocalStorage.ts       # Generic localStorage hook with error handling
└── useMediaQuery.ts         # Responsive breakpoint detection (optional)

lib/
├── types.ts                 # TypeScript types (Todo, Filter, Theme)
├── constants.ts             # Constants (STORAGE_KEYS, FILTERS, etc.)
└── utils.ts                 # Utility functions (sanitizeInput, formatDate)

tests/
├── unit/
│   ├── hooks/
│   │   ├── useTodos.test.ts
│   │   └── useLocalStorage.test.ts
│   ├── components/
│   │   ├── TodoList.test.tsx
│   │   ├── TodoItem.test.tsx
│   │   ├── TodoForm.test.tsx
│   │   └── TodoFilters.test.tsx
│   └── lib/
│       └── utils.test.ts
├── integration/
│   └── todo-management.test.tsx    # Full user flow tests
└── e2e/
    ├── todo-crud.spec.ts            # E2E: Create, Read, Update, Delete
    ├── filtering.spec.ts            # E2E: Filter functionality
    ├── persistence.spec.ts          # E2E: LocalStorage persistence
    ├── dark-mode.spec.ts            # E2E: Theme toggle
    └── responsive.spec.ts           # E2E: Responsive design

public/
└── (assets if needed)
```

**Structure Decision**: Next.js App Router 단일 페이지 애플리케이션 구조 사용. `app/` 디렉토리에 라우트, `components/`에 재사용 가능 컴포넌트, `hooks/`에 비즈니스 로직, `lib/`에 유틸리티 분리. 테스트는 `tests/` 디렉토리에 unit/integration/e2e로 계층화.

## Complexity Tracking

**No Constitution violations** - 모든 원칙 준수. 추가 정당화 불필요.

---

## Phase 0: Research & Technical Decisions

✅ **Complete** - See [research.md](research.md)

**Key Decisions**:
1. Next.js App Router (RSC + client components 혼합)
2. next-themes 라이브러리로 다크모드 구현
3. useLocalStorage 커스텀 훅 패턴
4. React Hooks 기반 상태 관리 (Redux 불필요)
5. Vitest + Playwright 테스트 전략
6. ARIA 패턴으로 접근성 구현
7. React.memo 최적화 전략
8. Tailwind + v0.app 디자인 시스템

**All NEEDS CLARIFICATION resolved** ✅

---

## Phase 1: Design & Contracts

✅ **Complete** - See below sections

### Data Model

✅ **Complete** - See [data-model.md](data-model.md)

**Entities**:
- `Todo`: id, title, description?, completed, createdAt
- `FilterType`: 'all' | 'active' | 'completed'
- `ThemeMode`: 'light' | 'dark' | 'system'

**Storage**:
- LocalStorage key: `'todos'`
- JSON serialization with validation
- XSS sanitization on input

### Contracts

✅ **Complete** - See [contracts/](contracts/)

**Function Contracts**: [functions.md](contracts/functions.md)
- `useTodos`: CRUD + filtering hook
- `useLocalStorage<T>`: Generic storage hook
- `useTheme`: Theme management (next-themes)
- Utility functions: sanitizeInput, generateId, sortTodosByCreatedAt

**Component Contracts**: [components.md](contracts/components.md)
- `TodoForm`: 할일 추가 폼 (props, events, ARIA)
- `TodoList`: 할일 목록 컨테이너
- `TodoItem`: 개별 할일 아이템
- `TodoFilters`: 필터 버튼 그룹
- `ThemeToggle`: 다크모드 토글
- `ErrorBanner`: LocalStorage 실패 경고

### Developer Onboarding

✅ **Complete** - See [quickstart.md](quickstart.md)

**Contents**:
- Setup instructions (Node.js, npm, branch)
- Architecture overview (tech stack, patterns)
- Project structure walkthrough
- Key development patterns (5 examples with code)
- Testing commands (Vitest, Playwright)
- Constitution compliance checklist
- Common tasks & troubleshooting
- Resource links

### Agent Context

✅ **Complete** - Agent context file updated

**File**: `.github/agents/copilot-instructions.md`
**Added**:
- Language: TypeScript 5+ / JavaScript ES2022
- Framework: Next.js 16 (App Router), React 19, Tailwind CSS 4, next-themes 0.3+
- Database: Browser LocalStorage API (no server/database)

---

## Constitution Check (Post-Design)

*Re-evaluate after Phase 1 Design complete*

### I. 테스트 우선 개발 (NON-NEGOTIABLE)
- ✅ **PASS**: contracts/에 각 함수/컴포넌트별 테스트 요구사항 명시
- ✅ **PASS**: quickstart.md에 TDD 워크플로우 (Pattern 5) 정의
- ✅ **PASS**: useTodos 훅 테스트 예제 포함 (3개 테스트 케이스)
- **Ready**: 구현 시 테스트 먼저 작성 가능

### II. 사용자 중심 접근성
- ✅ **PASS**: components.md에 모든 컴포넌트 ARIA 속성 명시
- ✅ **PASS**: TodoItem, TodoForm, TodoFilters 키보드 지원 정의
- ✅ **PASS**: Screen Reader announcements 명시
- **Ready**: 접근성 구현 가이드 완료

### III. 코드 품질과 일관성
- ✅ **PASS**: TypeScript interfaces 전체 정의 (data-model.md)
- ✅ **PASS**: 컴포넌트 단일 책임 원칙 (각 컴포넌트 명확한 역할)
- ✅ **PASS**: 비즈니스 로직 훅으로 분리 (useTodos, useLocalStorage)
- **Ready**: 코드 품질 기준 명확

### IV. 성능 최적화
- ✅ **PASS**: research.md에 React.memo 전략 정의
- ✅ **PASS**: useMemo로 filteredTodos 최적화 계획
- ✅ **PASS**: quickstart.md에 Core Web Vitals 기준 재명시
- **Ready**: 성능 최적화 패턴 준비됨

### V. 점진적 기능 개발
- ✅ **PASS**: quickstart.md Phase 2에 P1→P2→P3 구현 순서 정의
- ✅ **PASS**: 각 우선순위별 파일 생성 순서 명시
- ✅ **PASS**: MVP (P1) 독립 배포 가능
- **Ready**: 구현 로드맵 명확

**Overall Status**: ✅ **PASS** - 구현 준비 완료. Phase 2 (tasks.md 생성)로 진행 가능.

---

## Summary

### Phase 0 (Research) ✅
- ✅ research.md 생성 (8개 기술 결정)
- ✅ 모든 NEEDS CLARIFICATION 해결
- ✅ Context7 문서 참고하여 best practices 확인

### Phase 1 (Design & Contracts) ✅
- ✅ data-model.md 생성 (3개 엔티티, TypeScript 인터페이스)
- ✅ contracts/functions.md 생성 (3개 훅 + 3개 유틸리티)
- ✅ contracts/components.md 생성 (6개 컴포넌트, ARIA 명세)
- ✅ quickstart.md 생성 (개발자 온보딩 가이드)
- ✅ Agent context 업데이트 (copilot-instructions.md)
- ✅ Constitution Check 재검증 (모든 원칙 PASS)

### Deliverables

| Artifact | Status | Location |
|----------|--------|----------|
| Implementation Plan | ✅ Complete | [plan.md](plan.md) |
| Research Findings | ✅ Complete | [research.md](research.md) |
| Data Model | ✅ Complete | [data-model.md](data-model.md) |
| Function Contracts | ✅ Complete | [contracts/functions.md](contracts/functions.md) |
| Component Contracts | ✅ Complete | [contracts/components.md](contracts/components.md) |
| Developer Quickstart | ✅ Complete | [quickstart.md](quickstart.md) |
| Agent Context | ✅ Updated | `.github/agents/copilot-instructions.md` |

### Next Command

```bash
/speckit.tasks
```

**Purpose**: 
- Phase 2에서 User Stories를 개발 작업 티켓으로 변환
- GitHub Issues 생성 (선택사항)
- 구현 시작

---

**Implementation Plan Complete** ✅

**Branch**: `001-todo-management`  
**Commit Message**: `docs: Add implementation plan for todo management feature`

이제 구현을 시작할 수 있습니다. `/speckit.tasks` 명령으로 작업 티켓을 생성하세요.
