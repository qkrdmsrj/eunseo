const http = require("http");
const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({
      status: "healthy",
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    }));
    return;
  }

  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({
    service: "eunseo-oss-cloud-service",
    version: "1.0.0",
    endpoints: ["/", "/health"]
  }));
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
