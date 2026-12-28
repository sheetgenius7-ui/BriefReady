
import { jsPDF } from "jspdf";
import {
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from "docx";
import type { BriefAnalysis } from "../types/brief.ts";

interface ExportData {
  originalRequest: string;
  analysis: BriefAnalysis;
  briefText: string;
}

function buildExportContent({
  originalRequest,
  analysis,
  briefText,
}: ExportData): string[] {
  const lines: string[] = [];

  const heading = (text: string) => {
    lines.push("", `## ${text}`);
  };

  const item = (text: string) => {
    lines.push(`- ${text}`);
  };

  lines.push("# BRIEFREADY - PROJECT ANALYSIS REPORT");
  lines.push(`Generated on: ${new Date().toLocaleDateString()}`);

  heading("Original Client Request");
  lines.push(originalRequest || "Not available");

  heading("Confirmed Requirements");
  if (analysis.confirmedRequirements.length === 0) {
    lines.push("No confirmed requirements identified.");
  }
  analysis.confirmedRequirements.forEach((r) => {
    item(r.requirement);
    lines.push(`  Quoted phrase: "${r.quotedPhrase}"`);
    lines.push(`  Explanation: ${r.explanation}`);
  });

  heading("Unclear Requirements");
  if (analysis.unclearRequirements.length === 0) {
    lines.push("No unclear requirements identified.");
  }
  analysis.unclearRequirements.forEach((r) => {
    item(r.requirement);
    lines.push(`  Quoted phrase: "${r.quotedPhrase}"`);
    lines.push(`  Reason: ${r.reasonForClarification}`);
  });

  heading("Missing Information");
  if (analysis.missingInformation.length === 0) {
    lines.push("No missing information identified.");
  }
  analysis.missingInformation.forEach((r) => {
    item(r.item);
    lines.push(`  Why it matters: ${r.whyItMatters}`);
  });

  heading("Client Questions");
  if (analysis.clientQuestions.length === 0) {
    lines.push("No follow-up questions required.");
  }
  analysis.clientQuestions.forEach((q, index) => {
    item(`Q${index + 1}: ${q.question}`);
    lines.push(`  Priority: ${q.priority}`);
    lines.push(`  Related to: ${q.relatedTo}`);
  });

  heading("Advanced Requirement Intelligence");

  heading("Conflicting Requirements");
  if (analysis.intelligence.conflictingRequirements.length === 0) {
    lines.push("No conflicts identified.");
  }
  analysis.intelligence.conflictingRequirements.forEach((r) => {
    item(`${r.requirement1} vs ${r.requirement2}`);
    lines.push(`  Severity: ${r.severity}`);
    lines.push(`  Explanation: ${r.explanation}`);
    lines.push(`  Suggested resolution: ${r.suggestion}`);
  });

  heading("Requirement Dependencies");
  if (analysis.intelligence.dependencies.length === 0) {
    lines.push("No significant dependencies identified.");
  }
  analysis.intelligence.dependencies.forEach((r) => {
    item(r.feature);
    lines.push(`  Depends on: ${r.dependsOn}`);
    lines.push(`  Explanation: ${r.explanation}`);
  });

  heading("Scope Gaps");
  if (analysis.intelligence.scopeGaps.length === 0) {
    lines.push("No significant scope gaps identified.");
  }
  analysis.intelligence.scopeGaps.forEach((r) => {
    item(r.item);
    lines.push(`  Importance: ${r.importance}`);
    lines.push(`  Explanation: ${r.explanation}`);
  });

  heading("Project Risks");
  if (analysis.intelligence.risks.length === 0) {
    lines.push("No significant project risks identified.");
  }
  analysis.intelligence.risks.forEach((r) => {
    item(r.risk);
    lines.push(`  Severity: ${r.severity}`);
    lines.push(`  Explanation: ${r.explanation}`);
    lines.push(`  Mitigation: ${r.mitigation}`);
  });

  heading("Generated Project Brief");
  lines.push(briefText || "No project brief available.");

  lines.push(
    "",
    "--------------------------------------------------",
    "This report is AI-generated and should be reviewed by a human before being shared with the client."
  );

  return lines;
}

function createFileName(extension: string): string {
  const date = new Date().toISOString().slice(0, 10);
  return `BriefReady-Project-Report-${date}.${extension}`;
}

export function downloadAnalysisAsPdf(data: ExportData): void {
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const lines = buildExportContent(data);
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  const margin = 18;
  const usableWidth = pageWidth - margin * 2;
  let y = 20;

  lines.forEach((line) => {
    const isMainHeading = line.startsWith("# ");
    const isSubHeading = line.startsWith("## ");
    const content = line.replace(/^#{1,2}\s/, "");

    const fontSize = isMainHeading ? 17 : isSubHeading ? 12 : 9;
    const lineHeight = isMainHeading ? 9 : isSubHeading ? 7 : 5;

    pdf.setFont(
      "helvetica",
      isMainHeading || isSubHeading ? "bold" : "normal"
    );
    pdf.setFontSize(fontSize);

    const wrappedLines = pdf.splitTextToSize(content, usableWidth);

    if (y + wrappedLines.length * lineHeight > pageHeight - margin) {
      pdf.addPage();
      y = 20;
    }

    if (isMainHeading) {
      y += 3;
    } else if (isSubHeading) {
      y += 2;
    }

    pdf.text(wrappedLines, margin, y);
    y += wrappedLines.length * lineHeight + 1;
  });

  pdf.save(createFileName("pdf"));
}

export async function downloadAnalysisAsDocx(
  data: ExportData
): Promise<void> {
  const lines = buildExportContent(data);

  const paragraphs = lines.map((line) => {
    if (line.startsWith("# ")) {
      return new Paragraph({
        text: line.replace(/^# /, ""),
        heading: HeadingLevel.TITLE,
        spacing: { before: 200, after: 200 },
      });
    }

    if (line.startsWith("## ")) {
      return new Paragraph({
        text: line.replace(/^## /, ""),
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 240, after: 100 },
      });
    }

    if (line.startsWith("- ")) {
      return new Paragraph({
        children: [
          new TextRun({
            text: `• ${line.replace(/^- /, "")}`,
            size: 20,
          }),
        ],
        spacing: { after: 80 },
      });
    }

    return new Paragraph({
      children: [
        new TextRun({
          text: line || " ",
          size: 20,
        }),
      ],
      spacing: { after: 80 },
    });
  });

  const wordDocument = new Document({
    sections: [
      {
        properties: {},
        children: paragraphs,
      },
    ],
  });

  const blob = await Packer.toBlob(wordDocument);
  const url = URL.createObjectURL(blob);
  const link = window.document.createElement("a");

  link.href = url;
  link.download = createFileName("docx");

  window.document.body.appendChild(link);
  link.click();
  window.document.body.removeChild(link);

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}
