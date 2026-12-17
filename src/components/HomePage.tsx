import {
  ArrowRight,
  CheckCircle2,
  FileText,
  HelpCircle,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";

interface HomePageProps {
  onStartReviewing: () => void;
  onTrySample: () => void;
}

export function HomePage({ onStartReviewing, onTrySample }: HomePageProps) {
  return (
    <main>
      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-sm font-medium text-violet-700 mb-3">
                Turn unclear client requests into clear project briefs.
              </p>

              <h1
                className="font-display font-bold tracking-tight text-slate-900 text-balance leading-[1.12]"
                style={{ fontSize: "clamp(2.25rem, 4vw, 3.5rem)" }}
              >
                Turn Client Requests Into Clear Project Briefs.
              </h1>

              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                BriefReady helps freelancers and small teams audit raw client messages before
                writing a single line of code. Separate confirmed scope from vague wording, uncover
                missing decisions, and draft client-ready questions in seconds.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onStartReviewing}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm sm:text-base font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  <span>Start Reviewing</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onTrySample}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm sm:text-base font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  Load Sample Request
                </button>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-500">
                <span>No assumptions added</span>
                <span aria-hidden="true">·</span>
                <span>Exact phrase quoting</span>
                <span aria-hidden="true">·</span>
                <span>No login required</span>
              </div>
            </div>

            {/* Visual Demonstration Card (Illustrative Workflow Overview) */}
            <div className="lg:col-span-5 flex flex-col justify-center">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col gap-5">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Illustrative Workflow Preview
                    </p>
                    <h2 className="text-base font-semibold text-slate-900 mt-0.5">
                      Zero-Assumption Audit
                    </h2>
                  </div>
                  <FileText className="w-5 h-5 text-blue-600 shrink-0" />
                </div>

                <div className="space-y-3 text-sm">
                  <div className="bg-white border border-slate-200 rounded-xl p-3.5">
                    <div className="flex items-center gap-2 text-blue-700 font-medium">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Confirmed Requirements</span>
                    </div>
                    <p className="mt-1 text-slate-600 text-xs leading-relaxed">
                      Extracts only explicit client statements paired with exact verbatim quotes.
                    </p>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-3.5">
                    <div className="flex items-center gap-2 text-violet-700 font-medium">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>Unclear Wording Flagged</span>
                    </div>
                    <p className="mt-1 text-slate-600 text-xs leading-relaxed">
                      Catches vague terms like &ldquo;modern&rdquo;, &ldquo;simple&rdquo;, or
                      &ldquo;ASAP&rdquo; before scope creep happens.
                    </p>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-3.5">
                    <div className="flex items-center gap-2 text-slate-800 font-medium">
                      <HelpCircle className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>Missing Decisions &amp; Questions</span>
                    </div>
                    <p className="mt-1 text-slate-600 text-xs leading-relaxed">
                      Marks unstated budgets, deadlines, and owners as &ldquo;To be
                      confirmed&rdquo;.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              How BriefReady Works
            </h2>
            <p className="mt-3 text-slate-600 leading-relaxed">
              A structured three-step review built to turn scattered messages into an actionable,
              honest project brief.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <p className="font-mono text-sm font-medium text-blue-600 tabular-nums">01.</p>
              <h3 className="mt-3 text-lg font-semibold text-slate-900">
                Paste the Client Request
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Copy an email, chat message, or proposal note directly into the reviewer. Use our
                built-in sample request if you want to test the flow immediately.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <p className="font-mono text-sm font-medium text-violet-600 tabular-nums">02.</p>
              <h3 className="mt-3 text-lg font-semibold text-slate-900">
                Separate Facts From Gaps
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                AI audits the exact wording, quoting confirmed items verbatim, flagging ambiguous
                phrases, and listing missing project decisions without inventing details.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <p className="font-mono text-sm font-medium text-blue-600 tabular-nums">03.</p>
              <h3 className="mt-3 text-lg font-semibold text-slate-900">
                Edit, Copy, or Export Brief
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Review the generated brief and prioritised client questions, edit any section
                inline, copy to your clipboard, or download as a clean TXT document.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* About & Trust Section */}
      <section id="about" className="py-16 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Built to Stop Scope Assumptions Early
              </h2>
              <p className="mt-4 text-slate-600 leading-relaxed">
                Most freelance delays and budget disputes begin at kickoff, when vague requests like
                &ldquo;build a professional site ASAP&rdquo; are silently interpreted as fixed
                deliverables. BriefReady enforces strict discipline: every unresolved decision is
                clearly marked <span className="font-medium text-slate-900">To be confirmed</span>{" "}
                until your client answers.
              </p>
            </div>

            <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2.5 text-slate-900 font-semibold">
                <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0" />
                <span>Privacy &amp; Human Review</span>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-600">
                <li>
                  No account or registration required—start reviewing immediately.
                </li>
                <li>
                  Client requests are not stored permanently on our servers.
                </li>
                <li>
                  AI-generated analyses and briefs always require human review before sending to a
                  client.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
