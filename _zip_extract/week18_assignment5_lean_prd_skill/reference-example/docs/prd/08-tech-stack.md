# 08. 기술 스택

| 제품 | 버전 | 최종 수정 | 관련 가설 |
|---|---|---|---|
| FocusFirst | 0.1 | 2026-11-03 | 전체 |

선택 원칙: ① 2주 내 첫 사용자 도달 ② 분석 이벤트 심기 쉬움 ③ Feature Flag 가능 ④ 팀이 이미 아는 것(과제 1 코드베이스: React) ⑤ 무료/종량제 시작 (예산 월 5만 원)

모든 비용·한도는 **2026-11-03 기준 공식 pricing 페이지에서 확인 필요** 표시. 확인 후 URL과 확인일을 각 행에 기록한다 (AI가 제안한 가격은 검증 대상).

## 1. 아키텍처 개요

```mermaid
flowchart LR
  U[사용자<br/>모바일 브라우저 / PWA] --> FE[Next.js 15 App Router<br/>Vercel]
  FE --> SB[(Supabase<br/>Postgres · Auth · RLS)]
  CRON[Vercel Cron 새벽 05:00<br/>recommend.ts] --> SB
  CRON --> LLM[Claude API<br/>상위 3개 + 이유]
  FE -. 이벤트 7종 .-> PH[PostHog<br/>분석 · 코호트 · Feature Flag]
  GHA[GitHub Actions<br/>daily metrics.yml] --> PH
  GHA --> ISS[GitHub Issue<br/>M2 < 30% 또는 G1 < 70%]
  WOZ[MS0: 본인이 Supabase Studio에서<br/>수동 추천 입력] -.-> SB
```

MS0에는 CRON·LLM 경로가 없다(Wizard of Oz). MS1에서 Feature Flag `llm-recommendation`으로 50% 사용자부터 CRON 경로를 켠다.

## 2. 계층별 스택

