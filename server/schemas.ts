
import { z } from "zod";

export const AnalyzeRequestSchema = z.object({
  projectRequest: z
    .string({ error: "Project request must be text." })
    .trim()
    .min(20, "Please enter at least 20 characters describing the client request.")
    .max(12000, "Project request must not exceed 12,000 characters.")
    .refine(
      (val) => val.split(/\s+/).filter(Boolean).length >= 4,
      "Please enter at least 4 words so BriefReady can perform a meaningful review."
    ),
});

export const ConfirmedRequirementSchema = z.object({
  requirement: z.string().trim().min(1),
  quotedPhrase: z.string().trim().min(1),
  explanation: z.string().trim().min(1),
});

export const UnclearRequirementSchema = z.object({
  requirement: z.string().trim().min(1),
  quotedPhrase: z.string().trim().min(1),
  reasonForClarification: z.string().trim().min(1),
});

export const MissingInformationSchema = z.object({
  item: z.string().trim().min(1),
  whyItMatters: z.string().trim().min(1),
});

export const ClientQuestionSchema = z.object({
  priority: z.enum(["High", "Medium", "Low"]),
  question: z.string().trim().min(1),
  relatedTo: z.string().trim().min(1),
});

export const ProjectBriefSchema = z.object({
  projectOverview: z.string().trim().min(1),
  projectObjectives: z.array(z.string().trim().min(1)),
  confirmedDeliverables: z.array(z.string().trim().min(1)),
  confirmedFeatures: z.array(z.string().trim().min(1)),
  constraints: z.array(z.string().trim().min(1)),
  timeline: z.string().trim().min(1),
  responsibilities: z.array(z.string().trim().min(1)),
  unresolvedDecisions: z.array(z.string().trim().min(1)),
  completionChecklist: z.array(z.string().trim().min(1)),
});

export const ConflictingRequirementSchema = z.object({
  requirement1: z.string().trim().min(1),
  requirement2: z.string().trim().min(1),
  severity: z.enum(["High", "Medium", "Low"]),
  explanation: z.string().trim().min(1),
  suggestion: z.string().trim().min(1),
});

export const RequirementDependencySchema = z.object({
  feature: z.string().trim().min(1),
  dependsOn: z.string().trim().min(1),
  explanation: z.string().trim().min(1),
});

export const ScopeGapSchema = z.object({
  item: z.string().trim().min(1),
  importance: z.enum(["High", "Medium", "Low"]),
  explanation: z.string().trim().min(1),
});

export const ProjectRiskSchema = z.object({
  risk: z.string().trim().min(1),
  severity: z.enum(["High", "Medium", "Low"]),
  explanation: z.string().trim().min(1),
  mitigation: z.string().trim().min(1),
});

export const RequirementIntelligenceSchema = z.object({
  conflictingRequirements: z.array(ConflictingRequirementSchema),
  dependencies: z.array(RequirementDependencySchema),
  scopeGaps: z.array(ScopeGapSchema),
  risks: z.array(ProjectRiskSchema),
});

export const BriefAnalysisSchema = z.object({
  confirmedRequirements: z.array(ConfirmedRequirementSchema),
  unclearRequirements: z.array(UnclearRequirementSchema),
  missingInformation: z.array(MissingInformationSchema),
  clientQuestions: z.array(ClientQuestionSchema),
  projectBrief: ProjectBriefSchema,
  intelligence: RequirementIntelligenceSchema,
});

export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;
export type BriefAnalysis = z.infer<typeof BriefAnalysisSchema>;
