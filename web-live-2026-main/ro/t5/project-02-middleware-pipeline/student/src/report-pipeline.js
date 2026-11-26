const ALLOWED_SEVERITIES = new Set(["low", "medium", "high"]);

export function createReportPipeline({
  clock,
  createRequestId,
  logger,
}) {
  const observe = (req, res, next) => {
    const startedAt = clock.now();
    const rawId = typeof req.headers?.["x-request-id"] === "string"
      ? req.headers["x-request-id"].trim()
      : "";
    const requestId = rawId || createRequestId();

    req.requestId = requestId;
    res.setHeader("x-request-id", requestId);

    let durationMs;
    const ensureDuration = () => {
      if (durationMs === undefined) {
        durationMs = Math.max(0, clock.now() - startedAt);
      }
      return durationMs;
    };

    const originalWriteHead = res.writeHead.bind(res);
    res.writeHead = (...args) => {
      res.setHeader("x-response-time-ms", String(ensureDuration()));
      return originalWriteHead(...args);
    };

    let logged = false;
    const logOnce = (outcome) => {
      if (logged) return;
      logged = true;
      logger.info({
        requestId,
        method: req.method,
        path: req.originalUrl ?? req.url,
        status: res.statusCode,
        durationMs: ensureDuration(),
        outcome,
      });
    };

    res.on("finish", () => logOnce("completed"));
    res.on("close", () => {
      if (!res.writableFinished) {
        logOnce("aborted");
      }
    });

    next();
  };

  const requireJson = (req, res, next) => {
    if (!req.is("application/json")) {
      res.status(415).json({
        error: {
          code: "json_required",
          message: "Este necesar Content-Type: application/json",
        },
      });
      return;
    }
    next();
  };

  const validateReport = (req, res, next) => {
    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      res.status(400).json({
        error: { code: "validation_failed", message: "Date invalide pentru raport" },
      });
      return;
    }

    const keys = Object.keys(body);
    if (keys.some((key) => key !== "summary" && key !== "severity")) {
      res.status(400).json({
        error: { code: "validation_failed", message: "Câmpuri necunoscute" },
      });
      return;
    }

    const summary = typeof body.summary === "string" ? body.summary.trim() : "";
    const severity = typeof body.severity === "string" ? body.severity : "";
    if (!summary || !ALLOWED_SEVERITIES.has(severity)) {
      res.status(400).json({
        error: { code: "validation_failed", message: "Date invalide pentru raport" },
      });
      return;
    }

    req.body = Object.freeze({ summary, severity });
    next();
  };

  return [observe, requireJson, validateReport];
}
