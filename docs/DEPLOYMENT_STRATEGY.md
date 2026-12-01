# 🐳 Docker 기반 멀티 플랫폼 배포 파이프라인 전략

## 1. 이미지 빌드 및 경량화 전략
- **Base Image 최소화:** `node:20-alpine` 경량 이미지를 사용하여 공격 표면(Attack Surface)과 이미지 용량(~40MB) 최소화.
- **내장 헬스체크(HEALTHCHECK):** 컨테이너 레벨에서 `/health` 엔드포인트를 30초 주기로 자체 점검하여 비정상 컨테이너 자동 감지.

## 2. 태그 및 레지스트리 전략 (GHCR)
- `latest`: `main` 브랜치의 최신 검증 완료 프로덕션 이미지
- `sha-<commit>`: 특정 커밋 시점으로 즉시 롤백(Rollback)하기 위한 불변(Immutable) 태그

## 3. 배포 및 무중단/롤백 전략
1. **PR 단계:** GitHub Pages `/pr-preview/pr-<번호>/` 경로에 독립 프리뷰 배포 후 PR 코멘트로 검수 URL 자동 공유.
2. **Main 병합 단계:** 프로덕션 GitHub Pages 배포 + GHCR 이미지 빌드/푸시 + 클라우드(Render) Deploy Hook 트리거.
3. **사후 모니터링:** `/health` HTTP 200 응답 검증 및 주기적 스케줄 모니터링을 통해 장애 발생 시 GitHub Issue 자동 생성.
