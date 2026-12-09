const fs = require("fs");
const path = require("path");
const { evaluateFeatureFlags, assignABVariant, trackExperimentEvent } = require("../server/featureFlags");

const ROLLOUT_LOG = path.join(__dirname, "..", "logs", "canary-rollout.log");
const STAGES = [1, 10, 50, 100];

function log(msg) {
  const line = `[${new Date().toISOString()}] ${msg}`;
  console.log(line);
  fs.appendFileSync(ROLLOUT_LOG, line + "\n", "utf8");
}

function checkHealth(simulateFailure = false) {
  if (simulateFailure || process.env.SIMULATE_UNHEALTHY === "true") {
    return { healthy: false, status: 500, reason: "Error rate threshold exceeded (500 Internal Server Error)" };
  }
  return { healthy: true, status: 200 };
}

function runCanarySimulation() {
  fs.writeFileSync(ROLLOUT_LOG, "", "utf8");
  log("=== [1] A/B 테스트 일관성 & 이벤트 추적 검증 시작 ===");

  const sampleUsers = ["eunseo", "user-101", "user-202", "vip-999", "guest-7"];
  for (const uid of sampleUsers) {
    const first = assignABVariant(uid);
    const second = assignABVariant(uid);
    if (first.variant !== second.variant) {
      throw new Error(`Consistency check failed for ${uid}`);
    }
    trackExperimentEvent({
      userId: uid,
      experimentName: first.experimentName,
      variant: first.variant,
      eventType: "exposure",
    });
    if (uid === "eunseo" || uid === "vip-999") {
      trackExperimentEvent({
        userId: uid,
        experimentName: first.experimentName,
        variant: first.variant,
        eventType: "conversion_purchase",
      });
    }
    log(`User=${uid} -> Variant=${first.variant} (bucket=${first.bucket}, consistent=true)`);
  }

  log("\n=== [2] Canary 점진적 롤아웃 (1% -> 10% -> 50% -> 100%) 검증 ===");
  let currentPercentage = 0;

  for (const stage of STAGES) {
    process.env.CANARY_PERCENTAGE = String(stage);
    const health = checkHealth(false);

    if (!health.healthy) {
      log(`[ROLLBACK] Stage ${stage}% 헬스체크 실패 -> 0%로 즉시 롤백`);
      process.env.CANARY_PERCENTAGE = "0";
      return;
    }

    currentPercentage = stage;
    const enabledCount = Array.from({ length: 100 }, (_, i) => `user-${i}`).filter(
      (u) => evaluateFeatureFlags(u).ai_recommendation
    ).length;

    log(`[PROMOTE] Canary ${currentPercentage}% 배포 성공 (HTTP ${health.status}) - 100명 중 ${enabledCount}명 활성화`);
  }

  log("\n=== [3] 장애 발생 시 헬스체크 기반 자동 롤백 시나리오 검증 ===");
  process.env.CANARY_PERCENTAGE = "50";
  log(`현재 Canary 트래픽: ${process.env.CANARY_PERCENTAGE}% 운영 중...`);
  const failedHealth = checkHealth(true);
  if (!failedHealth.healthy) {
    log(`[ALERT] 헬스체크 실패 감지 (HTTP ${failedHealth.status}: ${failedHealth.reason})`);
    process.env.CANARY_PERCENTAGE = "0";
    log(`[AUTO-ROLLBACK COMPLETE] 트래픽 비율을 ${process.env.CANARY_PERCENTAGE}% (안정 버전)로 자동 롤백 완료`);
  }
}

runCanarySimulation();
