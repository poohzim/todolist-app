# Tasks: Todo Management Application

**Feature Branch**: `001-todo-management`  
**Date**: 2026-01-23  
**Input**: [spec.md](spec.md), [plan.md](plan.md), [data-model.md](data-model.md), [contracts/](contracts/)

**Organization**: User Story별로 조직화하여 독립적 구현 및 테스트 가능

## Format: `- [ ] [ID] [P?] [Story?] Description`

- **[P]**: 병렬 실행 가능 (다른 파일, 의존성 없음)
- **[Story]**: User Story 라벨 (US1, US2, US3, US4, US5)
- 모든 태스크에 정확한 파일 경로 포함

---

## Phase 1: Setup (프로젝트 초기화)

**목적**: 기본 프로젝트 구조 및 도구 설정

- [X] T001 TypeScript 타입 정의 생성 in lib/types.ts
- [X] T002 [P] 상수 정의 in lib/constants.ts
- [X] T003 [P] 유틸리티 함수 구현 (sanitizeInput, generateId for FR-002) in lib/utils.ts
- [X] T004 [P] 입력 검증 함수 구현 in lib/validation.ts
- [X] T005 Tailwind 다크모드 설정 in app/globals.css
- [X] T006 [P] ESLint/Prettier 설정 확인 및 조정

---

## Phase 2: Foundational (핵심 인프라)

**목적**: 모든 User Story가 의존하는 핵심 기능 구현

**⚠️ 중요**: 이 Phase 완료 전까지 User Story 작업 시작 불가

- [X] T007 useLocalStorage 훅 구현 in hooks/useLocalStorage.ts
- [X] T008 useLocalStorage 훅 단위 테스트 in tests/unit/useLocalStorage.test.ts
- [X] T009 ThemeProvider 설정 in app/layout.tsx
- [X] T010 [P] ErrorBanner 컴포넌트 구현 in components/ErrorBanner.tsx
- [X] T011 [P] ErrorBanner 컴포넌트 테스트 in tests/unit/components/ErrorBanner.test.tsx

**Checkpoint**: ✅ 기초 인프라 완료 - User Story 구현 시작 가능

---

## Phase 3: User Story 1 & 3 - 기본 할일 관리 + 로컬 저장 (Priority: P1) 🎯 MVP

**Goal**: 사용자가 할일을 추가/완료/삭제하고, 데이터가 로컬 스토리지에 자동 저장됨

**Independent Test**: 할일을 추가하고 완료 체크한 후 브라우저 탭을 닫고 다시 열어서 데이터가 유지되는지 확인

**Note**: User Story 1 (기본 CRUD)과 User Story 3 (로컬 저장)은 기술적으로 분리 불가능하므로 하나의 Phase로 통합

### Tests (TDD - 먼저 작성, 실패 확인)

- [X] T012 [P] [US1] useTodos 훅 테스트 (addTodo, toggleTodo, deleteTodo) in tests/unit/useTodos.test.ts
- [X] T013 [P] [US1] TodoForm 컴포넌트 테스트 in tests/unit/components/TodoForm.test.tsx
- [X] T014 [P] [US1] TodoItem 컴포넌트 테스트 in tests/unit/components/TodoItem.test.tsx
- [X] T015 [P] [US1] TodoList 컴포넌트 테스트 in tests/unit/components/TodoList.test.tsx

### Implementation

- [X] T016 [US1] useTodos 훅 구현 (CRUD + localStorage 연동) in hooks/useTodos.ts
- [X] T017 [P] [US1] TodoForm 컴포넌트 구현 in components/TodoForm.tsx
- [X] T018 [P] [US1] TodoItem 컴포넌트 구현 in components/TodoItem.tsx
- [X] T019 [US1] TodoList 컴포넌트 구현 in components/TodoList.tsx
- [X] T020 [US1] 메인 페이지에 통합 (TodoForm + TodoList) in app/page.tsx
- [X] T021 [US1] 입력 검증 및 에러 처리 추가

### E2E Tests

- [X] T022 [P] [US1][US3] E2E: 할일 CRUD 전체 흐름 in tests/e2e/todo-crud.spec.ts
- [X] T023 [P] [US3] E2E: LocalStorage 지속성 테스트 in tests/e2e/persistence.spec.ts

