const {
  evaluateFeatureFlags,
  assignABVariant,
  trackExperimentEvent,
  readExperimentLogs,
} = require("../server/featureFlags");

describe("Legacy FeatureFlags & A/B Testing Regression Suite", () => {
  afterEach(() => {
    delete process.env.FF_NEW_DASHBOARD_UI;
    delete process.env.FF_AI_RECOMMENDATION;
    delete process.env.FF_DARK_MODE;
    delete process.env.FF_EXPRESS_CHECKOUT;
    delete process.env.CANARY_PERCENTAGE;
  });

  test("기본값(guest) 및 환경 변수/Allowlist/VIP 패턴 플래그 토글 전체 검증", () => {
    const defaultFlags = evaluateFeatureFlags();
    expect(defaultFlags.new_dashboard_ui).toBe(false);
    expect(defaultFlags.dark_mode_theme).toBe(false);

    const betaFlags = evaluateFeatureFlags("eunseo");
    expect(betaFlags.new_dashboard_ui).toBe(true);

    const vipFlags = evaluateFeatureFlags("vip-100");
    expect(vipFlags.express_checkout).toBe(true);

    process.env.FF_NEW_DASHBOARD_UI = "true";
    process.env.FF_AI_RECOMMENDATION = "false";
    process.env.FF_DARK_MODE = "true";
    process.env.FF_EXPRESS_CHECKOUT = "true";
    process.env.CANARY_PERCENTAGE = "100";

    const overrideFlags = evaluateFeatureFlags("normal-user");
    expect(overrideFlags.new_dashboard_ui).toBe(true);
    expect(overrideFlags.ai_recommendation).toBe(false);
    expect(overrideFlags.dark_mode_theme).toBe(true);
    expect(overrideFlags.express_checkout).toBe(true);
  });

  test("A/B 테스트 기본값/사용자 할당 일관성 및 로그 조회 검증", () => {
    const guestVariant = assignABVariant();
    expect(["variant_A", "variant_B"]).toContain(guestVariant.variant);

    const first = assignABVariant("consistent-user-42");
    const second = assignABVariant("consistent-user-42");
    expect(first.variant).toBe(second.variant);

    const entry = trackExperimentEvent({
      userId: "consistent-user-42",
      experimentName: first.experimentName,
      variant: first.variant,
      eventType: "unit_test_exposure",
    });
    expect(entry.userId).toBe("consistent-user-42");
    expect(readExperimentLogs().length).toBeGreaterThan(0);
  });
});