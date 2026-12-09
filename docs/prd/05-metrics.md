# 05. 지표

| 제품 | 버전 | 최종 수정 | 관련 가설 |
|---|---|---|---|
| CartPulse | 0.2 | 2026-12-09 | H1, H2, H3 |

## 1. North Star Metric

- **무료배송 달성 유효 주문 수 (Free-Shipping Qualified Orders / Week):** 단순 방문이나 장바구니 담기가 아니라, 프로그레스 바를 통해 50,000원 이상 무료배송 기준을 충족하고 실제 결제를 완료한 주간 유효 주문 건수를 북극성 지표로 삼는다.

## 2. AARRR 지표

| ID | 단계(AARRR) | 지표 | 정의(계산식) | 현재/기준값 | 목표(MVP) | 측정 도구 | 검증 가설(H#) |
|---|---|---|---|---|---|---|---|
| M1 | Activation | 무료배송 추가 담기 전환율 | `click_add_for_free_ship` 발생 세션 ÷ 5만 원 미만 `view_cart_progress` 세션 × 100 | 12.0% (13주차 기준) | 35.0% 이상 | JSONL 로그 + GitHub Actions | H1 |
| M2 | Revenue | 평균 주문 금액 (AOV) | 총 결제 완료 금액(`totalPayable` 합계) ÷ 결제 완료 주문 수 | 34,000원 | 48,000원 이상 | `orderService` 로그 집계 | H1 |
| M3 | Retention | 체크아웃 완료율 | `complete_purchase` 세션 ÷ `view_cart_progress` 세션 × 100 | 54.0% | 70.0% 이상 | JSONL 로그 집계 | H2 |
| M4 | Referral | 무료배송 혜택 추천 계수 (K-factor) | 공유 링크를 통한 신규 가입·첫 주문 수 ÷ 기존 완료 주문 수 | 0.05 | 0.25 이상 | UTM 파라미터 + JSONL | H3 |
| M5 | Acquisition | 장바구니 진입 세션 수 | 주간 `view_cart_progress` 고유 사용자 수 | 140명/주 | 측정만 | GitHub Pages 로그 | — |

## 3. Actionable vs Vanity

| 구분 | 지표명 | 이유 |
|---|---|---|
| **Actionable** | 무료배송 추가 담기 전환율 (M1), 체크아웃 완료율 (M3) | 기능 노출(`variant_B`) 여부에 따라 인과관계를 즉시 판별하고 Pivot/Persevere 결정을 내릴 수 있다. |
| **Vanity (배제)** | 누적 페이지뷰(PV), 누적 회원 가입자 수 | 시간이 지나면 무조건 증가하는 누적 수치이므로 프로그레스 바가 실제로 구매 행동을 바꿨는지 증명하지 못한다. |

## 4. 측정 방법과 이벤트

- **수집 파이프라인:** 프론트엔드에서 사용자 액션 발생 시 백엔드 `/api/track` 엔드포인트를 호출해 `logs/experiment-events.jsonl`에 기록하고, GitHub Actions가 일 단위로 집계해 CSV/리포트를 갱신한다.
- **표준 이벤트 목록:**
  - `view_cart_progress`: 장바구니 화면 진입 및 프로그레스 바 노출 시 기록
  - `click_add_for_free_ship`: 프로그레스 바 하단 소액 추천 상품 `+ 담기` 클릭 시 기록
  - `toggle_remote_area`: 일반/도서산간 배송 권역 토글 변경 시 기록
  - `complete_purchase`: 최종 결제 버튼 클릭 및 주문 요약 확정 시 기록
