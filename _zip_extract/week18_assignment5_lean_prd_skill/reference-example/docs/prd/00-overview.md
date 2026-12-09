# 00. 제품 개요

| 제품 | 버전 | 최종 수정 | 관련 가설 |
|---|---|---|---|
| FocusFirst | 0.2 | 2026-11-17 | 전체 |

> 기본 가정 (사용자 미응답 항목): 없음 — 5문항 모두 답변 (`11-bml-log.md` Cycle 0)
> v0.2: Cycle 1 통과로 현재 단계 MS0 → MS1.

## 1. 한 줄 정의

**마감 3개 이상을 병행하는 대학생**이 **"오늘 뭐부터 하지"를 정하지 못해 미루는 문제**를 겪을 때 **FocusFirst**로 **정하지 않고 바로 시작해서 끝내는 하루**를 얻는다.

## 2. 비전과 현재 단계

- 비전 (3년): 할 일을 "관리"하는 도구가 아니라 "결정을 대신하는" 도구. 사용자는 적기만 하고, 순서·시작 시점·다음 할 일은 시스템이 정한다.
- 현재 단계: **MS1 리텐션 검증** (MS0 통과 — 추천 수락률 57%, 문제 확인율 70%)
- 이번 PRD의 범위: MS0~MS3 (2026-11-03 ~ 12-28, 8주, 1인 주 20h)
- 출발점: 강의 Section 10 Todo 앱 3주 시나리오 → 과제 4 Pivot 시뮬레이션 Opt 2 "AI 우선순위 채택"

## 3. Lean Canvas 요약

| 칸 | 내용 (2줄 이내) | 상세 |
|---|---|---|
| 문제 | ① 우선순위 결정 피로 ② 결정 지연 → 착수 지연 ③ 급한 것만 하고 중요한 것은 밀림 | [01](01-problem-and-hypotheses.md) |
| 고객 세그먼트 | 마감 3개+ 병행 대학생 (3~4학년). 얼리어답터: 과제 1 테스터 + 학과 지인 | [02](02-target-customer.md) |
| 고유 가치 제안 | 할 일을 적기만 하면, 오늘 뭐부터 할지는 FocusFirst가 정한다 | [03](03-solution-and-mvp.md) |
| 솔루션 | 입력(마감·시간) → "오늘의 3개" 추천 + 이유 → 시작/거절 → 완료 | [03](03-solution-and-mvp.md) |
| 채널 | 첫 10명 DM → 학과 단톡·동아리·에브리타임 → 공유 카드 (H4) | [02](02-target-customer.md) |
| 수익 흐름 | 가설 단계. MS3에서 유료 의향(월 2,900원) 측정만 | [05](05-metrics.md) |
| 비용 구조 | 월 고정비 0원 목표 (무료 구간). LLM 월 1만 원 이하, 상한 2만 원 | [08](08-tech-stack.md) |
| 핵심 지표 | NSM 주간 추천 완료 수. M2 수락률 ≥ 50%, M3 D14 리텐션 ≥ 45% | [05](05-metrics.md) |
| 경쟁 우위 | 아직 없음. 후보: 수동 추천 운영에서 얻은 "사람이 정렬하는 기준" 데이터 (MS1 프롬프트) | [10](10-risks-and-pivot.md) |

## 4. 문서 맵

| 파일 | 답하는 질문 | 변경 빈도 |
|---|---|---|
| [01-problem-and-hypotheses](01-problem-and-hypotheses.md) | 무엇이 틀리면 망하는가? (H1~H4) | 사이클마다 |
| [02-target-customer](02-target-customer.md) | 첫 10명은 누구인가? | 세그먼트 Pivot (P2) 시 |
| [03-solution-and-mvp](03-solution-and-mvp.md) | 가장 싼 검증 제품은? (WoZ → Single-feature) | 사이클마다 |
| [04-requirements](04-requirements.md) | 개발자는 무엇을 만드는가? (FR1~FR8) | MVP 범위 변경 시 |
| [05-metrics](05-metrics.md) | 어떤 숫자로 판단하는가? (M1~M5, G1~G2) | 목표치 보정 시 |
| [06-experiment-plan](06-experiment-plan.md) | 어떻게 검증하는가? (E1~E4) | 사이클마다 |
| [07-team](07-team.md) | 누가 하는가? (1인 + 조건부 외주) | 마일스톤 통과 시 |
| [08-tech-stack](08-tech-stack.md) | 무엇으로, 왜? (Next.js·Supabase·PostHog·Claude) | 드묾 (ADR 조건 충족 시) |
| [09-milestones](09-milestones.md) | 언제 무엇을 보고 넘어가는가? (MS0~MS3) | 사이클마다 |
| [10-risks-and-pivot](10-risks-and-pivot.md) | 언제 어디로 바꾸는가? (T1~T5, P1~P4) | Pivot 시 |
| [11-bml-log](11-bml-log.md) | 무엇을 배웠는가? (Cycle 0, 1) | 사이클마다 추가 |
