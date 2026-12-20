import { useState } from "react";
import { Navbar } from "./components/Navbar.tsx";
import { HomePage } from "./components/HomePage.tsx";
import { RequestInputPage } from "./components/RequestInputPage.tsx";
import { AnalysisPage } from "./components/AnalysisPage.tsx";
import {
 SAMPLE_PROJECT_REQUESTS,
  type BriefAnalysis,
  type PageView,
} from "./types/brief.ts";
import { formatProjectBriefText } from "./utils/briefFormatter.ts";

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageView>("home");
  const [projectRequest, setProjectRequest] = useState("");
  const [analysis, setAnalysis] = useState<BriefAnalysis | null>(null);
  const [editedBriefText, setEditedBriefText] = useState("");
  const [isBriefEdited, setIsBriefEdited] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sampleIndex, setSampleIndex] = useState(0);
  const handleNavigateHome = (sectionId?: string) => {
    setCurrentPage("home");
    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleStartReviewing = () => {
    setErrorMessage(null);
    setCurrentPage("input");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleTrySample = () => {
    setErrorMessage(null);
    setProjectRequest(SAMPLE_PROJECT_REQUESTS[0]);
    setCurrentPage("input");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAnalyse = async () => {
    setIsLoading(true);
    setErrorMessage(null);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 42_000);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ projectRequest }),
        signal: controller.signal,
      });

      const contentType = response.headers.get("content-type") ?? "";
      const rawBody = await response.text();

      let data: { analysis?: BriefAnalysis; error?: string; code?: string } | null = null;
      if (rawBody.trim()) {
        try {
          data = JSON.parse(rawBody) as {
            analysis?: BriefAnalysis;
            error?: string;
            code?: string;
          };
        } catch {
          data = null;
        }
      }

      if (!response.ok) {
        if (data?.error) {
          throw new Error(data.error);
        }

        const trimmedBody = rawBody.trim().toLowerCase();
        const looksLikeHtml =
          contentType.includes("text/html") ||
          trimmedBody.startsWith("<!doctype") ||
          trimmedBody.startsWith("<html");

        if (response.status === 404 || looksLikeHtml) {
          throw new Error(
            `The analysis endpoint (/api/analyze) returned HTTP ${response.status}. Verify that the backend API is deployed and GEMINI_API_KEY is configured.`
          );
        }

        if (response.status === 504) {
          throw new Error(
            "The server timed out while waiting for the AI response (HTTP 504). Your input is preserved—please retry."
          );
        }

        throw new Error(
          `Server error (HTTP ${response.status}) while analysing your request. Your input is preserved—please retry.`
        );
      }

      if (!data || typeof data !== "object" || !data.analysis || !data.analysis.projectBrief) {
        const looksLikeHtml =
          contentType.includes("text/html") ||
          rawBody.trim().toLowerCase().startsWith("<!doctype") ||
          rawBody.trim().toLowerCase().startsWith("<html");

        if (looksLikeHtml) {
          throw new Error(
            "The server returned a webpage instead of JSON from /api/analyze. Check that your hosting provider supports serverless/Node API routes."
          );
        }

        throw new Error(
          "The server returned an unexpected response format. Your input is preserved—please retry."
        );
      }

      setAnalysis(data.analysis);
      setEditedBriefText(formatProjectBriefText(data.analysis.projectBrief));
      setIsBriefEdited(false);
      setCurrentPage("analysis");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setErrorMessage(
          "The analysis request timed out. Your input is preserved—please retry."
        );
      } else if (err instanceof TypeError) {
        setErrorMessage(
          "Network error while contacting the server. Check your connection and retry."
        );
      } else {
        const message =
          err instanceof Error
            ? err.message
            : "Unexpected error while contacting the analysis service. Please retry.";
        setErrorMessage(message);
      }
    } finally {
      window.clearTimeout(timeoutId);
      setIsLoading(false);
    }
  };

  const handleUpdateBriefText = (text: string) => {
    setEditedBriefText(text);
    if (analysis && text === formatProjectBriefText(analysis.projectBrief)) {
      setIsBriefEdited(false);
    } else {
      setIsBriefEdited(true);
    }
  };

  const handleResetBriefText = () => {
    if (analysis) {
      setEditedBriefText(formatProjectBriefText(analysis.projectBrief));
      setIsBriefEdited(false);
    }
  };

  const handleBackToPrevious = () => {
    setErrorMessage(null);
    setCurrentPage("input");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAnalyseAnother = () => {
    setProjectRequest("");
    setAnalysis(null);
    setEditedBriefText("");
    setIsBriefEdited(false);
    setErrorMessage(null);
    setCurrentPage("input");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar
        currentPage={currentPage}
        onNavigateHome={handleNavigateHome}
        onStartReviewing={handleStartReviewing}
      />

      <div className="flex-1">
        {currentPage === "home" && (
          <HomePage
            onStartReviewing={handleStartReviewing}
            onTrySample={handleTrySample}
          />
        )}

        {currentPage === "input" && (
          <RequestInputPage
            projectRequest={projectRequest}
            onChangeRequest={setProjectRequest}
            onAnalyse={handleAnalyse}
            onBack={() => handleNavigateHome()}
            isLoading={isLoading}
            errorMessage={errorMessage}
            onClearError={() => setErrorMessage(null)}
          />
        )}

        {currentPage === "analysis" && analysis && (
          <AnalysisPage
            originalRequest={projectRequest}
            analysis={analysis}
            editedBriefText={editedBriefText}
            isBriefEdited={isBriefEdited}
            onUpdateBriefText={handleUpdateBriefText}
            onResetBriefText={handleResetBriefText}
            onBackToPrevious={handleBackToPrevious}
            onAnalyseAnother={handleAnalyseAnother}
          />
        )}
      </div>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs sm:text-sm text-slate-500">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-display font-semibold text-slate-900">BriefReady</span>
            <span aria-hidden="true">·</span>
            <span>Turn unclear client requests into clear project briefs.</span>
          </div>
          <p>AI-generated outputs require human review before client delivery.</p>
        </div>
      </footer>
    </div>
  );
}
