const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const LOG_DIR = path.join(__dirname, "..", "logs");
const EXPERIMENT_LOG_FILE = path.join(LOG_DIR, "experiment-events.jsonl");

if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

// 0~99 사이의 결정적(Deterministic) 버킷 번호 계산 (사용자 할당 일관성 보장)
function getUserBucket(userId, salt = "") {
  const hash = crypto.createHash("sha256").update(`${salt}:${userId}`).digest("hex");
  return parseInt(hash.substring(0, 8), 16) % 100;
}

// 대상 사용자 Allowlist 파싱
const BETA_USERS = (process.env.FF_BETA_USERS || "eunseo,beta-user-1,admin")
  .split(",")
  .map((u) => u.trim());

// 4개의 Feature Flag 평가 함수
function evaluateFeatureFlags(userId = "guest") {
  const canaryPercentage = Number(process.env.CANARY_PERCENTAGE ?? 10);
  const userBucket = getUserBucket(userId, "canary-rollout");

  return {
    // Flag 1: 환경 변수 + 대상 사용자(Allowlist) 기준 제어
    new_dashboard_ui:
      process.env.FF_NEW_DASHBOARD_UI === "true" || BETA_USERS.includes(userId),

    // Flag 2: 환경 변수 + Canary 비율(1% -> 10% -> 50% -> 100%) 점진적 롤아웃 제어
    ai_recommendation:
      process.env.FF_AI_RECOMMENDATION !== "false" && userBucket < canaryPercentage,

    // Flag 3: 환경 변수 기반 글로벌 토글
    dark_mode_theme: process.env.FF_DARK_MODE === "true",

    // Flag 4: 사용자 ID 패턴(vip-) 또는 환경 변수 기반 제어
    express_checkout:
      process.env.FF_EXPRESS_CHECKOUT === "true" || String(userId).startsWith("vip-"),
  };
}

// A/B 테스트 2개 Variant 일관성 할당 (variant_A vs variant_B)
function assignABVariant(userId = "guest", experimentName = "checkout_button_color") {
  const bucket = getUserBucket(userId, experimentName);
  const variant = bucket < 50 ? "variant_A" : "variant_B";
  const config =
    variant === "variant_A"
      ? { buttonColor: "#0969da", label: "구매하기 (Control)" }
      : { buttonColor: "#2da44e", label: "지금 바로 구매 (Treatment)" };

  return { experimentName, userId, bucket, variant, config };
}

// 실험 이벤트 추적 및 JSONL 로그 기록
function trackExperimentEvent({ userId, experimentName, variant, eventType, metadata = {} }) {
  const entry = {
    timestamp: new Date().toISOString(),
    userId,
    experimentName,
    variant,
    eventType,
    metadata,
  };
  fs.appendFileSync(EXPERIMENT_LOG_FILE, JSON.stringify(entry) + "\n", "utf8");
  return entry;
}

function readExperimentLogs(limit = 50) {
  if (!fs.existsSync(EXPERIMENT_LOG_FILE)) return [];
  const lines = fs.readFileSync(EXPERIMENT_LOG_FILE, "utf8").trim().split("\n").filter(Boolean);
  return lines.slice(-limit).map((line) => JSON.parse(line));
}

module.exports = {
  evaluateFeatureFlags,
  assignABVariant,
  trackExperimentEvent,
  readExperimentLogs,
};
