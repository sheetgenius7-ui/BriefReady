
import {
  ArrowLeft,
  Clock,
  FileText,
  Trash2,
  RotateCcw,
  RefreshCw,
} from "lucide-react";
import type { AnalysisHistoryItem } from "../utils/analysisHistory.ts";

interface HistoryPageProps {
  history: AnalysisHistoryItem[];
  onBack: () => void;
  onRestore: (item: AnalysisHistoryItem, versionId: string) => void;
  onDelete: (id: string) => void;
  onReanalyse: (item: AnalysisHistoryItem) => void;
}

export function HistoryPage({
  history,
  onBack,
  onRestore,
  onDelete,
  onReanalyse,
}: HistoryPageProps) {
  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Analysis History
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Access your previously analysed client requests and saved versions.
          </p>
        </div>

        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
      </div>

      {history.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <FileText className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h2 className="font-semibold text-slate-800">
            No saved analyses yet
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            Your completed project analyses will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-slate-200 rounded-2xl p-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="font-semibold text-slate-900">
                    Project Analysis
                  </h2>

                  <p className="mt-2 text-sm text-slate-600 whitespace-pre-wrap">
                    {item.originalRequest.length > 220
                      ? `${item.originalRequest.slice(0, 220)}...`
                      : item.originalRequest}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(item.createdAt).toLocaleString()}
                    </span>

                    <span>
                      {item.versions.length} saved brief version(s)
                    </span>

                    <span>
                      {item.analysisVersions?.length ?? 1} AI analysis version(s)
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 self-start">
                  <button
                    onClick={() => onReanalyse(item)}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Re-analyse Project
                  </button>

                  <button
                    onClick={() => {
                      if (
                        window.confirm(
                          "Delete this saved analysis and all its versions?"
                        )
                      ) {
                        onDelete(item.id);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 text-sm text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100">
                <h3 className="text-sm font-semibold text-slate-700 mb-3">
                  Saved Brief Versions
                </h3>

                <div className="flex flex-wrap gap-2">
                  {item.versions.map((version) => (
                    <button
                      key={version.id}
                      onClick={() => onRestore(item, version.id)}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-sm text-slate-700"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Version {version.versionNumber}
                    </button>
                  ))}
                </div>

                <h3 className="text-sm font-semibold text-slate-700 mt-5 mb-3">
                  AI Analysis Versions
                </h3>

                <div className="flex flex-wrap gap-2">
                  {(item.analysisVersions ?? []).map((version) => (
                    <span
                      key={version.id}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-purple-200 bg-purple-50 text-sm text-purple-700"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Analysis {version.versionNumber}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
