const { test, expect } = require("@playwright/test");

test("E2E 시나리오: 서비스 루트, 헬스체크 및 Feature Flag/AB API 응답 검증", async ({ page }) => {
  await page.goto("/");
  const rootBody = await page.textContent("body");
  expect(rootBody).toContain("eunseo-oss-cloud-service");

  await page.goto("/api/features?userId=eunseo");
  const featureText = await page.textContent("body");
  const parsed = JSON.parse(featureText);

  expect(parsed.userId).toBe("eunseo");
  expect(parsed.flags.new_dashboard_ui).toBe(true);
  expect(["variant_A", "variant_B"]).toContain(parsed.abTest.variant);
});
