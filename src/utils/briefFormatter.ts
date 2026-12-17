import type { ClientQuestion, ProjectBrief } from "../types/brief.ts";

function formatList(items: string[], fallback = "To be confirmed"): string {
  if (!items || items.length === 0) {
    return `- ${fallback}`;
  }
  return items.map((item) => `- ${item}`).join("\n");
}

export function formatProjectBriefText(brief: ProjectBrief): string {
  const sections = [
    "BRIEFREADY — PROJECT BRIEF DRAFT",
    "(Generated from confirmed client statements; review before sharing.)",
    "",
    "1. PROJECT OVERVIEW",
    brief.projectOverview || "To be confirmed",
    "",
    "2. PROJECT OBJECTIVES",
    formatList(brief.projectObjectives),
    "",
    "3. CONFIRMED DELIVERABLES",
    formatList(brief.confirmedDeliverables),
    "",
    "4. CONFIRMED FEATURES",
    formatList(brief.confirmedFeatures),
    "",
    "5. CONSTRAINTS",
    formatList(brief.constraints),
    "",
    "6. TIMELINE",
    brief.timeline || "To be confirmed",
    "",
    "7. RESPONSIBILITIES",
    formatList(brief.responsibilities),
    "",
    "8. UNRESOLVED DECISIONS (TO BE CONFIRMED)",
    formatList(brief.unresolvedDecisions, "None remaining"),
    "",
    "9. PROJECT COMPLETION CHECKLIST",
    brief.completionChecklist.length > 0
      ? brief.completionChecklist.map((item) => `[ ] ${item}`).join("\n")
      : "[ ] To be confirmed",
  ];

  return sections.join("\n");
}

export function formatClientQuestionsText(questions: ClientQuestion[]): string {
  if (!questions || questions.length === 0) {
    return "No client questions generated.";
  }

  const lines = questions.map(
    (q, index) => `${index + 1}. [${q.priority} Priority] ${q.question} (Regarding: ${q.relatedTo})`
  );

  return ["QUESTIONS FOR CLIENT CLARIFICATION", "", ...lines].join("\n");
}

export async function copyToClipboard(
  text: string
): Promise<{ ok: boolean; error?: string }> {
  if (!text.trim()) {
    return { ok: false, error: "Nothing available to copy." };
  }

  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return { ok: true };
    } catch {
      // Fall through to legacy textarea copy attempt in restricted iframe contexts.
    }
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.top = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(textarea);

    if (copied) {
      return { ok: true };
    }
    return {
      ok: false,
      error: "Clipboard permission was denied by your browser. Please select and copy the text manually.",
    };
  } catch {
    return {
      ok: false,
      error: "Clipboard access is unavailable in this browser context. Please copy the text manually.",
    };
  }
}

export function downloadBriefAsTxt(briefText: string, questionsText: string): void {
  const fullDocument = `${briefText}\n\n----------------------------------------\n\n${questionsText}\n`;
  const blob = new Blob([fullDocument], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `briefready-project-brief-${dateStamp}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