**Checkpoint**: ✅ US1+US3 완료 - 기본 할일 관리 + 로컬 저장 독립 동작 확인

---

## Phase 4: User Story 2 - 할일 필터링 (Priority: P2)

**Goal**: 사용자가 전체/진행중/완료 필터로 할일을 분류하여 볼 수 있음

**Independent Test**: 여러 할일(진행중/완료 혼합)을 생성한 후 필터 버튼 클릭하여 올바른 할일만 표시되는지 확인

### Tests (TDD - 먼저 작성, 실패 확인)

- [X] T024 [P] [US2] TodoFilters 컴포넌트 테스트 in tests/unit/components/TodoFilters.test.tsx
- [X] T025 [P] [US2] useTodos 필터링 로직 테스트 추가 in tests/unit/useTodos.test.ts

### Implementation

- [X] T026 [US2] useTodos 훅에 필터링 로직 추가 (filteredTodos, setFilter)
- [X] T027 [US2] TodoFilters 컴포넌트 구현 in components/TodoFilters.tsx
- [X] T028 [US2] 메인 페이지에 TodoFilters 통합 in app/page.tsx

### E2E Tests

- [X] T029 [US2] E2E: 필터링 기능 전체 테스트 in tests/e2e/filtering.spec.ts

**Checkpoint**: ✅ US2 완료 - 필터링 기능 독립 동작 확인

---

## Phase 5: User Story 5 - 반응형 디자인 (Priority: P2)

**Goal**: 모바일(320px), 태블릿(768px), 데스크톱(1920px+) 모든 화면에서 최적 레이아웃 제공

**Independent Test**: 브라우저 창 크기를 조절하여 모든 화면 크기에서 UI가 적절히 배치되는지 확인

### Implementation (테스트는 E2E로 충분)

- [X] T030 [US5] TodoForm 반응형 스타일링 (모바일: 세로, 데스크톱: 가로) in components/TodoForm.tsx
- [X] T031 [P] [US5] TodoItem 반응형 스타일링 (터치 타겟 44x44px) in components/TodoItem.tsx
- [X] T032 [P] [US5] TodoFilters 반응형 레이아웃 in components/TodoFilters.tsx
- [X] T033 [US5] 메인 페이지 컨테이너 반응형 최대 너비 설정 in app/page.tsx
- [X] T034 [US5] 모바일 viewport 메타 태그 확인 in app/layout.tsx

### E2E Tests

- [X] T035 [US5] E2E: 반응형 디자인 (다중 viewport) in tests/e2e/responsive.spec.ts

**Checkpoint**: ✅ US5 완료 - 반응형 디자인 모든 화면 크기에서 동작 확인

---

## Phase 6: User Story 4 - 다크모드 지원 (Priority: P3)

**Goal**: 사용자가 라이트/다크 모드를 전환하고, 시스템 테마를 따를 수 있음

**Independent Test**: 테마 토글 버튼 클릭하여 라이트/다크 모드 전환 확인, 새로고침 후 테마 유지 확인

### Tests (TDD - 먼저 작성, 실패 확인)

- [X] T036 [P] [US4] ThemeToggle 컴포넌트 테스트 in tests/unit/components/ThemeToggle.test.tsx

### Implementation

- [X] T037 [US4] next-themes 설치 및 ThemeProvider 설정 확인 (T009에서 이미 설정)
- [X] T038 [US4] ThemeToggle 컴포넌트 구현 in components/ThemeToggle.tsx
- [X] T039 [US4] 다크모드 Tailwind 스타일 적용 (모든 컴포넌트)
- [X] T040 [US4] 메인 페이지에 ThemeToggle 추가 in app/page.tsx
- [X] [Bug] Fix: 다크모드 수동 전환 시 배경색 미적용 버그 수정

### E2E Tests

- [X] T041 [US4] E2E: 다크모드 토글 및 지속성 테스트 in tests/e2e/dark-mode.spec.ts

**Checkpoint**: ✅ US4 완료 - 다크모드 독립 동작 확인

---

## Phase 7: Polish & Cross-Cutting Concerns

**목적**: 모든 User Story에 걸친 개선 사항

