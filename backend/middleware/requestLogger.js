// requestLogger: prints every incoming request in the terminal, for example:
//   [2026-12-08T10:15:00.000Z] GET /api/v1/hubs 200 - 12 ms
const requestLogger = (req, res, next) => {
  const start = Date.now();

  // "finish" runs after the response is sent, so we also know the status code
  res.on("finish", () => {
    const timeTaken = Date.now() - start;
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} - ${timeTaken} ms`
    );
  });

  next();
};

module.exports = requestLogger;
