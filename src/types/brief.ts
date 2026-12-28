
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

// NEW: Advanced Requirement Intelligence

export interface ConflictingRequirement {
  requirement1: string;
  requirement2: string;
  severity: "High" | "Medium" | "Low";
  explanation: string;
  suggestion: string;
}

export interface RequirementDependency {
  feature: string;
  dependsOn: string;
  explanation: string;
}

export interface ScopeGap {
  item: string;
  importance: "High" | "Medium" | "Low";
  explanation: string;
}

export interface ProjectRisk {
  risk: string;
  severity: "High" | "Medium" | "Low";
  explanation: string;
  mitigation: string;
}

export interface RequirementIntelligence {
  conflictingRequirements: ConflictingRequirement[];
  dependencies: RequirementDependency[];
  scopeGaps: ScopeGap[];
  risks: ProjectRisk[];
}

export interface BriefAnalysis {
  confirmedRequirements: ConfirmedRequirement[];
  unclearRequirements: UnclearRequirement[];
  missingInformation: MissingInformation[];
  clientQuestions: ClientQuestion[];
  projectBrief: ProjectBrief;

  // NEW: Advanced analysis results
  intelligence: RequirementIntelligence;
}

export type PageView = "home" | "input" | "analysis" | "history";

export const SAMPLE_PROJECT_REQUESTS = [
  "Build a modern e-commerce website for my clothing business. I need product listings, shopping cart, online payment, customer login, order tracking and an admin dashboard.",

  "Develop a college management system with student registration, attendance tracking, examination results, faculty management, fee payment and student dashboards.",

  "Create a food delivery application where customers can browse restaurants, view menus, place orders, make online payments and track deliveries in real time.",

  "Build a professional photography portfolio website with image galleries, category filters, booking forms, customer testimonials and an admin panel to manage photos.",

  "Develop a hospital appointment booking system with patient registration, doctor profiles, appointment scheduling, online consultations, medical history and appointment reminders.",

  "We need the homepage to feel more premium before our investor meetings next month.",

  "A client mentions they need a website rebuild completed before their financial year-end on March 31st, but they also admit they can only provide feedback once every two weeks due to internal meetings.",

  "As a physician career strategist, a doctor says, 'Expand my private practice.' Write a business modeling scope that defines the specific ancillary services to be added, the marketing channels to be utilized, the partnership structures to be explored, and the financial projections required, ensuring the expansion is profitable and sustainable.",

  "We need a landing page that converts. It should have a modern look and feel, integrate with our CRM, and be ready for the seed round presentation in two weeks.",

  "We want to automate our scoping calls so the delivery team can act on them immediately. We heard about a solution that listens to call recordings and pulls out objectives and constraints. How much would this cost?",

  "I need some blog posts to help with my SEO. I want about five articles a month that make me look like a thought leader in the sustainable fashion space.",

  "We need a mobile app for our fitness platform. It should include workout plans, progress tracking, social features, and integration with wearable devices.",

  "A client wants a comprehensive marketing strategy for their new product launch. They need market research, content creation, and campaign management.",

  "I'm staring down a Friday deadline to fix our database architecture or we lose the entire contract. The client's initial request was vague on core features, and now scope creep is threatening to derail us.",

  "A client's initial brief states: Make it more strategic without defining the output. Explain why this vague request poses an unpriced consulting risk and formulate the specific question needed to distinguish between an advisory review and a paid strategic deliverable.",

  "Explain why the 'Open Questions' section is considered the most critical part of an AI-generated project brief for preventing scope disputes. If a freelancer skips the step of reviewing this section and shares a brief where the AI has 'smoothed over' ambiguities with plausible-sounding assumptions (e.g., assuming 'SEO is included' when the client only said 'we need visibility'), what specific type of project risk is created? Describe a scenario where this failure leads to a dispute over deliverables.",

  "I just finished a 60-minute kickoff call with a new client for a referral dashboard project. They mentioned a specific commission formula: Commission = Game Edge × Eligible Settled Wager × Commission Rate. In our verbal discussion, they seemed to want a text block explaining this, but I'm worried that just displaying the formula will confuse users.",

  "A small web development shop received this: 'We need an e-commerce site that can handle high traffic during sales. It needs to be fast and secure.' The client hasn't specified the platform, the number of SKUs, or the specific security requirements.",

  "I'm reviewing a client's initial request for a construction management platform, and it's dangerously vague. They simply listed high-level desires like '360-degree view,' 'cost control,' and 'effortless change management' for owners, GCs, and architects, but provided zero specifics on deliverables, data integration points, or acceptance criteria.",

  "We received a request from a prospective client to 'modernize our internal workflow,' but the email lacks any definition of done, specific feature requirements, or a hard deadline. They mentioned 'content ownership' in passing but didn't specify legal terms.",

  "'m reviewing the initial request for 'Project Renew' and I'm concerned about scope creep. The client mentioned finalizing concept development by April 1st and completing the prototype phase by May 10th, but the email lacks explicit details on deliverables, content ownership, and the definition of done."
];

export const MIN_REQUEST_CHARS = 20;
export const MIN_REQUEST_WORDS = 4;
export const MAX_REQUEST_CHARS = 12000;
