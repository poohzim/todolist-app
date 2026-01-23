/**
 * Core data types for Todo Management Application
 * Feature: 001-todo-management
 * 
 * @see specs/001-todo-management/data-model.md for detailed specifications
 */

/**
 * 할일 항목을 나타내는 핵심 엔티티
 * 
 * @property id - 고유 식별자 (UUID v4 or timestamp-based)
 * @property title - 할일 제목 (1-200자, 필수)
 * @property description - 할일 설명 (최대 1000자, 선택)
 * @property completed - 완료 상태 (default: false)
 * @property createdAt - 생성 시간 (Unix timestamp, milliseconds)
 */
export interface Todo {
  id: string
  title: string
  description?: string
  completed: boolean
  createdAt: number
}

/**
 * 할일 생성 시 필요한 입력 데이터
 * (id, completed, createdAt는 자동 생성)
 * 
 * @property title - 할일 제목 (필수)
 * @property description - 할일 설명 (선택)
 */
export interface CreateTodoInput {
  title: string
  description?: string
}

/**
 * 할일 업데이트 시 필요한 입력 데이터
 * (현재 버전에서는 completed 상태만 변경 가능)
 * 
 * @property id - 업데이트할 할일의 고유 식별자
 * @property completed - 완료 상태
 */
export interface UpdateTodoInput {
  id: string
  completed?: boolean
}

/**
 * 할일 필터 타입
 * 
 * - 'all': 모든 할일 표시 (진행중 + 완료)
 * - 'active': 진행중인 할일만 표시 (completed: false)
 * - 'completed': 완료된 할일만 표시 (completed: true)
 */
export type FilterType = 'all' | 'active' | 'completed'

/**
 * 테마 모드
 * 
 * - 'light': 라이트 모드
 * - 'dark': 다크 모드
 * - 'system': 시스템 설정 따름
 */
export type ThemeMode = 'light' | 'dark' | 'system'

/**
 * 입력 검증 결과
 * 
 * @property isValid - 검증 통과 여부
 * @property errors - 검증 실패 시 에러 메시지 목록
 */
export interface ValidationResult {
  isValid: boolean
  errors: string[]
}
