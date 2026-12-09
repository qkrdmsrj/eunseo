const http = require("http");
const url = require("url");
const {
  evaluateFeatureFlags,
  assignABVariant,
  trackExperimentEvent,
  readExperimentLogs,
} = require("./featureFlags");

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url, true);
  const pathname = parsed.pathname;
  const userId = parsed.query.userId || "guest";

  // 1. 헬스체크 (Canary 롤아웃 시 장애 시뮬레이션 지원)
  if (pathname === "/health") {
    if (process.env.SIMULATE_UNHEALTHY === "true") {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ status: "unhealthy", reason: "Simulated failure for rollback test" }));
      return;
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        status: "healthy",
        canaryPercentage: Number(process.env.CANARY_PERCENTAGE ?? 10),
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
      })
    );
    return;
  }

  // 2. 사용자별 Feature Flags 및 A/B 테스트 할당 조회 (+ 노출 이벤트 자동 기록)
  if (pathname === "/api/features") {
    const flags = evaluateFeatureFlags(userId);
    const abTest = assignABVariant(userId);
    trackExperimentEvent({
      userId,
      experimentName: abTest.experimentName,
      variant: abTest.variant,
      eventType: "exposure",
      metadata: { flags },
    });

    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ userId, flags, abTest }));
    return;
  }

  // 3. A/B 테스트 전환(Conversion) 이벤트 추적
  if (pathname === "/api/track") {
    const eventType = parsed.query.event || "button_click";
    const abTest = assignABVariant(userId);
    const logged = trackExperimentEvent({
      userId,
      experimentName: abTest.experimentName,
      variant: abTest.variant,
      eventType,
    });

    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ tracked: true, entry: logged }));
    return;
  }

  // 4. 누적된 실험 이벤트 로그 조회
  if (pathname === "/api/experiments/logs") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ total: readExperimentLogs(100).length, logs: readExperimentLogs(100) }));
    return;
  }

  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(
    JSON.stringify({
      service: "eunseo-oss-cloud-service",
      version: "1.1.0",
      endpoints: ["/", "/health", "/api/features?userId=eunseo", "/api/track?userId=eunseo&event=purchase", "/api/experiments/logs"],
    })
  );
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = server;
