
import { useMemo } from "react";
import { Plus, Pencil, Minus } from "lucide-react";
import type { BriefAnalysis } from "../types/brief.ts";
import { getAnalysisHistory } from "../utils/analysisHistory.ts";

interface RequirementChangesProps {
  historyId: string;
}

interface RequirementChange {
  oldRequirement?: string;
  newRequirement: string;
  type: "NEW" | "MODIFIED";
}

function normalize(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function similarity(first: string, second: string): number {
  const firstWords = new Set(normalize(first).split(/\s+/).filter(Boolean));
  const secondWords = new Set(normalize(second).split(/\s+/).filter(Boolean));

  if (!firstWords.size || !secondWords.size) return 0;

  const common = [...firstWords].filter((word) => secondWords.has(word)).length;
  return common / new Set([...firstWords, ...secondWords]).size;
}

function compareRequirements(
  previous: BriefAnalysis,
  current: BriefAnalysis
): RequirementChange[] {
  const oldRequirements = previous.confirmedRequirements.map(
    (item) => item.requirement
  );

  const newRequirements = current.confirmedRequirements.map(
    (item) => item.requirement
  );

  const matchedOld = new Set<number>();
  const changes: RequirementChange[] = [];

  for (const newRequirement of newRequirements) {
    const exactIndex = oldRequirements.findIndex(
      (oldRequirement, index) =>
        !matchedOld.has(index) &&
        normalize(oldRequirement) === normalize(newRequirement)
    );

    if (exactIndex !== -1) {
      matchedOld.add(exactIndex);
      continue;
    }

    let bestIndex = -1;
    let bestScore = 0;

    oldRequirements.forEach((oldRequirement, index) => {
      if (matchedOld.has(index)) return;

      const score = similarity(oldRequirement, newRequirement);

      if (score > bestScore) {
        bestScore = score;
        bestIndex = index;
      }
    });

    if (bestIndex !== -1 && bestScore >= 0.45) {
      matchedOld.add(bestIndex);
      changes.push({
        type: "MODIFIED",
        oldRequirement: oldRequirements[bestIndex],
        newRequirement,
      });
    } else {
      changes.push({
        type: "NEW",
        newRequirement,
      });
    }
  }

  return changes;
}

export function RequirementChanges({
  historyId,
}: RequirementChangesProps) {
  const result = useMemo(() => {
    const item = getAnalysisHistory().find(
      (entry) => entry.id === historyId
    );

    const versions = item?.analysisVersions ?? [];

    if (versions.length < 2) {
      return null;
    }

    const previous = versions[versions.length - 2].analysis;
    const current = versions[versions.length - 1].analysis;

    return compareRequirements(previous, current);
  }, [historyId]);

  if (result === null) {
    return (
      <section className="bg-white border border-slate-200 rounded-2xl p-6">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          Requirement Changes
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          This is the first analysis version. Re-analyse this project after
          updating the client request to see requirement changes here.
        </p>
      </section>
    );
  }

  const newCount = result.filter((item) => item.type === "NEW").length;
  const modifiedCount = result.filter(
    (item) => item.type === "MODIFIED"
  ).length;

  return (
    <section
      aria-label="Requirement changes between analysis versions"
      className="bg-white border border-slate-200 rounded-2xl p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Requirement Changes
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Comparison with the previous AI analysis version.
          </p>
        </div>

        <div className="flex gap-2 text-xs font-semibold">
          <span className="rounded-lg bg-blue-50 text-blue-700 px-3 py-2">
            {newCount} New
          </span>
          <span className="rounded-lg bg-amber-50 text-amber-700 px-3 py-2">
            {modifiedCount} Modified
          </span>
        </div>
      </div>

      {result.length === 0 ? (
        <div className="mt-4 flex items-center gap-2 text-sm text-slate-600">
          <Minus className="w-4 h-4" />
          No new or modified confirmed requirements were detected.
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-slate-100">
          {result.map((change, index) => (
            <li key={`${change.type}-${index}`} className="py-4 first:pt-0 last:pb-0">
              {change.type === "NEW" ? (
                <>
                  <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 text-blue-700 px-2 py-1 text-xs font-bold">
                    <Plus className="w-3 h-3" />
                    NEW
                  </span>
                  <p className="mt-2 text-sm font-semibold text-slate-900">
                    {change.newRequirement}
                  </p>
                </>
              ) : (
                <>
                  <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 text-amber-700 px-2 py-1 text-xs font-bold">
                    <Pencil className="w-3 h-3" />
                    MODIFIED
                  </span>
                  <div className="mt-2 space-y-2">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        Previous requirement
                      </p>
                      <p className="text-sm text-slate-600 line-through">
                        {change.oldRequirement}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        Updated requirement
                      </p>
                      <p className="text-sm font-semibold text-slate-900">
                        {change.newRequirement}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
