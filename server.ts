import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { analyzeRouter } from "./server/routes/analyze.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.disable("x-powered-by");
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });

  app.use(express.json({ limit: "64kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api", analyzeRouter);

  app.use("/api", (_req, res) => {
    res.status(404).json({
      error: "API endpoint not found.",
      code: "NOT_FOUND",
    });
  });

  app.use(
    (
      err: unknown,
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (!req.path.startsWith("/api")) {
        next(err);
        return;
      }

      const status =
        typeof err === "object" &&
        err !== null &&
        "status" in err &&
        typeof (err as { status: unknown }).status === "number"
          ? (err as { status: number }).status
          : 500;
      const errType =
        typeof err === "object" &&
        err !== null &&
        "type" in err &&
        typeof (err as { type: unknown }).type === "string"
          ? (err as { type: string }).type
          : "";

      if (errType === "entity.too.large" || status === 413) {
        res.status(413).json({
          error: "Request payload exceeds the 64 KB limit.",
          code: "PAYLOAD_TOO_LARGE",
        });
        return;
      }

      if (err instanceof SyntaxError && status === 400) {
        res.status(400).json({
          error: "Malformed JSON request body.",
          code: "INVALID_JSON",
        });
        return;
      }

      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: "An unexpected server error occurred.",
        code: "INTERNAL_ERROR",
      });
    }
  );

  if (process.env.NODE_ENV === "production") {
    const distDir = path.resolve(__dirname, "dist");
    app.use(
      "/assets",
      express.static(path.join(distDir, "assets"), {
        maxAge: "1y",
        immutable: true,
      })
    );
    app.use(
      express.static(distDir, {
        index: false,
      })
    );
    app.get("*", (_req, res) => {
      res.setHeader("Cache-Control", "no-cache");
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(port, "0.0.0.0", () => {
    console.log(`BriefReady server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start BriefReady server:", err);
  process.exit(1);
});