| 계층 | 선택 | 선택 근거 (MVP 관점) | 검토한 대안 | 월 비용 (예상) | 리스크 / 전환 조건 |
|---|---|---|---|---|---|
| 프론트엔드 | Next.js 15 (App Router) + TypeScript + Tailwind + shadcn/ui, PWA 매니페스트 | ④ 과제 1이 React — 재작성 없이 확장. ① 랜딩·앱·API 라우트가 한 저장소, Vercel에 push만 하면 배포. shadcn으로 디자이너 없이 MS2까지 | SvelteKit (코드량 적지만 ④ 위반, 학습 2~3일) · Expo RN (스토어 심사 1~2주가 사이클을 늦춤 → PWA로 대체) · Softr/No-code (추천 화면·이벤트 커스텀 제약) | $0 (OSS) | PWA iOS 푸시 제약 — MS2 리텐션 실패 원인이 "잊어버림"이면 Expo 검토 |
| 백엔드 / API | Next.js Route Handlers + Vercel Cron (추천 배치) | 별도 서버 없음. 추천 생성은 하루 1회 배치라 서버리스 실행 시간 한도 안에서 충분 (사용자 100명 × 1초) | FastAPI 자체 호스팅 (BE 0.5 FTE 필요 — 1인 팀에 과함) · Supabase Edge Functions (Deno — Claude SDK 호환 확인 필요, 보류) | $0 (Vercel Hobby, 확인 필요: vercel.com/pricing) | Hobby 플랜 상업 이용 제한 — 유료 전환(MS3 이후) 시 Pro $20/월 예상. Cron 실행 시간 10초 초과 시 사용자 배치 분할 |
| 데이터 | Supabase Postgres (todos, recommendations, daily_metrics 3테이블) | 관계형 — 코호트·리텐션을 SQL 한 번으로. `recommendations` 테이블이 MS0 수동/MS1 자동을 같은 스키마로 기록해 비교 가능 | Firebase Firestore (NoSQL — "미완료 중 마감 임박 상위 N" 같은 쿼리와 코호트 집계 불리) · PocketBase (셀프호스팅 서버 필요) | $0 (Free: 500MB DB, 확인 필요: supabase.com/pricing) | Free 프로젝트 1주 미사용 시 일시정지 — Cron이 매일 호출하므로 해당 없음. 500MB 초과는 MS3 이후 |
| 인증 | Supabase Auth 매직 링크 (이메일) | 비밀번호 없음 = 가입 1분 (민재 페르소나). RLS와 결합해 사용자 데이터 격리가 코드 없이 됨 | Clerk (UI 좋지만 별도 서비스·비용) · NextAuth 자체 구현 (세션 관리 코드 1~2일, 가설 검증과 무관) · 소셜 로그인 (카카오 심사 시간) | $0 (Supabase Free, MAU 5만) | 이메일 전송 한도 (Free 시간당 제한, 확인 필요) — 초대 20명 규모에선 무관. MS3 초과 시 Resend 연동 |
| 호스팅 / 배포 | Vercel (Git 연동, PR Preview) | ① push = 배포. PR Preview URL로 테스터에게 변형 버전을 바로 보여줄 수 있음 (A/B 전 정성 테스트) | Cloudflare Pages (Next.js 일부 기능 호환 확인 필요) · Railway (컨테이너 — 불필요) | $0 (Hobby) | 위 백엔드 행과 동일 |
| 분석 · 실험 | PostHog Cloud (이벤트 + 코호트 + Feature Flag + A/B + 세션 리플레이) | ②③ 한 도구로 MS0~MS3 전부. 코호트 리텐션 리포트가 내장돼 E3을 SQL 없이 봄. Feature Flag로 MS1 50% 노출, E4 A/B | Amplitude + LaunchDarkly (강의 참고 도구 — 두 도구 연동 필요, 무료 한도 확인 필요) · GA4 (제품 내 이벤트·코호트 부적합) · Mixpanel (Feature Flag 없음) | $0 (Free 월 100만 이벤트, 확인 필요: posthog.com/pricing) | 세션 리플레이 무료 한도 소진 시 끔 (필수 아님). 데이터 리전 — EU/US 중 선택, 개인정보 고지에 명시 |
| AI / LLM (MS1~) | Anthropic Claude API — 소형 모델 (Haiku 계열), 배치 1회/일/사용자 | 추천 = 짧은 목록 정렬 + 15자 이유. 소형 모델로 충분. 입력 500토큰 상한 → 100명 기준 월 토큰 150만 이하 | 규칙 기반 정렬 (마감·시간 가중치 — MS0 폴백으로 유지. H2가 "AI"가 아니라 "정해줌"에 반응한다면 이것으로 충분할 수 있음 → E1 거절 이유에서 판단) · OpenAI (동급) · Ollama 셀프호스팅 (GPU 비용 — 과함) | 1만 원 이하 추정 (확인 필요: anthropic.com/pricing) | 월 2만 원 도달 시 Feature Flag로 규칙 기반 폴백 (`04` §3 비용 요구사항) |
| CI/CD | GitHub Actions (lint·typecheck·`validate_prd.py`) + Vercel Git 배포 + `metrics.yml` 일일 수집 | 강의 Section 08과 동일 구조. PR마다 PRD 형식 검증, 매일 00:00 지표 수집·임계값 Issue | GitLab CI (저장소가 GitHub) | $0 (Public 저장소 무제한 / Private 월 2,000분, 확인 필요) | Private 저장소 분 초과 시 metrics.yml 주기를 일 1회 유지하고 테스트만 PR 시 실행 |