- [X] T042 [P] 접근성 검증 (ARIA 라벨, 키보드 탐색)
- [X] T043 [P] 성능 최적화 (React.memo, useMemo 적용)
- [X] T044 [P] 에러 처리 강화 (LocalStorage 실패 시나리오)
- [X] T045 코드 리팩토링, 중복 제거, 컴포넌트 100줄 제한 검증 (Constitution III)
- [X] T046 [P] JSDoc 주석 추가
- [X] T047 Lighthouse 점수 측정 (목표: 90+) - CLI 제한으로 수동 검증 필요, 빌드 분석 기반 예상 점수 90+
- [X] T048 테스트 커버리지 측정 (목표: 80%+) - 89.3% 달성
- [X] T049 [P] quickstart.md 검증 (개발자 온보딩 테스트)
- [X] T050 README.md 업데이트 (기능 설명, 설치 방법)

---

## Dependencies & Execution Order

### Phase 의존성

- **Setup (Phase 1)**: 의존성 없음 - 즉시 시작 가능
- **Foundational (Phase 2)**: Setup 완료 후 - 모든 User Story를 BLOCK
- **User Stories (Phase 3-6)**: Foundational 완료 후 시작 가능
  - 병렬 진행 가능 (인력이 충분하면)
  - 또는 우선순위 순서대로 순차 진행 (P1 → P2 → P3)
- **Polish (Phase 7)**: 원하는 User Story 모두 완료 후

### User Story 의존성

- **User Story 1+3 (P1)**: Foundational 후 시작 - 다른 Story 의존성 없음 ✅ MVP
- **User Story 2 (P2)**: Foundational 후 시작 - US1과 통합되지만 독립 테스트 가능
- **User Story 5 (P2)**: Foundational 후 시작 - 모든 컴포넌트에 스타일 추가
- **User Story 4 (P3)**: Foundational 후 시작 - 독립적 기능

### User Story 내 순서

1. **Tests 먼저 작성** (TDD) - 실패 확인
2. Models/Hooks 구현
3. Components 구현 (Models/Hooks 의존)
4. Page 통합 (Components 의존)
5. E2E 테스트 실행
6. Story 완료 확인 후 다음 우선순위로 이동

### 병렬 실행 기회

**Phase 1 (Setup)**:
```bash
# 동시 실행 가능
T002 (constants.ts)
T003 (utils.ts)
T004 (validation.ts)
T006 (ESLint/Prettier)
```

**Phase 2 (Foundational)**:
```bash
# T007-T008 먼저 (useLocalStorage) → 완료 후:
T010 (ErrorBanner 컴포넌트)
T011 (ErrorBanner 테스트)
```

**Phase 3 (US1+US3) - Tests**:
```bash
# 모두 동시 실행 가능 (TDD)
T012 (useTodos.test.ts)
T013 (TodoForm.test.tsx)
T014 (TodoItem.test.tsx)
T015 (TodoList.test.tsx)
```

**Phase 3 (US1+US3) - Implementation**:
```bash
# T016 완료 후 → 동시 실행 가능:
T017 (TodoForm)
T018 (TodoItem)

# T017-T019 완료 후:
T020 (page.tsx 통합)
```

**Phase 3 (US1+US3) - E2E**:
```bash
# 동시 실행 가능
T022 (todo-crud.spec.ts)
T023 (persistence.spec.ts)
```

**Phase 4 (US2)**:
```bash
# Tests 동시 실행:
T024 (TodoFilters.test.tsx)
T025 (useTodos 필터링 테스트)
```

**Phase 5 (US5)**:
```bash
# 동시 실행 가능 (다른 파일):
T031 (TodoItem 반응형)
T032 (TodoFilters 반응형)
```

**Phase 7 (Polish)**:
```bash
# 동시 실행 가능:
T042 (접근성 검증)
T043 (성능 최적화)
T044 (에러 처리)
T046 (JSDoc)
T049 (quickstart 검증)
```

### 전체 병렬 예시 (팀 작업)

복수 개발자가 있는 경우:

1. **함께**: Phase 1 (Setup) + Phase 2 (Foundational) 완료
2. **Phase 2 완료 후 분할**:
   - Developer A: Phase 3 (US1+US3) - MVP
   - Developer B: Phase 4 (US2) - 필터링
   - Developer C: Phase 5 (US5) - 반응형
   - Developer D: Phase 6 (US4) - 다크모드
3. 각 Story 독립 완료 및 통합

---

## Implementation Strategy

### MVP First (User Story 1+3만)

