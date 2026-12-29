
export type RequirementStatus = "Pending" | "Approved" | "Completed";

export interface RequirementStatusRecord {
  requirementId: string;
  status: RequirementStatus;
}

type StatusStore = Record<
  string,
  Record<string, RequirementStatusRecord>
>;

const STORAGE_KEY = "briefready_requirement_statuses";

function getStore(): StatusStore {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as StatusStore) : {};
  } catch (error) {
    console.error("Unable to read requirement statuses:", error);
    return {};
  }
}

export function getRequirementStatuses(
  historyId: string
): Record<string, RequirementStatus> {
  const store = getStore();
  const records = store[historyId];

  if (!records) return {};

  return Object.fromEntries(
    Object.values(records).map((record) => [
      record.requirementId,
      record.status,
    ])
  );
}

export function saveRequirementStatus(
  historyId: string,
  requirementId: string,
  status: RequirementStatus
): void {
  try {
    const store = getStore();
    const records = store[historyId] ?? {};

    records[requirementId] = {
      requirementId,
      status,
    };

    store[historyId] = records;

    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (error) {
    console.error("Unable to save requirement status:", error);
  }
}

export function deleteRequirementStatuses(historyId: string): void {
  try {
    const store = getStore();

    delete store[historyId];

    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (error) {
    console.error("Unable to delete requirement statuses:", error);
  }
}
