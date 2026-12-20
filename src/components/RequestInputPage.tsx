import {
  AlertCircle,
  ArrowLeft,
  Eraser,
  FileText,
  Loader2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  MAX_REQUEST_CHARS,
  MIN_REQUEST_CHARS,
  MIN_REQUEST_WORDS,
  SAMPLE_PROJECT_REQUESTS,
} from "../types/brief.ts";

interface RequestInputPageProps {
  projectRequest: string;
  onChangeRequest: (value: string) => void;
  onAnalyse: () => void;
  onBack: () => void;
  isLoading: boolean;
  errorMessage: string | null;
  onClearError: () => void;
}

export function RequestInputPage({
  projectRequest,
  onChangeRequest,
  onAnalyse,
  onBack,
  isLoading,
  errorMessage,
  onClearError,
}: RequestInputPageProps) {
  const trimmed = projectRequest.trim();
  const charCount = projectRequest.length;
  const wordCount = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;

  const isTooShort =
    trimmed.length < MIN_REQUEST_CHARS || wordCount < MIN_REQUEST_WORDS;
  const isTooLong = charCount > MAX_REQUEST_CHARS;
  const canSubmit = !isLoading && !isTooShort && !isTooLong;

  const handleLoadSample = () => {
  onClearError();

  const randomIndex = Math.floor(
    Math.random() * SAMPLE_PROJECT_REQUESTS.length
  );

  onChangeRequest(SAMPLE_PROJECT_REQUESTS[randomIndex]);
};

  const handleClear = () => {
    onClearError();
    onChangeRequest("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (canSubmit) {
      onAnalyse();
    }
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="mb-6">
        <button
          type="button"
          onClick={onBack}
          disabled={isLoading}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 disabled:opacity-50 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>
      </div>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Paste Your Client&apos;s Project Request
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Paste the raw email, chat message, or brief below. BriefReady will separate
              confirmed requirements from ambiguities and missing information.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLoadSample}
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-violet-700 bg-violet-50 hover:bg-violet-100 border border-violet-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <FileText className="w-4 h-4" />
            <span>Load Sample Request</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="client-request-input" className="sr-only">
              Client project request
            </label>
            <textarea
              id="client-request-input"
              value={projectRequest}
              onChange={(e) => {
                if (errorMessage) {
                  onClearError();
                }
                onChangeRequest(e.target.value);
              }}
              disabled={isLoading}
              rows={10}
              placeholder="Example: We need a clean website for our dental clinic with appointment booking, dentist profiles, and a contact form. We want it live next month and can share clinic photos next week."
              className="w-full min-h-[240px] rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-3.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:opacity-60 leading-relaxed resize-y"
            />

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <div className="font-mono tabular-nums flex items-center gap-3">
                <span className={isTooLong ? "text-red-600 font-semibold" : ""}>
                  {charCount.toLocaleString()} / {MAX_REQUEST_CHARS.toLocaleString()} characters
                </span>
                <span aria-hidden="true">·</span>
                <span>{wordCount.toLocaleString()} words</span>
              </div>

              <div>
                {trimmed.length === 0 ? (
                  <span>Enter at least {MIN_REQUEST_CHARS} characters to analyse</span>
                ) : isTooShort ? (
                  <span className="text-amber-700 font-medium">
                    Please provide at least {MIN_REQUEST_CHARS} characters and {MIN_REQUEST_WORDS}{" "}
                    words
                  </span>
                ) : isTooLong ? (
                  <span className="text-red-600 font-medium">
                    Input exceeds the {MAX_REQUEST_CHARS.toLocaleString()} character limit
                  </span>
                ) : (
                  <span className="text-blue-700 font-medium">Ready for AI review</span>
                )}
              </div>
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2.5 text-sm text-red-800">
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Analysis could not be completed</p>
                  <p className="mt-0.5 text-red-700">{errorMessage}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={onAnalyse}
                disabled={!canSubmit}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-800 bg-white border border-red-300 hover:bg-red-100/60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retry Analysis</span>
              </button>
            </div>
          )}

          <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
            <button
              type="button"
              onClick={handleClear}
              disabled={isLoading || projectRequest.length === 0}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <Eraser className="w-4 h-4" />
              <span>Clear Input</span>
            </button>

            <button
              type="submit"
              disabled={!canSubmit}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm sm:text-base font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:text-slate-500 rounded-xl transition-colors whitespace-nowrap cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Analysing Request...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Analyse Request</span>
                </>
              )}
            </button>
          </div>
        </form>

        {isLoading && (
          <div
            aria-live="polite"
            className="mt-6 rounded-xl border border-blue-200 bg-blue-50/70 p-4 flex items-center gap-3 text-sm text-blue-900"
          >
            <Loader2 className="w-5 h-5 text-blue-600 animate-spin shrink-0" />
            <div>
              <p className="font-medium">Reviewing project requirements with AI...</p>
              <p className="text-xs text-blue-700 mt-0.5">
                Extracting confirmed statements, flagging ambiguous terms, and drafting client
                questions.
              </p>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