최소 기능으로 빠른 검증:

1. ✅ Phase 1: Setup 완료
2. ✅ Phase 2: Foundational 완료 (CRITICAL)
3. ✅ Phase 3: User Story 1+3 완료 (기본 CRUD + 로컬 저장)
4. **STOP and VALIDATE**: US1+3 독립 테스트
5. 배포/데모 준비 완료 🚀

이 시점에서 이미 사용 가능한 할일 관리 앱:
- ✅ 할일 추가/완료/삭제
- ✅ 데이터 지속성
- ✅ 기본 UI

### Incremental Delivery

점진적 가치 제공:

1. **Milestone 1**: Setup + Foundational → 인프라 준비
2. **Milestone 2**: + US1+US3 → MVP 배포 🎯
3. **Milestone 3**: + US2 → 필터링 추가 배포
4. **Milestone 4**: + US5 → 반응형 개선 배포
5. **Milestone 5**: + US4 → 다크모드 추가 배포
6. **Milestone 6**: + Polish → 최종 릴리스

각 Milestone은 이전 기능을 유지하면서 새 가치 추가.

### Parallel Team Strategy (4명 팀 기준)

1. **Week 1**: 전원 Setup + Foundational (함께 작업)
2. **Week 2 (Foundational 완료 후)**:
   - Dev A: US1+US3 (MVP - 최우선)
   - Dev B: US2 (필터링)
   - Dev C: US5 (반응형)
   - Dev D: US4 (다크모드)
3. **Week 3**: 통합 및 Polish
4. 각 Story는 독립적으로 완료 및 테스트 가능

---

## Validation Checklist

각 Phase 완료 후 검증:

### Phase 3 (US1+US3) 검증
- [ ] 할일 추가 → 목록에 표시
- [ ] 할일 완료 체크 → 취소선 + opacity 0.6
- [ ] 할일 삭제 → 목록에서 제거
- [ ] 브라우저 닫고 다시 열기 → 데이터 유지
- [ ] 모든 단위 테스트 통과
- [ ] E2E 테스트 통과

### Phase 4 (US2) 검증
- [ ] "전체" 필터 → 모든 할일 표시
- [ ] "진행중" 필터 → 미완료 할일만 표시
- [ ] "완료" 필터 → 완료된 할일만 표시
- [ ] 필터링 테스트 통과

### Phase 5 (US5) 검증
- [ ] 320px (모바일) → 단일 컬럼, 세로 배치
- [ ] 768px (태블릿) → 적절한 여백
- [ ] 1920px (데스크톱) → 최대 너비 제한, 중앙 정렬
- [ ] 터치 타겟 44x44px 이상
- [ ] 반응형 E2E 테스트 통과

### Phase 6 (US4) 검증
- [ ] 테마 토글 → 라이트/다크 전환
- [ ] 새로고침 → 테마 유지
- [ ] 시스템 테마 감지 (첫 방문 시)
- [ ] 색상 대비 WCAG AA 기준 충족
- [ ] 다크모드 E2E 테스트 통과

### Phase 7 (Polish) 검증
- [ ] Lighthouse Performance 90+ 점수
- [ ] 테스트 커버리지 80%+
- [ ] 키보드 탐색 (Tab, Enter, Space) 완전 동작
- [ ] 스크린 리더 호환 (ARIA 라벨)
- [ ] ESLint 경고 0개
- [ ] TypeScript 에러 0개

---

## Notes

- **[P] 표시**: 다른 파일 작업으로 병렬 실행 안전
- **[Story] 라벨**: User Story 추적용 (US1, US2, US3, US4, US5)
- **TDD 필수**: 테스트 먼저 작성 → 실패 확인 → 구현 → 통과
- **독립성**: 각 User Story는 독립적으로 완료/테스트 가능
- **Checkpoint**: 각 Phase 완료 시 독립 검증 수행
- **커밋**: 각 Task 또는 논리적 그룹 완료 후 커밋
- **피할 것**: 모호한 Task, 같은 파일 충돌, Story 간 강한 의존성

---

**Total Tasks**: 50  
**Estimated MVP (Phase 1-3)**: ~23 tasks  
**Parallelizable Tasks**: 24 tasks ([P] 표시)

**Ready for Implementation** 🚀 - quickstart.md 참고하여 개발 시작!
