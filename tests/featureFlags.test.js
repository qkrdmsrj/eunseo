const {
  evaluateFeatureFlags,
  assignABVariant,
  trackExperimentEvent,
  readExperimentLogs,
} = require("../server/featureFlags");

describe("Legacy FeatureFlags & A/B Testing Regression Suite", () => {
  afterEach(() => {
    delete process.env.FF_NEW_DASHBOARD_UI;
    delete process.env.FF_DARK_MODE;
    delete process.env.CANARY_PERCENTAGE;
  });

  test("대상 사용자 Allowlist 및 VIP 패턴 기반 플래그 토글 검증", () => {
    const betaFlags = evaluateFeatureFlags("eunseo");
    expect(betaFlags.new_dashboard_ui).toBe(true);

    const vipFlags = evaluateFeatureFlags("vip-100");
    expect(vipFlags.express_checkout).toBe(true);

    process.env.FF_DARK_MODE = "true";
    process.env.CANARY_PERCENTAGE = "100";
    const globalFlags = evaluateFeatureFlags("normal-user");
    expect(globalFlags.dark_mode_theme).toBe(true);
    expect(globalFlags.ai_recommendation).toBe(true);
  });

  test("A/B 테스트 사용자 할당 일관성(Stickiness) 및 이벤트 로그 기록 검증", () => {
    const first = assignABVariant("consistent-user-42");
    const second = assignABVariant("consistent-user-42");
    expect(first.variant).toBe(second.variant);
    expect(["variant_A", "variant_B"]).toContain(first.variant);

    const entry = trackExperimentEvent({
      userId: "consistent-user-42",
      experimentName: first.experimentName,
      variant: first.variant,
      eventType: "unit_test_exposure",
    });
    expect(entry.userId).toBe("consistent-user-42");
    expect(readExperimentLogs(5).length).toBeGreaterThan(0);
  });
});
