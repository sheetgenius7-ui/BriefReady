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
export const SAMPLE_PROJECT_REQUESTS = [
  "Build a modern e-commerce website for my clothing business. I need product listings, shopping cart, online payment, customer login, order tracking and an admin dashboard.",

  "Develop a college management system with student registration, attendance tracking, examination results, faculty management, fee payment and student dashboards.",

  "Create a food delivery application where customers can browse restaurants, view menus, place orders, make online payments and track deliveries in real time.",

  "Build a professional photography portfolio website with image galleries, category filters, booking forms, customer testimonials and an admin panel to manage photos.",

  "Develop a hospital appointment booking system with patient registration, doctor profiles, appointment scheduling, online consultations, medical history and appointment reminders."
];

export const MIN_REQUEST_CHARS = 20;
export const MIN_REQUEST_WORDS = 4;
export const MAX_REQUEST_CHARS = 12000;
