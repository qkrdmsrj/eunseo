# 04. 요구사항

| 제품 | 버전 | 최종 수정 | 관련 가설 |
|---|---|---|---|
| FocusFirst | 0.2 | 2026-11-17 | H2, H3 |

범위: `03-solution-and-mvp.md` §3의 **In 항목만** (MS0~MS1). MS3 공유 카드는 MS2 통과 후 추가.

## 1. 사용자 스토리

| ID | 스토리 | 수용 기준 | 검증 가설 |
|---|---|---|---|
| US1 | 지윤(대학생)으로서 할 일을 마감·예상 시간과 함께 10초 안에 적고 싶다, 그래야 "적는 것"이 부담이 안 된다 | Given 로그인 상태, When 제목 입력 후 Enter, Then 마감(기본: 없음)·예상 시간(기본: 30분)이 선택지로 뜨고 두 번의 탭 이내로 저장된다 | H2 (입력 품질이 추천 품질) |
| US2 | 지윤으로서 아침에 앱을 열면 "오늘 뭐부터"가 이미 정해져 있길 원한다, 그래야 고민하지 않고 시작한다 | Given 미완료 할 일 2개 이상, When 앱 진입, Then 상위 3개가 순서·이유와 함께 첫 화면에 보이고 `recommendation_shown`이 1회 기록된다 | H2 |
| US3 | 지윤으로서 추천 1번을 "시작"으로 표시하고 싶다, 그래야 결정을 끝낸 느낌이 든다 | When "시작" 탭, Then 해당 항목이 강조되고 `recommendation_accepted{rank, seconds_to_accept}` 기록 | H2 |
| US4 | 지윤으로서 추천이 마음에 안 들면 거절하고 싶다, 그래야 강요받는 느낌이 없다 | When "다른 거 할래요" 탭, Then 전체 목록으로 전환되고 `recommendation_rejected` 기록. 이유 입력은 선택 | H2 |
| US5 | 지윤으로서 끝낸 일을 체크하고 싶다, 그래야 하루가 줄어드는 게 보인다 | When 완료 체크, Then `todo_completed{was_recommended, rank}` 기록, 목록에서 아래로 이동 | H3 |
| US6 | 민재(세팅 민감)로서 가입을 1분 안에 끝내고 싶다, 그래야 도구 세팅에 지치지 않는다 | Given 이메일 입력, When 매직 링크 클릭, Then 비밀번호 없이 로그인되고 첫 화면이 바로 할 일 입력이다 | — (최소 동작 조건) |

## 2. 기능 요구사항

| ID | 요구사항 | 관련 스토리 | 우선순위 |
|---|---|---|---|
| FR1 | 할 일 CRUD 중 **C·R·완료만** (U·D 없음). 필드: title, due_date(null 허용), estimated_minutes ∈ {15,30,60,120}, completed_at | US1, US5 | Must |
| FR2 | 추천 화면: 사용자별 하루 1회 생성되는 상위 3개 (`recommendations` 테이블: user_id, date, todo_id, rank, reason, source ∈ {woz, llm}) | US2 | Must |
| FR3 | MS0: 추천은 본인이 관리 화면(Supabase Studio)에서 08:00까지 입력. 미입력 시 마감 오름차순 자동 정렬로 폴백 (폴백 발생 여부를 `source=fallback`으로 기록) | US2 | Must (MS0) |
| FR4 | MS1: Claude API로 추천 생성. 입력 = 미완료 할 일 목록(제목·마감·예상 시간·미룬 일수) + 오늘 날짜. 출력 = 3개 todo_id + 각 15자 이내 이유. Feature Flag `llm-recommendation`로 MS0 수동 ↔ MS1 자동 전환, 초기 50% 노출 | US2 | Must (MS1) |
| FR5 | "시작" / "다른 거 할래요" 액션과 이벤트 기록. 시작 표시는 하루 1개만 | US3, US4 | Must |
| FR6 | 매직 링크 로그인 (Supabase Auth) | US6 | Must |
| FR7 | PWA 매니페스트 + 홈 화면 추가 안내 (iOS Safari 포함) | US2 | Should |
| FR8 | 추천 이유 표시 (v0.2) | US2 | Must (MS1) |

## 3. 비기능 요구사항

| 영역 | 요구사항 |
|---|---|
| 성능 | 첫 화면 LCP 2.5초 이내 (모바일 4G). 추천 생성(MS1 LLM)은 사용자 진입 전 **새벽 배치**로 미리 계산해 대기 시간 0 |
| 보안·개인정보 | 수집 PII는 이메일뿐. 할 일 제목은 LLM에 전송됨을 가입 시 고지. Supabase RLS로 사용자 간 데이터 격리. 삭제 요청 시 24시간 내 전체 삭제 |
| 비용 | LLM 호출 일 1회/사용자, 입력 500토큰 이하로 제한. 월 상한 2만 원 도달 시 Feature Flag로 폴백 전환 |
| 접근성 | 버튼 터치 영역 44px 이상, 색만으로 상태 구분 금지 |
| 분석 이벤트 | 아래 표 — `05-metrics.md` §4와 이름 일치 |

| 이벤트 이름 | 발생 시점 | 속성 |
|---|---|---|
| `signup` | 매직 링크 로그인 완료 | `source` |
| `todo_added` | 할 일 저장 | `has_deadline`, `estimated_minutes` |
| `recommendation_shown` | 추천 화면 렌더 | `variant`, `experiment_id` |
| `recommendation_accepted` | "시작" 탭 | `rank`, `seconds_to_accept` |
| `recommendation_rejected` | "다른 거 할래요" 탭 | `reason` |
| `todo_completed` | 완료 체크 | `was_recommended`, `rank` |
| `share_card_created` | (MS3) 카드 생성 | `completed_count` |

## 4. 우선순위 (MoSCoW)

| 등급 | 항목 |
|---|---|
| Must | 할 일 입력·목록·완료 (FR1), 추천 화면 (FR2, FR3→FR4), 시작/거절 버튼 (FR5), 매직 링크 (FR6), 추천 이유 (FR8, MS1), 이벤트 7종 — `03` §3 In과 동일 |
| Should | PWA 홈 화면 (FR7), 추천 거절 이유 선택지 |
| Could | 오늘 완료 카드 (MS3로 예정), 캘린더 읽기 전용 연동 |
| Won't (이번 범위) | 삭제·수정, 반복·태그·프로젝트, 다크 모드, 푸시 알림, 네이티브 앱 — `03` §3 Out과 동일 |
