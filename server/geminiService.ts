
import { GoogleGenAI } from "@google/genai";
import { BriefAnalysisSchema, type BriefAnalysis } from "./schemas.ts";

const SYSTEM_INSTRUCTION = `You are BriefReady, an AI assistant specialised in reviewing project requirements.

Analyse the exact project request provided by the user.

Separate information into three categories:
1. CONFIRMED: Explicitly mentioned by the client.
2. UNCLEAR: Mentioned but vague, ambiguous or incomplete.
3. MISSING: Important information not provided.

Never guess, assume or fabricate project requirements.

Every quotedPhrase must be a verbatim substring copied from the user's input.

Words such as modern, simple, attractive, professional, quickly and ASAP should be flagged in unclearRequirements when their meaning is not sufficiently defined.

Do not claim that something is missing if the original request already specifies it.

Generate a practical project brief using confirmed information only.

Never invent a deadline, budget, feature, deliverable, technology stack, or responsibility.

Mark unresolved fields as "To be confirmed".

Generate concise and prioritised questions based strictly on actual uncertainties and missing decisions.

ADDITIONAL REQUIREMENT INTELLIGENCE:

1. conflictingRequirements:
Identify two requirements that genuinely contradict each other and cannot both be satisfied as written. Do not report ordinary trade-offs or assumptions as conflicts. If none exist, return an empty array.

2. dependencies:
Identify features that depend on other features or prerequisites. Only report meaningful dependencies supported by the request or clearly necessary for the stated functionality. Do not invent features.

3. scopeGaps:
Identify important project scope areas that are insufficiently defined and could affect development, delivery or acceptance. Do not simply repeat every missing-information item. If no meaningful scope gaps exist, return an empty array.

4. risks:
Identify realistic project risks arising from the actual request, its unclear requirements, dependencies or constraints. Include practical mitigation suggestions. Do not invent risks unrelated to the request. If none exist, return an empty array.

Use High, Medium or Low severity/importance appropriately. Do not exaggerate.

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
            description: "The missing decision or information.",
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
      description: "Prioritised list of concise questions for the client.",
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
          description: "Neutral summary based strictly on what the client requested.",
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
          description: "Features explicitly requested by the client.",
        },
        constraints: {
          type: "array",
          items: { type: "string" },
          description: "Explicit project constraints.",
        },
        timeline: {
          type: "string",
          description: "Explicit timeline, or To be confirmed if absent or vague.",
        },
        responsibilities: {
          type: "array",
          items: { type: "string" },
          description: "Explicitly stated client and developer responsibilities.",
        },
        unresolvedDecisions: {
          type: "array",
          items: { type: "string" },
          description: "Unresolved decisions that need confirmation.",
        },
        completionChecklist: {
          type: "array",
          items: { type: "string" },
          description: "Actionable project completion checklist.",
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

    intelligence: {
      type: "object",
      description: "Advanced analysis of conflicts, dependencies, scope gaps and project risks.",
      properties: {
        conflictingRequirements: {
          type: "array",
          items: {
            type: "object",
            properties: {
              requirement1: { type: "string" },
              requirement2: { type: "string" },
              severity: {
                type: "string",
                enum: ["High", "Medium", "Low"],
              },
              explanation: { type: "string" },
              suggestion: { type: "string" },
            },
            required: [
              "requirement1",
              "requirement2",
              "severity",
              "explanation",
              "suggestion",
            ],
          },
        },

        dependencies: {
          type: "array",
          items: {
            type: "object",
            properties: {
              feature: { type: "string" },
              dependsOn: { type: "string" },
              explanation: { type: "string" },
            },
            required: ["feature", "dependsOn", "explanation"],
          },
        },

        scopeGaps: {
          type: "array",
          items: {
            type: "object",
            properties: {
              item: { type: "string" },
              importance: {
                type: "string",
                enum: ["High", "Medium", "Low"],
              },
              explanation: { type: "string" },
            },
            required: ["item", "importance", "explanation"],
          },
        },

        risks: {
          type: "array",
          items: {
            type: "object",
            properties: {
              risk: { type: "string" },
              severity: {
                type: "string",
                enum: ["High", "Medium", "Low"],
              },
              explanation: { type: "string" },
              mitigation: { type: "string" },
            },
            required: [
              "risk",
              "severity",
              "explanation",
              "mitigation",
            ],
          },
        },
      },
      required: [
        "conflictingRequirements",
        "dependencies",
        "scopeGaps",
        "risks",
      ],
    },
  },

  required: [
    "confirmedRequirements",
    "unclearRequirements",
    "missingInformation",
    "clientQuestions",
    "projectBrief",
    "intelligence",
  ],
};

// Increased total time available for both model attempts.
const UPSTREAM_TIMEOUT_MS = 55_000;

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
      "The server's GEMINI_API_KEY environment variable is not configured. Add it in your hosting provider's environment variables and redeploy.",
      503,
      "MISSING_API_KEY"
    );
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: { "User-Agent": "aistudio-build" },
      timeout: 50_000,
      retryOptions: {
        attempts: 1,
      },
    },
  });
}

function extractTextFromInteraction(interaction: {
  output_text?: string;
  steps?: Array<{
    type?: string;
    content?: Array<{ type?: string; text?: string }>;
  }>;
}): string | undefined {
  if (interaction.output_text && interaction.output_text.trim()) {
    return interaction.output_text;
  }

  if (Array.isArray(interaction.steps)) {
    const parts: string[] = [];

    for (const step of interaction.steps) {
      if (step?.type === "model_output" && Array.isArray(step.content)) {
        for (const block of step.content) {
          if (block?.type === "text" && typeof block.text === "string") {
            parts.push(block.text);
          }
        }
      }
    }

    const joined = parts.join("").trim();

    if (joined) {
      return joined;
    }
  }

  return undefined;
}

function stripMarkdownJsonFences(raw: string): string {
  const trimmed = raw.trim();

  const fencedMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);

  if (fencedMatch && fencedMatch[1]) {
    return fencedMatch[1].trim();
  }

  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");

  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }

  return trimmed;
}

function normalizeParsedPayload(rawObj: unknown): unknown {
  if (!rawObj || typeof rawObj !== "object" || Array.isArray(rawObj)) {
    return rawObj;
  }

  const record = rawObj as Record<string, unknown>;

  const brief =
    record.projectBrief &&
    typeof record.projectBrief === "object" &&
    !Array.isArray(record.projectBrief)
      ? { ...(record.projectBrief as Record<string, unknown>) }
      : undefined;

  if (brief) {
    if (typeof brief.timeline !== "string" || !brief.timeline.trim()) {
      brief.timeline = "To be confirmed";
    }

    for (const arrayField of [
      "projectObjectives",
      "confirmedDeliverables",
      "confirmedFeatures",
      "constraints",
      "responsibilities",
      "unresolvedDecisions",
      "completionChecklist",
    ]) {
      const val = brief[arrayField];

      if (Array.isArray(val)) {
        brief[arrayField] = val.filter(
          (item) => typeof item === "string" && item.trim().length > 0
        );
      }
    }
  }

  const normalizedQuestions = Array.isArray(record.clientQuestions)
    ? record.clientQuestions.map((q) => {
        if (!q || typeof q !== "object" || Array.isArray(q)) {
          return q;
        }

        const item = { ...(q as Record<string, unknown>) };

        if (typeof item.priority === "string") {
          const p = item.priority.trim().toLowerCase();

          if (p === "high") item.priority = "High";
          else if (p === "medium") item.priority = "Medium";
          else if (p === "low") item.priority = "Low";
        }

        return item;
      })
    : record.clientQuestions;

  const rawIntelligence =
    record.intelligence &&
    typeof record.intelligence === "object" &&
    !Array.isArray(record.intelligence)
      ? (record.intelligence as Record<string, unknown>)
      : {};

  const intelligence = {
    conflictingRequirements: Array.isArray(
      rawIntelligence.conflictingRequirements
    )
      ? rawIntelligence.conflictingRequirements
      : [],

    dependencies: Array.isArray(rawIntelligence.dependencies)
      ? rawIntelligence.dependencies
      : [],

    scopeGaps: Array.isArray(rawIntelligence.scopeGaps)
      ? rawIntelligence.scopeGaps
      : [],

    risks: Array.isArray(rawIntelligence.risks)
      ? rawIntelligence.risks
      : [],
  };

  return {
    ...record,
    clientQuestions: normalizedQuestions,
    projectBrief: brief,
    intelligence,
  };
}

function verifyQuotedPhrases(
  analysis: BriefAnalysis,
  originalRequest: string
): void {
  const findings = [
    ...analysis.confirmedRequirements.map((item) => item.quotedPhrase),
    ...analysis.unclearRequirements.map((item) => item.quotedPhrase),
  ];

  const invalidQuotes = findings.filter(
    (phrase) => !phrase.trim() || !originalRequest.includes(phrase)
  );

  if (invalidQuotes.length > 0) {
    throw new BriefServiceError(
      `${invalidQuotes.length} AI-generated quotation(s) could not be verified against the original client request.`,
      502,
      "QUOTE_VERIFICATION_FAILED"
    );
  }
}

function parseAndValidateOutput(
  rawText: string | undefined,
  originalRequest: string
): BriefAnalysis {
  if (!rawText || !rawText.trim()) {
    throw new BriefServiceError(
      "The AI returned an empty response. Please retry the analysis.",
      502,
      "EMPTY_AI_RESPONSE"
    );
  }

  const cleaned = stripMarkdownJsonFences(rawText);

  let parsed: unknown;

  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new BriefServiceError(
      "The AI returned malformed JSON that could not be parsed. Please retry the analysis.",
      502,
      "INVALID_AI_JSON"
    );
  }

  const normalized = normalizeParsedPayload(parsed);
  const validated = BriefAnalysisSchema.safeParse(normalized);

  if (!validated.success) {
    throw new BriefServiceError(
      "The AI response did not match the expected project brief structure. Please retry the analysis.",
      502,
      "SCHEMA_VALIDATION_FAILED"
    );
  }

  verifyQuotedPhrases(validated.data, originalRequest);

  const totalFindings =
    validated.data.confirmedRequirements.length +
    validated.data.unclearRequirements.length +
    validated.data.missingInformation.length;

  if (totalFindings === 0) {
    throw new BriefServiceError(
      "The AI returned an empty analysis with no extracted requirements. Please retry.",
      502,
      "EMPTY_AI_RESPONSE"
    );
  }

  return validated.data;
}

function mapUpstreamError(err: unknown): BriefServiceError {
  if (err instanceof BriefServiceError) {
    return err;
  }

  const message = err instanceof Error ? err.message : String(err);
  const lower = message.toLowerCase();

  const status =
    typeof err === "object" &&
    err !== null &&
    "status" in err &&
    typeof (err as { status: unknown }).status === "number"
      ? (err as { status: number }).status
      : undefined;

  if (
    status === 401 ||
    status === 403 ||
    message.includes("PERMISSION_DENIED") ||
    message.includes("API_KEY_INVALID") ||
    (status === 400 && lower.includes("api key"))
  ) {
    return new BriefServiceError(
      "The server's GEMINI_API_KEY was rejected by the Gemini API. Please verify your hosting environment variables.",
      502,
      "INVALID_API_KEY"
    );
  }

  if (
    status === 429 ||
    message.includes("RESOURCE_EXHAUSTED") ||
    lower.includes("quota")
  ) {
    return new BriefServiceError(
      "Gemini API rate limit or quota was reached. Please wait a moment and retry the analysis.",
      429,
      "RATE_LIMITED"
    );
  }

  if (status === 404 || message.includes("NOT_FOUND")) {
    return new BriefServiceError(
      "The configured Gemini model endpoint was not found. Please check your API configuration.",
      502,
      "MODEL_NOT_FOUND"
    );
  }

  if (
    status === 503 ||
    message.includes("UNAVAILABLE") ||
    lower.includes("high demand") ||
    lower.includes("temporarily unavailable")
  ) {
    return new BriefServiceError(
      "The Gemini AI service is temporarily experiencing high demand. Your input has been preserved—please retry in a moment.",
      503,
      "SERVICE_UNAVAILABLE"
    );
  }

  if (
    lower.includes("timeout") ||
    lower.includes("etimedout") ||
    lower.includes("aborted")
  ) {
    return new BriefServiceError(
      "The AI analysis timed out before completing. Your input has been preserved—please retry.",
      504,
      "UPSTREAM_TIMEOUT"
    );
  }

  if (
    lower.includes("fetch failed") ||
    lower.includes("econnrefused") ||
    lower.includes("enotfound")
  ) {
    return new BriefServiceError(
      "Could not reach the Gemini API from the server. Your input has been preserved—please retry.",
      502,
      "NETWORK_ERROR"
    );
  }

  return new BriefServiceError(
    "Unable to complete AI analysis due to an upstream service error. Your input has been preserved—please retry.",
    502,
    "UPSTREAM_AI_ERROR"
  );
}

async function runWithTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(
            new BriefServiceError(
              "The AI service took too long to respond. Your input has been preserved—please retry.",
              504,
              "UPSTREAM_TIMEOUT"
            )
          );
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}

async function invokeModel(
  ai: GoogleGenAI,
  model: "gemini-3.5-flash-lite" | "gemini-4-hydrogen",
  projectRequest: string,
  timeoutMs: number
): Promise<BriefAnalysis> {
  const interaction = await runWithTimeout(
    ai.interactions.create({
      model,
      input: `Analyse the following client project request strictly according to your instructions:\n\n"""\n${projectRequest}\n"""`,
      system_instruction: SYSTEM_INSTRUCTION,
      ...(model === "gemini-4-hydrogen"
        ? { generation_config: { thinking_level: "low" as const } }
        : {}),
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: RESPONSE_JSON_SCHEMA,
      },
    }),
    timeoutMs
  );

  const rawText = extractTextFromInteraction(
    interaction as {
      output_text?: string;
      steps?: Array<{
        type?: string;
        content?: Array<{ type?: string; text?: string }>;
      }>;
    }
  );

  return parseAndValidateOutput(rawText, projectRequest);
}

export async function analyzeProjectRequest(
  projectRequest: string
): Promise<BriefAnalysis> {
  const ai = getGeminiClient();
  const startedAt = Date.now();

  const candidates: Array<{
    model: "gemini-3.5-flash-lite" | "gemini-4-hydrogen";
    timeoutMs: number;
  }> = [
    { model: "gemini-3.5-flash-lite", timeoutMs: 36_000 },
    { model: "gemini-4-hydrogen", timeoutMs: 18_000 },
  ];

  let lastError: BriefServiceError | null = null;

  for (const candidate of candidates) {
    const remainingBudgetMs =
      UPSTREAM_TIMEOUT_MS - (Date.now() - startedAt);

    if (remainingBudgetMs < 3_000) {
      break;
    }

    const effectiveTimeout = Math.min(
      candidate.timeoutMs,
      remainingBudgetMs
    );

    try {
      return await invokeModel(
        ai,
        candidate.model,
        projectRequest,
        effectiveTimeout
      );
    } catch (err) {
      const mapped = mapUpstreamError(err);
      lastError = mapped;

      if (
        mapped.code === "MISSING_API_KEY" ||
        mapped.code === "INVALID_API_KEY"
      ) {
        throw mapped;
      }
    }
  }

  throw (
    lastError ??
    new BriefServiceError(
      "Analysis failed unexpectedly.",
      500,
      "ANALYSIS_ERROR"
    )
  );
}
