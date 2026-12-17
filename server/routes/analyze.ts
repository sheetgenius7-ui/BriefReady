import { Router, type Request, type Response } from "express";
import { AnalyzeRequestSchema } from "../schemas.ts";
import { analyzeProjectRequest, BriefServiceError } from "../geminiService.ts";

export const analyzeRouter = Router();

analyzeRouter.post("/analyze", async (req: Request, res: Response) => {
  const parsed = AnalyzeRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Invalid project request input.";
    res.status(400).json({
      error: firstIssue,
      code: "VALIDATION_ERROR",
    });
    return;
  }

  try {
    const analysis = await analyzeProjectRequest(parsed.data.projectRequest);
    res.status(200).json({ analysis });
  } catch (err) {
    if (err instanceof BriefServiceError) {
      res.status(err.statusCode).json({
        error: err.message,
        code: err.code,
      });
      return;
    }

    res.status(500).json({
      error: "An unexpected server error occurred while analysing the request.",
      code: "INTERNAL_ERROR",
    });
  }
});
