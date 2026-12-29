
import { useEffect, useState } from "react";
import {
  getRequirementStatuses,
  saveRequirementStatus,
  type RequirementStatus,
} from "../utils/requirementTracking.ts";

interface RequirementStatusControlProps {
  historyId: string;
  requirementId: string;
}

export function RequirementStatusControl({
  historyId,
  requirementId,
}: RequirementStatusControlProps) {
  const [status, setStatus] = useState<RequirementStatus>("Pending");

  useEffect(() => {
    const savedStatuses = getRequirementStatuses(historyId);
    setStatus(savedStatuses[requirementId] ?? "Pending");
  }, [historyId, requirementId]);

  const handleChange = (newStatus: RequirementStatus) => {
    setStatus(newStatus);
    saveRequirementStatus(historyId, requirementId, newStatus);
  };

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <label
        htmlFor={`requirement-status-${requirementId}`}
        className="text-xs font-medium text-slate-500"
      >
        Status:
      </label>

      <select
        id={`requirement-status-${requirementId}`}
        value={status}
        onChange={(event) =>
          handleChange(event.target.value as RequirementStatus)
        }
        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
          status === "Completed"
            ? "border-blue-200 bg-blue-50 text-blue-700"
            : status === "Approved"
              ? "border-violet-200 bg-violet-50 text-violet-700"
              : "border-amber-200 bg-amber-50 text-amber-700"
        }`}
      >
        <option value="Pending">Pending</option>
        <option value="Approved">Approved</option>
        <option value="Completed">Completed</option>
      </select>
    </div>
  );
}
