import { useState } from "react";
import { Navbar } from "./components/Navbar.tsx";
import { HomePage } from "./components/HomePage.tsx";
import { RequestInputPage } from "./components/RequestInputPage.tsx";
import { AnalysisPage } from "./components/AnalysisPage.tsx";
import {
  SAMPLE_PROJECT_REQUEST,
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
    setProjectRequest(SAMPLE_PROJECT_REQUEST);
    setCurrentPage("input");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAnalyse = async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ projectRequest }),
      });

      let data: { analysis?: BriefAnalysis; error?: string } | null = null;
      try {
        data = (await response.json()) as {
          analysis?: BriefAnalysis;
          error?: string;
        };
      } catch {
        throw new Error(
          "Received an invalid response from the server. Your input is preserved—please retry."
        );
      }

      if (!response.ok || !data?.analysis) {
        throw new Error(
          data?.error ||
            "Unable to analyse the project request right now. Please try again."
        );
      }

      setAnalysis(data.analysis);
      setEditedBriefText(formatProjectBriefText(data.analysis.projectBrief));
      setIsBriefEdited(false);
      setCurrentPage("analysis");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Network error while contacting the analysis service. Please retry.";
      setErrorMessage(message);
    } finally {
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
