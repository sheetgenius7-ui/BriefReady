import type { IncomingMessage, ServerResponse } from "node:http";
import { AnalyzeRequestSchema } from "../server/schemas.ts";
import { analyzeProjectRequest, BriefServiceError } from "../server/geminiService.ts";

const MAX_BODY_BYTES = 64 * 1024;

type ServerlessRequest = IncomingMessage & {
  body?: unknown;
};

function sendJson(res: ServerResponse, statusCode: number, payload: unknown) {
  if (res.writableEnded) {
    return;
  }
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req: ServerlessRequest): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === "string") {
      if (Buffer.byteLength(req.body, "utf8") > MAX_BODY_BYTES) {
        throw new BriefServiceError(
          "Request payload exceeds the 64 KB limit.",
          413,
          "PAYLOAD_TOO_LARGE"
        );
      }
      return req.body.trim() ? JSON.parse(req.body) : {};
    }
    if (Buffer.isBuffer(req.body)) {
      if (req.body.length > MAX_BODY_BYTES) {
        throw new BriefServiceError(
          "Request payload exceeds the 64 KB limit.",
          413,
          "PAYLOAD_TOO_LARGE"
        );
      }
      const raw = req.body.toString("utf8").trim();
      return raw ? JSON.parse(raw) : {};
    }
    return req.body;
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;

  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > MAX_BODY_BYTES) {
      throw new BriefServiceError(
        "Request payload exceeds the 64 KB limit.",
        413,
        "PAYLOAD_TOO_LARGE"
      );
    }
    chunks.push(buf);
  }

  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) {
    return {};
  }
  return JSON.parse(raw);
}

export default async function handler(req: ServerlessRequest, res: ServerResponse) {
  try {
    if (req.method !== "POST") {
      sendJson(res, 405, {
        error: "Method not allowed. Use POST.",
        code: "METHOD_NOT_ALLOWED",
      });
      return;
    }

    let body: unknown;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      if (err instanceof BriefServiceError) {
        sendJson(res, err.statusCode, { error: err.message, code: err.code });
        return;
      }
      sendJson(res, 400, {
        error: "Invalid JSON request body.",
        code: "INVALID_JSON",
      });
      return;
    }

    const parsed = AnalyzeRequestSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue =
        parsed.error.issues[0]?.message ?? "Invalid project request input.";
      sendJson(res, 400, { error: firstIssue, code: "VALIDATION_ERROR" });
      return;
    }

    const analysis = await analyzeProjectRequest(parsed.data.projectRequest);
    sendJson(res, 200, { analysis });
  } catch (err) {
    if (err instanceof BriefServiceError) {
      sendJson(res, err.statusCode, { error: err.message, code: err.code });
      return;
    }

    console.error("[BriefReady] Unexpected serverless handler error:", {
      name: err instanceof Error ? err.name : "UnknownError",
    });

    sendJson(res, 500, {
      error: "An unexpected server error occurred while analysing the request.",
      code: "INTERNAL_ERROR",
    });
  }
}
