export interface ConfirmedRequirement {
  requirement: string;
  quotedPhrase: string;
  explanation: string;
}

export interface UnclearRequirement {
  requirement: string;
  quotedPhrase: string;
  reasonForClarification: string;
}

export interface MissingInformation {
  item: string;
  whyItMatters: string;
}

export interface ClientQuestion {
  priority: "High" | "Medium" | "Low";
  question: string;
  relatedTo: string;
}

export interface ProjectBrief {
  projectOverview: string;
  projectObjectives: string[];
  confirmedDeliverables: string[];
  confirmedFeatures: string[];
  constraints: string[];
  timeline: string;
  responsibilities: string[];
  unresolvedDecisions: string[];
  completionChecklist: string[];
}

export interface BriefAnalysis {
  confirmedRequirements: ConfirmedRequirement[];
  unclearRequirements: UnclearRequirement[];
  missingInformation: MissingInformation[];
  clientQuestions: ClientQuestion[];
  projectBrief: ProjectBrief;
}

export type PageView = "home" | "input" | "analysis";

export const SAMPLE_PROJECT_REQUEST =
  "Build a modern e-commerce website for my clothing business. I need product listings, shopping cart and payment functionality. The website should have a professional design and work on mobile devices. I need it completed ASAP. I will provide the product images.";

export const MIN_REQUEST_CHARS = 20;
export const MIN_REQUEST_WORDS = 4;
export const MAX_REQUEST_CHARS = 12000;
