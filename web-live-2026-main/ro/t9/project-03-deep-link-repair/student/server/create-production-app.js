import express from "express";
import { extname, resolve } from "node:path";

export function createProductionApp({ clientDirectory, apiRouter, requestLog = [] }) {
  const app = express();
  const directory = resolve(clientDirectory);
  const indexFile = resolve(directory, "index.html");

  app.use((request, _response, next) => {
    requestLog.push(`request:${request.method} ${request.path}`);
    next();
  });

  app.get("/health", (_request, response) => {
    response.json({ data: { status: "ok" } });
  });

  app.use("/api", (request, _response, next) => {
    requestLog.push("api-boundary");
    next();
  }, apiRouter);

  app.use((_request, _response, next) => {
    requestLog.push("static");
    next();
  });
  app.use(express.static(directory, { index: false, maxAge: "1y", immutable: true }));

  app.use((request, response, next) => {
    const isNavigationMethod = request.method === "GET" || request.method === "HEAD";
    const isApiPath = request.path === "/api" || request.path.startsWith("/api/");
    const hasFileExtension = request.path.split("/").some((segment) => extname(segment) !== "");
    if (!isNavigationMethod || isApiPath || hasFileExtension || !request.accepts("html")) {
      return next();
    }

    requestLog.push("spa-fallback");
    response.sendFile(indexFile, (error) => {
      if (error) next(error);
    });
  });

  app.use((request, response) => {
    requestLog.push("final-404");
    response.status(404).type("text/plain").send("Nu a fost găsit");
  });

  app.use((error, _request, response, next) => {
    requestLog.push("error-500");
    if (response.headersSent) return next(error);
    response.status(500).json({ error: { code: "delivery_failed", message: "Livrarea clientului a eșuat" } });
  });

  return app;
}
