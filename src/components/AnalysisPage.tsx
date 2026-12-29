import { RequirementChanges } from "./RequirementChanges.tsx";
import { useState, type ChangeEvent } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Edit3,
  FilePlus2,
  HelpCircle,
  Info,
  MessageSquareText,
  RotateCcw,
} from "lucide-react";
import type { BriefAnalysis } from "../types/brief.ts";
import { RequirementStatusControl } from "./RequirementStatusControl.tsx";
import {
  copyToClipboard,
  downloadBriefAsTxt,
  formatClientQuestionsText,
  formatProjectBriefText,
} from "../utils/briefFormatter.ts";
import {
  downloadAnalysisAsPdf,
  downloadAnalysisAsDocx,
} from "../utils/documentexport.ts";

interface AnalysisPageProps {
  historyId: string;
  originalRequest: string;
  analysis: BriefAnalysis;
  editedBriefText: string;
  isBriefEdited: boolean;
  onUpdateBriefText: (text: string) => void;
  onResetBriefText: () => void;
  onBackToPrevious: () => void;
  onAnalyseAnother: () => void;
  onReanalyse: () => void;
}

export function AnalysisPage({
  historyId,
  originalRequest,
  analysis,
  editedBriefText,
  isBriefEdited,
  onUpdateBriefText,
  onResetBriefText,
  onBackToPrevious,
  onAnalyseAnother,
  onReanalyse,
}: AnalysisPageProps) {
  const [isEditingBrief, setIsEditingBrief] = useState(false);
  const [draftEditValue, setDraftEditValue] = useState(editedBriefText);
  const [showOriginalRequest, setShowOriginalRequest] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const questionsText = formatClientQuestionsText(analysis.clientQuestions);

  const showTemporaryFeedback = (type: "success" | "error", message: string) => {
    setFeedback({ type, message });
    window.setTimeout(() => {
      setFeedback((current) => (current?.message === message ? null : current));
    }, 4500);
  };

  const handleToggleEditBrief = () => {
    if (isEditingBrief) {
      onUpdateBriefText(draftEditValue);
      setIsEditingBrief(false);
    } else {
      setDraftEditValue(editedBriefText);
      setIsEditingBrief(true);
    }
  };

  const handleResetToAiDraft = () => {
    const fresh = formatProjectBriefText(analysis.projectBrief);
    setDraftEditValue(fresh);
    onResetBriefText();
  };

  const handleCopyBrief = async () => {
    const textToCopy = isEditingBrief ? draftEditValue : editedBriefText;

    if (isEditingBrief) {
      onUpdateBriefText(draftEditValue);
    }

    const result = await copyToClipboard(textToCopy);

    if (result.ok) {
      showTemporaryFeedback("success", "Project brief copied to clipboard.");
    } else {
      showTemporaryFeedback("error", result.error ?? "Failed to copy brief.");
    }
  };

  const handleCopyQuestions = async () => {
    const result = await copyToClipboard(questionsText);

    if (result.ok) {
      showTemporaryFeedback("success", "Client questions copied to clipboard.");
    } else {
      showTemporaryFeedback("error", result.error ?? "Failed to copy client questions.");
    }
  };

  const handleDownloadTxt = () => {
    const textToDownload = isEditingBrief ? draftEditValue : editedBriefText;

    if (isEditingBrief) {
      onUpdateBriefText(draftEditValue);
    }

    downloadBriefAsTxt(textToDownload, questionsText);
    showTemporaryFeedback("success", "Downloaded brief as TXT.");
  };

  const handleDownloadPdf = () => {
    const textToExport = isEditingBrief ? draftEditValue : editedBriefText;

    if (isEditingBrief) {
      onUpdateBriefText(draftEditValue);
    }

    try {
      downloadAnalysisAsPdf({
        originalRequest,
        analysis,
        briefText: textToExport,
      });

      showTemporaryFeedback("success", "Downloaded complete analysis as PDF.");
    } catch (error) {
      console.error("PDF export failed:", error);
      showTemporaryFeedback("error", "Failed to generate PDF.");
    }
  };

  const handleDownloadDocx = async () => {
    const textToExport = isEditingBrief ? draftEditValue : editedBriefText;

    if (isEditingBrief) {
      onUpdateBriefText(draftEditValue);
    }

    try {
      await downloadAnalysisAsDocx({
        originalRequest,
        analysis,
        briefText: textToExport,
      });

      showTemporaryFeedback("success", "Downloaded complete analysis as Word.");
    } catch (error) {
      console.error("Word export failed:", error);
      showTemporaryFeedback("error", "Failed to generate Word document.");
    }
  };

  const toggleChecklistItem = (idx: number) => {
    setCheckedItems((prev: Record<number, boolean>) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Top Navigation & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToPrevious}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors self-start cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Previous Page</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onReanalyse}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Re-analyse This Project</span>
          </button>

          <button
            type="button"
            onClick={onAnalyseAnother}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <FilePlus2 className="w-4 h-4" />
            <span>Analyse Another Request</span>
          </button>
        </div>
      </div>

      {/* Human Review Notice */}
      <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 flex items-start gap-3 text-sm text-blue-950">
        <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <p>
          <span className="font-semibold">Human review required:</span> AI-generated findings and
          project briefs are based strictly on the submitted text and should be reviewed before
          sending to your client.
        </p>
      </div>

      {/* Summary Counts Row */}
      <section aria-label="Analysis summary">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl px-5 py-4">
            <p className="text-xs font-medium text-slate-500">Confirmed Requirements</p>
            <p className="mt-1 font-mono text-2xl font-bold text-blue-600 tabular-nums">
              {analysis.confirmedRequirements.length}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl px-5 py-4">
            <p className="text-xs font-medium text-slate-500">Unclear Requirements</p>
            <p className="mt-1 font-mono text-2xl font-bold text-violet-600 tabular-nums">
              {analysis.unclearRequirements.length}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl px-5 py-4">
            <p className="text-xs font-medium text-slate-500">Missing Information</p>
            <p className="mt-1 font-mono text-2xl font-bold text-amber-600 tabular-nums">
              {analysis.missingInformation.length}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl px-5 py-4">
            <p className="text-xs font-medium text-slate-500">Client Questions</p>
            <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {analysis.clientQuestions.length}
            </p>
          </div>
        </div>
      </section>

      {/* Original Client Request */}
      <section className="bg-white border border-slate-200 rounded-xl">
        <button
          type="button"
          onClick={() => setShowOriginalRequest((prev) => !prev)}
          aria-expanded={showOriginalRequest}
          className="w-full px-5 py-3.5 flex items-center justify-between text-left text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
        >
          <span>View Original Client Request</span>
          {showOriginalRequest ? (
            <ChevronUp className="w-4 h-4 text-slate-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" />
          )}
        </button>

        {showOriginalRequest && (
          <div className="px-5 pb-4 pt-1 border-t border-slate-100">
            <p className="text-sm text-slate-600 whitespace-pre-wrap leading-relaxed">
              {originalRequest}
            </p>
          </div>
        )}
      </section>
        {/* Requirement Changes */}
<RequirementChanges historyId={historyId} />
      {/* Requirements Breakdown */}
      <section
        aria-label="Requirements breakdown"
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        {/* Confirmed Requirements */}
        <article className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0" />
              <h2 className="font-display text-lg font-semibold text-slate-900">
                1. Confirmed Requirements
              </h2>
            </div>

            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {analysis.confirmedRequirements.length} items
            </span>
          </div>

          {analysis.confirmedRequirements.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No explicit requirements could be confirmed from the input.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {analysis.confirmedRequirements.map((item, idx) => (
                <li
                  key={`${item.requirement}-${idx}`}
                  className="py-3.5 first:pt-0 last:pb-0"
                >
                  <p className="font-semibold text-sm text-slate-900">
                    {item.requirement}
                  </p>

                  <p className="mt-1.5 text-xs font-mono text-blue-800 bg-blue-50/80 rounded-lg px-2.5 py-1.5 inline-block">
                    &ldquo;{item.quotedPhrase}&rdquo;
                  </p>

                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    {item.explanation}
                  </p>

                  <RequirementStatusControl
                    historyId={historyId}
                    requirementId={item.requirement}
                  />
                </li>
              ))}
            </ul>
          )}
        </article>

        {/* Unclear Requirements */}
        <article className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-violet-600 shrink-0" />
              <h2 className="font-display text-lg font-semibold text-slate-900">
                2. Unclear Requirements
              </h2>
            </div>

            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {analysis.unclearRequirements.length} items
            </span>
          </div>

          {analysis.unclearRequirements.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No vague or ambiguous wording was detected in the request.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {analysis.unclearRequirements.map((item, idx) => (
                <li
                  key={`${item.requirement}-${idx}`}
                  className="py-3.5 first:pt-0 last:pb-0"
                >
                  <p className="font-semibold text-sm text-slate-900">
                    {item.requirement}
                  </p>
                  <p className="mt-1.5 text-xs font-mono text-violet-800 bg-violet-50/80 rounded-lg px-2.5 py-1.5 inline-block">
                    &ldquo;{item.quotedPhrase}&rdquo;
                  </p>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    {item.reasonForClarification}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </article>

        {/* Missing Information */}
        <article className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <HelpCircle className="w-5 h-5 text-amber-600 shrink-0" />
              <h2 className="font-display text-lg font-semibold text-slate-900">
                3. Missing Information
              </h2>
            </div>

            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {analysis.missingInformation.length} items
            </span>
          </div>

          {analysis.missingInformation.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No critical missing decisions were identified.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {analysis.missingInformation.map((item, idx) => (
                <li
                  key={`${item.item}-${idx}`}
                  className="py-3.5 first:pt-0 last:pb-0"
                >
                  <p className="font-semibold text-sm text-slate-900">{item.item}</p>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    {item.whyItMatters}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </article>

        {/* Client Questions */}
        <article className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <MessageSquareText className="w-5 h-5 text-blue-600 shrink-0" />
              <h2 className="font-display text-lg font-semibold text-slate-900">
                4. Client Questions
              </h2>
            </div>

            <button
              type="button"
              onClick={handleCopyQuestions}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Client Questions</span>
            </button>
          </div>

          {analysis.clientQuestions.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No follow-up client questions were needed.
            </p>
          ) : (
            <ol className="mt-4 divide-y divide-slate-100">
              {analysis.clientQuestions.map((q, idx) => (
                <li
                  key={`${q.question}-${idx}`}
                  className="py-3.5 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-slate-700 tabular-nums">
                      Q{String(idx + 1).padStart(2, "0")}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-medium ${
                        q.priority === "High"
                          ? "text-violet-700"
                          : q.priority === "Medium"
                            ? "text-blue-700"
                            : "text-slate-600"
                      }`}
                    >
                      {q.priority} priority
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{q.relatedTo}</span>
                  </div>

                  <p className="mt-1.5 text-sm font-medium text-slate-900 leading-relaxed">
                    {q.question}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </article>
      </section>

      {/* Advanced Requirement Intelligence */}
      <section aria-label="Advanced Requirement Intelligence" className="space-y-5">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Advanced Requirement Intelligence
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Additional analysis of requirement conflicts, dependencies, scope gaps and project risks.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Conflicting Requirements */}
          <article className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Conflicting Requirements
                </h3>
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {analysis.intelligence.conflictingRequirements.length} items
              </span>
            </div>

            {analysis.intelligence.conflictingRequirements.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                No conflicting requirements were identified.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {analysis.intelligence.conflictingRequirements.map((item, idx) => (
                  <li
                    key={`${item.requirement1}-${item.requirement2}-${idx}`}
                    className="py-3.5 first:pt-0 last:pb-0"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Conflict {idx + 1}
                      </p>
                      <span
                        className={`text-xs font-semibold rounded-full px-2.5 py-1 ${
                          item.severity === "High"
                            ? "bg-red-50 text-red-700"
                            : item.severity === "Medium"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.severity} severity
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-medium text-slate-900">
                      Requirement 1: {item.requirement1}
                    </p>
                    <p className="mt-1 text-sm font-medium text-slate-900">
                      Requirement 2: {item.requirement2}
                    </p>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {item.explanation}
                    </p>
                    <p className="mt-2 text-sm text-blue-800 leading-relaxed">
                      <span className="font-semibold">Suggested resolution:</span>{" "}
                      {item.suggestion}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </article>

          {/* Dependencies */}
          <article className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <Info className="w-5 h-5 text-blue-600 shrink-0" />
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Requirement Dependencies
                </h3>
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {analysis.intelligence.dependencies.length} items
              </span>
            </div>

            {analysis.intelligence.dependencies.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                No significant requirement dependencies were identified.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {analysis.intelligence.dependencies.map((item, idx) => (
                  <li
                    key={`${item.feature}-${item.dependsOn}-${idx}`}
                    className="py-3.5 first:pt-0 last:pb-0"
                  >
                    <p className="text-sm font-semibold text-slate-900">
                      {item.feature}
                    </p>
                    <p className="mt-1 text-sm text-blue-700">
                      Depends on: {item.dependsOn}
                    </p>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {item.explanation}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </article>

          {/* Scope Gaps */}
          <article className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <HelpCircle className="w-5 h-5 text-amber-600 shrink-0" />
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Scope Gaps
                </h3>
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {analysis.intelligence.scopeGaps.length} items
              </span>
            </div>

            {analysis.intelligence.scopeGaps.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                No significant project scope gaps were identified.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {analysis.intelligence.scopeGaps.map((item, idx) => (
                  <li
                    key={`${item.item}-${idx}`}
                    className="py-3.5 first:pt-0 last:pb-0"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        {item.item}
                      </p>
                      <span
                        className={`text-xs font-semibold rounded-full px-2.5 py-1 ${
                          item.importance === "High"
                            ? "bg-red-50 text-red-700"
                            : item.importance === "Medium"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.importance} importance
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {item.explanation}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </article>

          {/* Project Risks */}
          <article className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="w-5 h-5 text-orange-600 shrink-0" />
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Project Risks
                </h3>
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {analysis.intelligence.risks.length} items
              </span>
            </div>

            {analysis.intelligence.risks.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                No significant project risks were identified from the request.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {analysis.intelligence.risks.map((item, idx) => (
                  <li
                    key={`${item.risk}-${idx}`}
                    className="py-3.5 first:pt-0 last:pb-0"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        {item.risk}
                      </p>
                      <span
                        className={`text-xs font-semibold rounded-full px-2.5 py-1 ${
                          item.severity === "High"
                            ? "bg-red-50 text-red-700"
                            : item.severity === "Medium"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.severity} severity
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {item.explanation}
                    </p>
                    <p className="mt-2 text-sm text-blue-800 leading-relaxed">
                      <span className="font-semibold">Mitigation:</span>{" "}
                      {item.mitigation}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </article>
        </div>
      </section>

      {/* Generated Project Brief */}
      <section
        aria-label="Generated Project Brief"
        className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              Generated Project Brief
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500">
              <span>Grounded strictly in confirmed client requirements</span>
              {isBriefEdited && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-violet-700 font-medium">
                    Custom edits applied
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleEditBrief}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isEditingBrief
                  ? "bg-violet-600 text-white hover:bg-violet-700"
                  : "bg-slate-100 text-slate-800 hover:bg-slate-200"
              }`}
            >
              {isEditingBrief ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Save Brief Edits</span>
                </>
              ) : (
                <>
                  <Edit3 className="w-4 h-4" />
                  <span>Edit Brief</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCopyBrief}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              <span>Copy Brief</span>
            </button>

            <button
              type="button"
              onClick={handleCopyQuestions}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              <span>Copy Client Questions</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download PDF</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadDocx}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Word</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Brief as TXT</span>
            </button>
          </div>
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-4 rounded-xl border px-4 py-2.5 flex items-center gap-2 text-sm ${
              feedback.type === "success"
                ? "border-blue-200 bg-blue-50 text-blue-900"
                : "border-red-200 bg-red-50 text-red-800"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        {/* Brief Content */}
        {isEditingBrief ? (
          <div className="mt-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="brief-editor-textarea"
                className="text-sm font-medium text-slate-700"
              >
                Edit the project brief text directly before copying or downloading:
              </label>

              {isBriefEdited && (
                <button
                  type="button"
                  onClick={handleResetToAiDraft}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset to AI Draft</span>
                </button>
              )}
            </div>

            <textarea
              id="brief-editor-textarea"
              value={draftEditValue}
              onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                setDraftEditValue(e.target.value)
              }
              rows={20}
              className="w-full min-h-[420px] rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-3.5 font-mono text-xs sm:text-sm text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 leading-relaxed"
            />
          </div>
        ) : isBriefEdited ? (
          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">
                Showing your edited project brief
              </p>

              <button
                type="button"
                onClick={handleResetToAiDraft}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore Structured AI View</span>
              </button>
            </div>

            <pre className="whitespace-pre-wrap font-sans text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl p-5 leading-relaxed">
              {editedBriefText}
            </pre>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5 md:col-span-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  Project Overview
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {analysis.projectBrief.projectOverview}
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  Project Objectives
                </h3>
                <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
                  {analysis.projectBrief.projectObjectives.map((obj, idx) => (
                    <li key={idx}>{obj}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  Confirmed Deliverables
                </h3>
                <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
                  {analysis.projectBrief.confirmedDeliverables.map((deliv, idx) => (
                    <li key={idx}>{deliv}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  Confirmed Features
                </h3>
                <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
                  {analysis.projectBrief.confirmedFeatures.map((feat, idx) => (
                    <li key={idx}>{feat}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  Constraints
                </h3>
                <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
                  {analysis.projectBrief.constraints.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-sm font-semibold text-slate-900">Timeline</h3>
                <p
                  className={`text-sm ${
                    analysis.projectBrief.timeline.toLowerCase().includes("to be confirmed")
                      ? "font-medium text-violet-700"
                      : "text-slate-700"
                  }`}
                >
                  {analysis.projectBrief.timeline}
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  Responsibilities
                </h3>
                <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
                  {analysis.projectBrief.responsibilities.map((resp, idx) => (
                    <li key={idx}>{resp}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-5 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  Unresolved Decisions (To be confirmed)
                </h3>
                <ul className="list-disc list-inside space-y-1.5 text-sm text-violet-800">
                  {analysis.projectBrief.unresolvedDecisions.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  Project Completion Checklist
                </h3>
                <ul className="space-y-2">
                  {analysis.projectBrief.completionChecklist.map((step, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-slate-700"
                    >
                      <input
                        id={`checklist-${idx}`}
                        type="checkbox"
                        checked={Boolean(checkedItems[idx])}
                        onChange={() => toggleChecklistItem(idx)}
                        className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 cursor-pointer"
                      />
                      <label
                        htmlFor={`checklist-${idx}`}
                        className={`cursor-pointer select-none ${
                          checkedItems[idx] ? "line-through text-slate-400" : ""
                        }`}
                      >
                        {step}
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Navigation */}
        <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToPrevious}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Previous Page</span>
          </button>

          <button
            type="button"
            onClick={onAnalyseAnother}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors cursor-pointer"
          >
            <FilePlus2 className="w-4 h-4" />
            <span>Analyse Another Request</span>
          </button>
        </div>
      </section>
    </main>
  );
}
