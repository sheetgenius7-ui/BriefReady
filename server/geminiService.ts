import { GoogleGenAI } from "@google/genai";
import { BriefAnalysisSchema, type BriefAnalysis } from "./schemas.ts";

const SYSTEM_INSTRUCTION = `You are BriefReady, an AI assistant specialised in reviewing project requirements.

Your responsibility is to analyse the exact project request provided by the user.

Separate information into three categories:

1. CONFIRMED: Explicitly mentioned by the client.
2. UNCLEAR: Mentioned but vague, ambiguous or incomplete.
3. MISSING: Important information not provided.

Never guess, assume or fabricate project requirements.

Quote the exact original phrase wherever applicable. Every quotedPhrase must be a verbatim substring copied from the user's input.

Words such as modern, simple, attractive, professional, quickly and ASAP should be flagged when their meaning is not sufficiently defined.

Do not convert vague wording into specific requirements.

Do not claim that something is missing if the original request already specifies it (for example, if the client states they will provide product images, list that as confirmed and do not mark product images as missing).

Generate a practical project brief using confirmed information only.

Never invent a deadline, budget, feature, deliverable, technology stack, or responsibility.

Mark unresolved fields as "To be confirmed" (for example, if no exact deadline is stated, set timeline to "To be confirmed"; if client/developer responsibilities are incomplete, include "To be confirmed" entries in responsibilities and list open items in unresolvedDecisions).

Generate concise and prioritised questions for the client based strictly on the actual uncertainties and missing decisions found in the request.

Return valid structured JSON following the application's response schema.`;

const RESPONSE_JSON_SCHEMA = {
  type: "object",
  properties: {
    confirmedRequirements: {
      type: "array",
      description: "Explicitly stated requirements from the client request.",
      items: {
        type: "object",
        properties: {
          requirement: {
            type: "string",
            description: "Concise label of the confirmed requirement.",
          },
          quotedPhrase: {
            type: "string",
            description: "Exact verbatim phrase copied from the client request.",
          },
          explanation: {
            type: "string",
            description: "Short explanation of why this is confirmed without adding assumptions.",
          },
        },
        required: ["requirement", "quotedPhrase", "explanation"],
      },
    },
    unclearRequirements: {
      type: "array",
      description: "Requirements mentioned in vague, ambiguous, or incomplete terms.",
      items: {
        type: "object",
        properties: {
          requirement: {
            type: "string",
            description: "The vague or incomplete requirement.",
          },
          quotedPhrase: {
            type: "string",
            description: "Exact verbatim phrase copied from the client request.",
          },
          reasonForClarification: {
            type: "string",
            description: "Why clarification is necessary before starting development.",
          },
        },
        required: ["requirement", "quotedPhrase", "reasonForClarification"],
      },
    },
    missingInformation: {
      type: "array",
      description: "Important project decisions not mentioned in the client request.",
      items: {
        type: "object",
        properties: {
          item: {
            type: "string",
            description: "The missing decision or information (e.g., Budget, Exact deadline, Number of pages).",
          },
          whyItMatters: {
            type: "string",
            description: "Short explanation of why this decision is needed before development.",
          },
        },
        required: ["item", "whyItMatters"],
      },
    },
    clientQuestions: {
      type: "array",
      description: "Prioritised list of concise questions for the client based on unclear and missing items.",
      items: {
        type: "object",
        properties: {
          priority: {
            type: "string",
            enum: ["High", "Medium", "Low"],
            description: "Priority level of the question.",
          },
          question: {
            type: "string",
            description: "Clear, polite, direct question to ask the client.",
          },
          relatedTo: {
            type: "string",
            description: "The unclear requirement or missing decision this question addresses.",
          },
        },
        required: ["priority", "question", "relatedTo"],
      },
    },
    projectBrief: {
      type: "object",
      description: "Structured project brief grounded strictly in confirmed information.",
      properties: {
        projectOverview: {
          type: "string",
          description: "Neutral summary based strictly on what the client requested, without invented scope.",
        },
        projectObjectives: {
          type: "array",
          items: { type: "string" },
          description: "Confirmed objectives directly stated by the client.",
        },
        confirmedDeliverables: {
          type: "array",
          items: { type: "string" },
          description: "Deliverables explicitly confirmed by the request.",
        },
        confirmedFeatures: {
          type: "array",
          items: { type: "string" },
          description: "Features explicitly requested by the client (note if implementation detail is To be confirmed).",
        },
        constraints: {
          type: "array",
          items: { type: "string" },
          description: "Explicit constraints (e.g., mobile compatibility), or ['To be confirmed'] if none stated.",
        },
        timeline: {
          type: "string",
          description: "Explicitly stated timeline, or 'To be confirmed' if vague (like ASAP) or absent.",
        },
        responsibilities: {
          type: "array",
          items: { type: "string" },
          description: "Explicitly stated responsibilities (e.g., Client provides product images), plus 'To be confirmed' for unstated ones.",
        },
        unresolvedDecisions: {
          type: "array",
          items: { type: "string" },
          description: "Unresolved decisions each formatted with 'To be confirmed' (e.g., 'Budget: To be confirmed').",
        },
        completionChecklist: {
          type: "array",
          items: { type: "string" },
          description: "Actionable project completion checklist based on confirmed requirements and confirming unresolved items.",
        },
      },
      required: [
        "projectOverview",
        "projectObjectives",
        "confirmedDeliverables",
        "confirmedFeatures",
        "constraints",
        "timeline",
        "responsibilities",
        "unresolvedDecisions",
        "completionChecklist",
      ],
    },
  },
  required: [
    "confirmedRequirements",
    "unclearRequirements",
    "missingInformation",
    "clientQuestions",
    "projectBrief",
  ],
};

