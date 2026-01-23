# TodoList App

Next.js 기반 할일 관리 애플리케이션입니다. 테스트 주도 개발(TDD), 접근성, 성능 최적화를 핵심 가치로 개발되었습니다.

## 주요 기능

- ✅ **할일 관리**: 할일 추가, 완료 토글, 삭제
- 🔍 **필터링**: 전체/진행중/완료 필터
- 💾 **로컬 저장**: LocalStorage를 통한 데이터 영구 저장
- 🌓 **다크모드**: 라이트/다크 테마 지원
- 📱 **반응형**: 모바일, 태블릿, 데스크톱 최적화
- ♿ **접근성**: WCAG 2.1 AA 준수, 키보드 탐색 지원

## 기술 스택

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript (Strict Mode)
- **Styling**: Tailwind CSS v4
- **Testing**: Vitest (Unit), Playwright (E2E)
- **Theme**: next-themes

## 시작하기

### 설치

```bash
npm install
```

### 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 을 엽니다.

### 테스트 실행

```bash
# 단위 테스트
npm test

# 커버리지 포함
npm run test:coverage

# E2E 테스트
npm run test:e2e

# E2E UI 모드
npm run test:e2e:ui
```

### 빌드

```bash
npm run build
npm start
```

## 프로젝트 구조

```
todolist-app/
├── app/                 # Next.js App Router
│   ├── page.tsx        # 메인 페이지
│   ├── layout.tsx      # 루트 레이아웃
│   └── globals.css     # 글로벌 스타일
├── components/         # React 컴포넌트
├── hooks/             # Custom Hooks
├── lib/               # 유틸리티, 상수, 타입
├── tests/             # 테스트 파일
│   ├── unit/         # 단위 테스트
│   └── e2e/          # E2E 테스트
└── specs/            # 기능 명세서
```

## 개발 원칙

- **테스트 우선 개발 (TDD)**: 모든 기능은 테스트 작성 후 구현
- **접근성 (A11y)**: ARIA 라벨, 키보드 탐색, 스크린 리더 지원
- **성능 최적화**: React.memo, useMemo, useCallback 활용
- **타입 안전성**: TypeScript Strict Mode
- **코드 품질**: 100줄 제한, ESLint, Prettier

자세한 개발 원칙은 [Constitution](.specify/memory/constitution.md)을 참조하세요.

## 테스트 현황

- **단위 테스트**: 142/142 통과 (커버리지 89.3%)
- **E2E 테스트**: 59/59 통과
- **접근성**: WCAG 2.1 AA 준수
- **성능**: Lighthouse 점수 측정 예정

## 라이선스

MIT

- Lab 00 진행 중