### ADR-1: 백엔드 전담 서버 없이 MS3까지 간다
- 상황: 1인·주 20h. 가장 위험한 가설(H2)은 사용자 행동에 관한 것이지 시스템 성능이 아님. 필요한 서버 로직은 "하루 1회 추천 생성"뿐.
- 결정: Supabase(DB·Auth·RLS) + Vercel Cron(추천 배치). FastAPI 등 자체 서버는 만들지 않는다.
- 결과: 개발 시간을 추천 화면·이벤트·운영에 집중. RLS 정책 학습 1일 감수. Deno/Edge Functions 호환 문제 회피.
- 되돌릴 조건: (a) 추천 배치가 Cron 실행 시간 한도를 사용자 분할로도 넘김 (b) 실시간 재추천(사용자가 할 일 추가 시 즉시) 요구가 E3 이탈 인터뷰 상위 2위 안에 들어옴 (c) B2B Pivot(P2)으로 조직·권한 모델이 필요해짐.

### ADR-2: MS0 추천은 LLM이 아니라 사람이 한다
- 상황: H2는 "사용자가 추천을 따르는가"이지 "LLM이 잘 정렬하는가"가 아님.
- 결정: Wizard of Oz. 본인이 매일 08:00 20명분을 손으로 정렬 (30분). 사용자에게는 "AI 추천"으로 표시.
- 결과: LLM 연동 5일을 MS1로 미룸. 수동 정렬 과정에서 "사람이 쓰는 기준"을 관찰해 MS1 프롬프트의 초안으로 사용.
- 되돌릴 조건: 가입자 30명 초과 (수동 운영 한계) 또는 E1 통과.

## 3. 분석 · 실험 · Feature Flag

- 이벤트 수집: PostHog JS SDK (`posthog-js`) — `04-requirements.md` §3 이벤트 7종. 사용자 식별은 Supabase user id로 `identify`.
- Feature Flag: PostHog — `llm-recommendation` (MS1, 50% → 100%), `share-card` (MS3, 50% A/B). 플래그 평가 결과를 `recommendation_shown.variant`에 기록해 PostHog 밖(스프레드시트)에서도 분석 가능.
- 일일 지표 수집: `.github/workflows/metrics.yml` — 매일 00:00 KST, PostHog HogQL API로 M2·M3·G1 계산 → `metrics/daily.json` 커밋 → M2 < 30% 또는 G1 < 70%면 `actions/github-script`로 Issue 생성 (강의 Section 08 구조 그대로).
- 코호트: PostHog Retention 리포트, 가입 주차 기준, D14. 과제 1 코호트 수치(W2 60% / W3 30%)는 `metrics/baseline.json`에 수동 입력해 비교.
- MS0 예외: 추천 이벤트는 스프레드시트 수동 기록 (`experiments/cycle-1/woz-log.csv`) → MS1 시작 시 PostHog에 과거 이벤트로 import하지 않고 별도 보관 (정의가 같아도 수집 방식이 달라 섞지 않음).

## 4. 지금 하지 않을 것

| 하지 않을 것 | 다시 검토할 조건 |
|---|---|
| 자체 백엔드 서버 (FastAPI/NestJS) | ADR-1 되돌릴 조건 (a)~(c) |
| 네이티브 앱 (Expo / 스토어 출시) | MS2 리텐션 회색 지대의 1위 원인이 "앱을 잊음"이고 PWA 홈 화면 추가율 < 30%일 때 |
| 모델 파인튜닝 / 자체 모델 | 프롬프트 + 규칙 폴백으로 M2 수락률이 50% 미만이고 거절 이유가 "순서가 틀림"일 때 |
| 캘린더 연동 (Google/네이버) | H2 통과 후 거절 이유 상위에 "일정이 반영 안 됨"이 있을 때 |
| 소셜 로그인 (카카오/구글) | M1 가입 전환(초대 → 가입) < 50%이고 이탈 사유가 "이메일 확인 귀찮음"일 때 |
| 데이터 웨어하우스 / BI 도구 | PostHog로 답 못 하는 질문이 3개 이상 쌓일 때 |
| 다크 모드 | 재검토 안 함 (강의 Cycle 1 기각) |