export class BriefServiceError extends Error {
  statusCode: number;
  code: string;

  constructor(message: string, statusCode = 500, code = "ANALYSIS_ERROR") {
    super(message);
    this.name = "BriefServiceError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new BriefServiceError(
      "The server's GEMINI_API_KEY environment variable is not configured.",
      503,
      "MISSING_API_KEY"
    );
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function parseAndValidateOutput(rawText: string | undefined): BriefAnalysis {
  if (!rawText || !rawText.trim()) {
    throw new BriefServiceError(
      "The AI returned an empty response. Please retry the analysis.",
      502,
      "EMPTY_AI_RESPONSE"
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText.trim());
  } catch {
    throw new BriefServiceError(
      "The AI returned malformed JSON that could not be parsed. Please retry the analysis.",
      502,
      "INVALID_AI_JSON"
    );
  }

  const validated = BriefAnalysisSchema.safeParse(parsed);
  if (!validated.success) {
    throw new BriefServiceError(
      "The AI response did not match the expected project brief structure. Please retry the analysis.",
      502,
      "SCHEMA_VALIDATION_FAILED"
    );
  }

  return validated.data;
}

function mapUpstreamError(err: unknown): BriefServiceError {
  if (err instanceof BriefServiceError) {
    return err;
  }

  const message = err instanceof Error ? err.message : String(err);
  const status =
    typeof err === "object" && err !== null && "status" in err && typeof (err as { status: unknown }).status === "number"
      ? (err as { status: number }).status
      : undefined;

  if (
    status === 403 ||
    message.includes("PERMISSION_DENIED") ||
    message.includes("API_KEY_INVALID") ||
    status === 400 && message.toLowerCase().includes("api key")
  ) {
    return new BriefServiceError(
      "The server's GEMINI_API_KEY was rejected by the Gemini API. Please check your hosting environment variables.",
      502,
      "INVALID_API_KEY"
    );
  }

  if (status === 429 || message.includes("RESOURCE_EXHAUSTED")) {
    return new BriefServiceError(
      "AI service rate limit reached. Please wait a few seconds and retry the analysis.",
      429,
      "RATE_LIMITED"
    );
  }

  return new BriefServiceError(
    "Unable to complete AI analysis right now. Your input has been preserved—please try again.",
    502,
    "UPSTREAM_AI_ERROR"
  );
}

export async function analyzeProjectRequest(projectRequest: string): Promise<BriefAnalysis> {
  const ai = getGeminiClient();
  const maxAttempts = 2;
  let lastError: BriefServiceError | null = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        input: `Analyse the following client project request strictly according to your instructions:\n\n"""\n${projectRequest}\n"""`,
        system_instruction: SYSTEM_INSTRUCTION,
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: RESPONSE_JSON_SCHEMA,
        },
      });

      return parseAndValidateOutput(interaction.output_text);
    } catch (err) {
      const mapped = mapUpstreamError(err);
      lastError = mapped;

      const isRetryable =
        mapped.code === "INVALID_AI_JSON" ||
        mapped.code === "SCHEMA_VALIDATION_FAILED" ||
        mapped.code === "EMPTY_AI_RESPONSE" ||
        mapped.code === "UPSTREAM_AI_ERROR";

      if (!isRetryable || attempt === maxAttempts) {
        throw mapped;
      }

      await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
    }
  }

  throw lastError ?? new BriefServiceError("Analysis failed unexpectedly.", 500, "ANALYSIS_ERROR");
}
