# 05. 지표

| 제품 | 버전 | 최종 수정 | 관련 가설 |
|---|---|---|---|
| FocusFirst | 0.2 | 2026-11-17 | H1~H4 |

> v0.2 변경: Cycle 1 결과로 M2 목표 근거를 "임의"에서 "실측 57%"로 보정. 목표치 자체(50%)는 유지.

## 1. North Star Metric

- NSM: **주간 추천 완료 수 (Weekly Recommended Completions)** — 정의: 한 주 동안 "AI 추천을 수락한 뒤 완료된 할 일" 건수의 합
- 왜 이 지표인가: 고객이 얻는 가치는 "정하지 않고 시작해서 끝내는 것"이다. 추천 수락(H2)과 완료, 그리고 매주 돌아옴(H3)이 모두 들어 있다. 단순 완료 수는 추천 없이도 오르므로 "추천 기반"으로 한정한다.
- 현재: 측정 전 (과제 1에는 추천이 없었음) → MS3 종료 목표: 주 150건 (활성 50명 × 주 3건)

## 2. AARRR 지표

| ID | 단계 | 지표 | 정의 (계산식) | 기준값 | 목표 (MVP) | 목표 근거 | 검증 가설 |
|---|---|---|---|---|---|---|---|
| M1 | Acquisition (문제 확인) | 인터뷰 문제 확인율 | "주 2회 이상 순서 고민으로 미룸"이라고 답한 인터뷰 수 / 전체 인터뷰 | 70% (과제 1, 편향 표본) | 60% 이상 (N=10) | 과제 1 수치에서 편향을 감안해 10%p 보수적으로 | H1 |
| M2 | Activation | 추천 수락률 | `recommendation_accepted` / `recommendation_shown` (사용자-일 단위) | 없음 | 50% 이상 (추천 노출 60건 이상 기준) | Cycle 1 실측 57% (초기엔 임의 50% — "둘 중 하나는 따른다") | H2 |
| M3 | Retention | D14 리텐션 | 가입 14일 뒤 7일 창에서 1회 이상 `todo_completed`한 사용자 / 코호트 | 30% (과제 1 W3) | 45% 이상 (코호트 20명 이상) | 과제 1 대비 +15%p — 강의 코호트 예시(온보딩 개선으로 +15%p)를 벤치마크로 | H3 |
| M4 | Revenue | 유료 의향률 | "월 2,900원이면 쓰겠다" 응답 / 설문 응답 | 없음 | 측정만 (목표 없음, MS3 이후) | 수익 가설은 PMF 후 | — (수익 가설은 MS3 이후 추가) |
| M5 | Referral | 공유율 · K-factor | 공유 카드 생성 사용자 / 주간 활성 · (공유 수 × 공유당 가입 전환율) | 없음 | 공유율 15% 이상, K 0.2 이상 | 임의 — MS3 첫 사이클 후 보정 | H4 |

보조 지표 (Guardrail):
- G1 완료율: `todo_completed` / `todo_added` — 과제 1 기준 80%. 추천 도입 후 **70% 미만으로 떨어지면** 추천이 오히려 방해한다는 신호 → Cycle에서 검토.
- G2 추천 응답 시간: 추천 노출 후 수락/거절까지 중앙값 — 30초 초과면 추천이 "결정 피로"를 줄이지 못하는 것.

## 3. Actionable vs Vanity

| 보지 않을 숫자 (Vanity) | 이유 | 대신 볼 것 |
|---|---|---|
| 누적 가입자 수 | 탈퇴·휴면 포함, 올라가기만 함. 행동 유도 불가 | M3 코호트 리텐션, 주간 활성 |
| 누적 할 일 입력 수 | 입력은 과제 1에서도 잘 됐음. 차별점(추천)과 무관 | M2 추천 수락률, NSM |
| 에브리타임 게시글 조회수 | 관심과 사용은 다름 | M1 가입 전환(초대 → 가입) |
| 평균 세션 시간 | Todo 앱은 **짧을수록** 좋을 수 있음 (빨리 정하고 나감) | G2 추천 응답 시간 |

## 4. 측정 방법과 이벤트

- 도구: **PostHog** (Cloud, 무료 구간 — 확인 필요: posthog.com/pricing, 2026-11-03) — 선택 이유: 이벤트 분석·코호트·Feature Flag·A/B가 한 도구에 있어 MS0~MS3 전부 커버. 강의 참고 도구(Amplitude/Mixpanel)는 Feature Flag가 별도.
- 수집 주기: 이벤트 실시간. 일일 요약은 GitHub Actions `metrics.yml`이 매일 00:00 KST에 PostHog API를 호출해 `metrics/daily.json`에 기록하고, M2 < 30% 또는 G1 < 70%면 Issue 자동 생성 (강의 Section 08).
- MS0 (Wizard of Oz) 기간에는 추천이 수동이므로 `recommendation_shown`/`accepted`를 **본인이 스프레드시트에 기록**하고, MS1부터 앱 이벤트로 전환. 두 기간의 정의가 같도록 "노출 = 사용자가 추천 화면을 본 사용자-일", "수락 = 상위 3개 중 1개 이상을 '시작'으로 표시"로 고정.

| 이벤트 이름 | 지표 | 발생 시점 | 속성 |
|---|---|---|---|
| `signup` | M1(전환), 코호트 | 매직 링크 로그인 완료 | `source` (invite / community / share) |
| `todo_added` | G1 | 할 일 저장 | `has_deadline`, `estimated_minutes` |
| `recommendation_shown` | M2 | 상위 3개 추천 화면 렌더 | `variant` (woz / llm), `experiment_id` |
| `recommendation_accepted` | M2, NSM | 추천 항목에 "시작" 표시 | `rank` (1~3), `seconds_to_accept` (G2) |
| `recommendation_rejected` | M2 | "다른 거 할래요" 클릭 | `reason` (선택) |
| `todo_completed` | M3, G1, NSM | 완료 체크 | `was_recommended` (bool), `rank` |
| `share_card_created` | M5 | 오늘 완료 카드 이미지 생성 | `completed_count` |

코호트 기준: 가입 주차 (ISO week) · 리텐션 창: D1 / D7 / D14 (과제 1 비교용 D14가 주 지표)
