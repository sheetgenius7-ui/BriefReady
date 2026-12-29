
import { useState } from "react";
import { Navbar } from "./components/Navbar.tsx";
import { HomePage } from "./components/HomePage.tsx";
import { RequestInputPage } from "./components/RequestInputPage.tsx";
import { AnalysisPage } from "./components/AnalysisPage.tsx";
import { HistoryPage } from "./components/HistoryPage.tsx";
import {
  SAMPLE_PROJECT_REQUESTS,
  type BriefAnalysis,
  type PageView,
} from "./types/brief.ts";
import { formatProjectBriefText } from "./utils/briefFormatter.ts";
import {
  addAnalysisVersion,
  addBriefVersion,
  createHistoryItem,
  getAnalysisHistory,
  saveAnalysisHistory,
  type AnalysisHistoryItem,
} from "./utils/analysisHistory.ts";
import { deleteRequirementStatuses } from "./utils/requirementTracking.ts";

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageView | "history">("home");
  const [projectRequest, setProjectRequest] = useState("");
  const [analysis, setAnalysis] = useState<BriefAnalysis | null>(null);

  // Stores the previous AI analysis when an existing project is re-analysed.
  const [previousAnalysis, setPreviousAnalysis] =
    useState<BriefAnalysis | null>(null);

  const [editedBriefText, setEditedBriefText] = useState("");
  const [isBriefEdited, setIsBriefEdited] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [history, setHistory] = useState<AnalysisHistoryItem[]>(() =>
    getAnalysisHistory()
  );

  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);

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

  const handleOpenHistory = () => {
    setCurrentPage("history");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleTrySample = () => {
    setErrorMessage(null);
    setProjectRequest(SAMPLE_PROJECT_REQUESTS[0]);
    setActiveHistoryId(null);
    setAnalysis(null);
    setPreviousAnalysis(null);
    setCurrentPage("input");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleReanalyseHistoryItem = (item: AnalysisHistoryItem) => {
    setProjectRequest(item.originalRequest);
    setAnalysis(item.analysis);
    setPreviousAnalysis(null);
    setActiveHistoryId(item.id);
    setEditedBriefText(formatProjectBriefText(item.analysis.projectBrief));
    setIsBriefEdited(false);
    setErrorMessage(null);
    setCurrentPage("input");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleStartReanalysis = () => {
    setErrorMessage(null);

    if (activeHistoryId) {
      const existingItem = history.find(
        (item) => item.id === activeHistoryId
      );

      if (existingItem) {
        setProjectRequest(existingItem.originalRequest);
      }
    }

    setCurrentPage("input");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAnalyse = async () => {
    if (!projectRequest.trim()) {
      setErrorMessage("Please enter a project request before analysing.");
      return;
    }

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

      let data: {
        analysis?: BriefAnalysis;
        error?: string;
        code?: string;
      } | null = null;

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

      if (
        !data ||
        typeof data !== "object" ||
        !data.analysis ||
        !data.analysis.projectBrief
      ) {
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

      const newAnalysis = data.analysis;
      const newBriefText = formatProjectBriefText(newAnalysis.projectBrief);

      const existingItem = activeHistoryId
        ? history.find((item) => item.id === activeHistoryId)
        : undefined;

      let updatedHistory: AnalysisHistoryItem[];
      let savedHistoryId: string;

      if (existingItem) {
        // Keep the previous analysis so the changes can be compared.
        setPreviousAnalysis(existingItem.analysis);

        let updatedItem = addAnalysisVersion(existingItem, newAnalysis);
        updatedItem = addBriefVersion(updatedItem, newBriefText);

        updatedHistory = history.map((item) =>
          item.id === existingItem.id ? updatedItem : item
        );

        savedHistoryId = existingItem.id;
      } else {
        setPreviousAnalysis(null);

        const newHistoryItem = createHistoryItem(
          projectRequest,
          newAnalysis,
          newBriefText
        );

        updatedHistory = [newHistoryItem, ...history];
        savedHistoryId = newHistoryItem.id;
      }

      setHistory(updatedHistory);
      saveAnalysisHistory(updatedHistory);

      setActiveHistoryId(savedHistoryId);
      setAnalysis(newAnalysis);
      setEditedBriefText(newBriefText);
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

    if (activeHistoryId) {
      const currentItem = history.find(
        (item) => item.id === activeHistoryId
      );

      if (currentItem) {
        const updatedItem = addBriefVersion(currentItem, text);

        if (updatedItem !== currentItem) {
          const updatedHistory = history.map((item) =>
            item.id === activeHistoryId ? updatedItem : item
          );

          setHistory(updatedHistory);
          saveAnalysisHistory(updatedHistory);
        }
      }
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
    setPreviousAnalysis(null);
    setEditedBriefText("");
    setIsBriefEdited(false);
    setActiveHistoryId(null);
    setErrorMessage(null);
    setCurrentPage("input");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRestoreVersion = (
    item: AnalysisHistoryItem,
    versionId: string
  ) => {
    const selectedVersion = item.versions.find(
      (version) => version.id === versionId
    );

    if (!selectedVersion) return;

    setProjectRequest(item.originalRequest);
    setAnalysis(item.analysis);
    setPreviousAnalysis(null);
    setEditedBriefText(selectedVersion.briefText);

    setIsBriefEdited(
      selectedVersion.briefText !==
        formatProjectBriefText(item.analysis.projectBrief)
    );

    setActiveHistoryId(item.id);
    setErrorMessage(null);
    setCurrentPage("analysis");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteHistory = (id: string) => {
    const updatedHistory = history.filter((item) => item.id !== id);

    setHistory(updatedHistory);
    saveAnalysisHistory(updatedHistory);

    deleteRequirementStatuses(id);

    if (activeHistoryId === id) {
      setActiveHistoryId(null);
      setAnalysis(null);
      setPreviousAnalysis(null);
      setEditedBriefText("");
      setIsBriefEdited(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar
        currentPage={currentPage === "history" ? "analysis" : currentPage}
        onNavigateHome={handleNavigateHome}
        onStartReviewing={handleStartReviewing}
        onOpenHistory={handleOpenHistory}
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

        {currentPage === "analysis" && analysis && activeHistoryId && (
          <AnalysisPage
            historyId={activeHistoryId}
            originalRequest={projectRequest}
            analysis={analysis}
            previousAnalysis={previousAnalysis}
            editedBriefText={editedBriefText}
            isBriefEdited={isBriefEdited}
            onUpdateBriefText={handleUpdateBriefText}
            onResetBriefText={handleResetBriefText}
            onBackToPrevious={handleBackToPrevious}
            onAnalyseAnother={handleAnalyseAnother}
            onReanalyse={handleStartReanalysis}
          />
        )}

        {currentPage === "history" && (
          <HistoryPage
            history={history}
            onBack={handleNavigateHome}
            onRestore={handleRestoreVersion}
            onDelete={handleDeleteHistory}
            onReanalyse={handleReanalyseHistoryItem}
          />
        )}
      </div>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs sm:text-sm text-slate-500">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-display font-semibold text-slate-900">
              BriefReady
            </span>
            <span aria-hidden="true">·</span>
            <span>Turn unclear client requests into clear project briefs.</span>
          </div>

          <p>
            AI-generated outputs require human review before client delivery.
          </p>
        </div>
      </footer>
    </div>
  );
}
