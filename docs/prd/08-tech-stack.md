# 08. 기술 스택

| 제품 | 버전 | 최종 수정 | 관련 가설 |
|---|---|---|---|
| CartPulse | 0.2 | 2026-12-09 | 전체 |

## 1. 아키텍처 개요

```mermaid
flowchart LR
  U[모바일/웹 사용자] --> FE[GitHub Pages<br/>CartPulse UI]
  FE --> API[Node.js API on Render.com<br/>featureFlags & orderService]
  API --> LOG[(JSONL Experiment Logs)]
  GH[GitHub Actions<br/>Jest / Playwright / Metrics] --> API
  GH --> ISSUE[GitHub Issues<br/>주간 리포트 & 실험 백로그]
```

## 2. 계층별 스택

| 계층 | 선택 | 선택 근거(MVP 관점) | 검토한 대안 | 월 비용(예상) | 리스크 / 전환 조건 |
|---|---|---|---|---|---|
| 프론트엔드 | Vanilla JS + HTML/CSS (GitHub Pages) | 기존 10주차 배포 파이프라인을 그대로 재사용해 별도 빌드 지연 없이 2일 내 프로그레스 바 UI 배포 가능 | Next.js on Vercel (SSR과 컴포넌트 생태계가 좋으나 초기 설정 및 번들 빌드 오버헤드 존재) | $0 (GitHub Pages 무료, 2026-12-09 확인) | 상태 관리 화면이 5개 이상으로 늘어나면 MS2에서 React/Vite로 전환 |
| 백엔드 / API | Node.js 20 (`server/app.js`, `orderService.js`) | 기존 할인·배송비·재고 TDD 모듈과 100% 호환되며 외부 의존성 없이 가볍게 API 확장 가능 | Python FastAPI (데이터 분석 연동에 유리하나 기존 Node.js 코드베이스 재작성 비용 발생) | $0 (Render Free Web Service, 2026-12-09 확인) | 동시 접속자 500명 초과 또는 콜드 스타트 지연 불만 10% 이상 시 유료 플랜($7/월) 전환 |
| 데이터 저장 | JSONL 파일 로그 + PostgreSQL(Supabase Free 확장 대비) | 초기 10~100명 실험 단계에서 스키마 마이그레이션 없이 이벤트·주문 로그를 즉시 적재하고 Git 추적 가능 | MongoDB Atlas (문서형 저장이 편리하나 관계형 주문/재고 정합성 쿼리에 불리) | $0 (로컬/Git 저장 및 Supabase Free 500MB, 2026-12-09 확인) | 일일 주문 1,000건 초과 또는 다중 인스턴스 스케일아웃 시 Supabase PostgreSQL로 이관 |
| 인증 | 경량 세션/UUID 토큰 + VIP Allowlist 환경변수 | 비회원·간편 주문을 허용해 첫 구매 이탈을 막고 `userId` 해싱만으로 일관된 실험 버킷 할당 가능 | Auth0 / Firebase Auth (소셜 로그인 지원이 강력하나 MVP 단계에서 가입 장벽으로 전환율 저하 우려) | $0 (자체 구현 및 Firebase Spark 무료 한도 참고, 2026-12-09 확인) | 정기 결제·회원 포인트 적립 도입(MS3) 시 Supabase Auth 소셜 로그인 연동 |
| 호스팅 / 배포 | Render.com (Docker 컨테이너) + GitHub Pages | 기존 `Dockerfile` 헬스체크와 PR 프리뷰 배포가 이미 구축되어 있어 무중단 카나리 검증 가능 | AWS ECS / Fargate (엔터프라이즈 확장성이 높으나 VPC·IAM 설정에 3일 이상 소요) | $0 (Render Free + GitHub Pages, 2026-12-09 확인) | 월 트래픽 100GB 초과 또는 무중단 오토스케일링 필요 시 Railway/Fly.io 유료 티어 전환 |
| 분석 · 실험 | 자체 SHA-256 Feature Flag (`featureFlags.js`) + GitHub Actions 집계 | 11~13주차에 검증된 결정적 해싱 버킷과 주간 Issue 리포트 자동화를 비용 없이 즉시 재사용 가능 | LaunchDarkly / PostHog Cloud (시각화 대시보드가 우수하나 무료 이벤트 한도 초과 시 과금 리스크) | $0 (자체 오픈소스 코드 + GitHub Actions 무료 2,000분/월, 2026-12-09 확인) | 세그먼트별 퍼널 리플레이 분석이 주 3회 이상 필요해지면 PostHog 셀프호스팅 도입 |
| CI/CD | GitHub Actions (`shift-left-test.yml`, `validate-prd.yml`) | Jest 커버리지 80% 이상 강제, Playwright E2E, PRD 규격 검증을 PR마다 자동 실행 | CircleCI / Jenkins (커스터프라이징이 자유로우나 별도 러너 서버 관리 부담) | $0 (Public 저장소 무제한 / Private 월 2,000분 무료, 2026-12-09 확인) | E2E 테스트 병렬 실행 시간이 15분을 초과하면 셀프호스팅 러너 검토 |

### ADR-1: 초기 데이터 및 실험 계측은 외부 유료 SaaS 대신 자체 JSONL + GitHub Actions 파이프라인 사용
- **상황:** 1인 창업자 예산 $0 제약 속에서 2주 내 MVP를 출시하고 Feature Flag A/B 테스트와 주간 리포트를 자동화해야 한다.
- **결정:** 11~13주차에 검증된 `server/featureFlags.js`(SHA-256 버킷)와 `logs/experiment-events.jsonl` 구조를 그대로 활용하고, GitHub Actions가 일일 집계 및 Issue 생성을 수행한다.
- **결과:** 외부 SDK 연동 시간(2일)과 구독 비용을 절감해 핵심 UI 실험에 집중할 수 있다.
- **되돌릴 조건:** 일일 이벤트 로그가 10,000건을 넘거나 비개발자 팀원이 실시간 코호트 차트를 직접 조회해야 할 때 PostHog로 전환한다.

## 3. 분석 · 실험 · Feature Flag

- **Feature Flag 제어:** `FF_FREE_SHIPPING_BAR` 및 `CANARY_PERCENTAGE`(1% → 10% → 50% → 100%) 환경 변수로 신규 프로그레스 바 노출 비율을 조절하고, `/health` 실패 시 0%로 자동 롤백한다.
- **이벤트 계측 연결:** `04-requirements.md` §3과 동일하게 `view_cart_progress`, `click_add_for_free_ship`, `toggle_remote_area`, `complete_purchase` 이벤트를 수집해 `05-metrics.md`의 `M1~M4`를 자동 계산한다.

## 4. 지금 하지 않을 것

| 하지 않을 것 | 이유 | 다시 검토할 조건 |
|---|---|---|
| 마이크로서비스 분리 및 Kubernetes 도입 | 단일 Node.js 컨테이너로 충분히 처리 가능하며 운영 복잡도만 증가함 | MAU 5만 명 돌파 또는 백엔드 팀원 4명 이상 증원 시 |
| 실시간 머신러닝 개인화 추천 모델 학습 | 10~30명 검증 단계에서는 수동 큐레이션(Wizard of Oz)으로 가설 검증 가능 | MS1 통과 후 월간 주문 데이터 3,000건 이상 축적 시 |
| iOS / Android 네이티브 앱 개발 및 스토어 배포 | 심사 기간(1~2주)이 BML 학습 속도를 늦추고 모바일 웹으로 핵심 가설 검증 가능 | 모바일 웹 D30 리텐션 30% 이상 달성 및 푸시 알림 필수화 시 |
