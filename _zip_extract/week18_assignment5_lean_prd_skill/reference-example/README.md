# 참고 예시 — FocusFirst (AI 우선순위 Todo)

**교수자·조교용 모범 예시**입니다. 강의 Section 10의 Todo 앱 3주 시나리오(W3 리텐션 30%, 피드백 "무엇을 먼저 해야 할지 알려주면 좋겠어요") → 과제 4 Pivot Opt 2 "AI 우선순위 채택"을 그대로 이어받아, 과제 5의 산출물을 완성 상태로 보여 줍니다.

## 구성

```
reference-example/
├── README.md
├── .claude/skills/lean-prd/
│   ├── SKILL.md                 ← 완성된 스킬 (스타터 킷의 TODO를 모두 채운 상태)
│   ├── references/              ← 스타터 킷과 동일
│   ├── assets/prd-templates/    ← 스타터 킷과 동일
│   └── scripts/validate_prd.py  ← 스타터 킷과 동일 (CUSTOM_RULES는 비어 있음 — 학생 과제)
├── .github/ISSUE_TEMPLATE/experiment.md
├── docs/
│   ├── prd/00-*.md ~ 11-*.md    ← Skill이 생성 + Cycle 1 반영(v0.2) 상태
│   ├── prd/VALIDATION.txt       ← validate_prd.py 통과 출력
│   └── skill-session.md         ← Skill 호출 기록 예시
├── experiments/cycle-1/         ← Part C 증빙 예시 (수락률 로그 샘플)
└── RETROSPECTIVE.md             ← Part D 회고 예시
```

## 채점 기준 보정(calibration)용 메모

이 예시가 루브릭의 어느 수준에 해당하는지:

| 영역 | 수준 | 근거 |
|---|---|---|
| A-1 트리거 | 우수 | description에 트리거 표현 10개+, cycle 조건 포함 |
| A-2 BML 내재화 | 우수 | 2단계에 순서의 이유, 1단계에 질문 5개·기본 가정, cycle 모드에 결정별 갱신 표 |
| A-3 참조 보강·규칙 추가 | **미흡** (의도적) | 예시는 보강·CUSTOM_RULES 없음 — 학생이 해야 할 부분이라 비움 |
| B-2 일관성 | 우수 | H1~H4 → M1~M5 → E1~E4 → MS0~MS3, 숫자(50/30, 45/30, 60/40) 전 파일 동일 |
| B-3 MVP | 우수 | WoZ 선택 이유, In 항목 전부 H# 또는 예외 사유, 2일/5일 추정, 성공 기준 05 인용 |
| B-4 팀 | 우수 | 1인 프로젝트를 "본인/도구/외주"로 분해, 마일스톤별 성장, 채용 안 하는 이유까지 |
| B-5 스택 | 우수 | 8계층 6열, ADR 2개, "하지 않을 것" 7개. 가격은 전부 "확인 필요" 표시 (학생도 이렇게 제출하면 됨 — 실제 확인 후 URL·날짜를 채우는 것이 조건) |
| B-6 마일스톤 | 우수 | 검증 단위 명명, 숫자 종료 조건, No-Go → P# |
| C | 우수 (가상) | Cycle 1 데이터는 **예시용 가상 데이터**. 학생 제출물에서는 실제 데이터 또는 "가상" 명시 필요 |
| D | 양호 | Before/After 1건 (In→Out 규칙 강화) |

## 학생 공개 범위 권장

- 공개: `docs/prd/00-overview.md` 1개 (완성 수준 가늠용), `docs/skill-session.md`
- 비공개: 나머지 PRD, SKILL.md 완성본 (공개 시 복사 제출 위험)
- 과제 종료 후 전체 공개 가능
