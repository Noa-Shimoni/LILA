export class WorkshopStoreError extends Error {
  constructor(message = "workshop store unavailable") {
    super(message);
    this.name = "WorkshopStoreError";
  }
}

export function getWorkshopDataEnv() {
  const value = process.env.WORKSHOP_DATA_ENV?.trim();
  if (value === "staging" || value === "production") {
    return value;
  }
  return null;
}

export function assertWorkshopDataEnv() {
  const dataEnv = getWorkshopDataEnv();
  const vercelEnv = process.env.VERCEL_ENV?.trim() || "";

  if (!dataEnv) {
    throw new WorkshopStoreError("WORKSHOP_DATA_ENV missing");
  }

  if (vercelEnv === "production" && dataEnv !== "production") {
    throw new WorkshopStoreError("production deploy must use production data");
  }

  if (vercelEnv !== "production" && dataEnv === "production") {
    throw new WorkshopStoreError("non-production environment cannot use production data");
  }
}

export function isAllowedWorkshopOrigin(originHeader: string | null, requestUrl: URL) {
  if (!originHeader) {
    return false;
  }
  try {
    const origin = new URL(originHeader);
    return origin.protocol === requestUrl.protocol && origin.host === requestUrl.host;
  } catch {
    return false;
  }
}

export function getSupabaseConfig() {
  assertWorkshopDataEnv();
  const url = process.env.SUPABASE_URL?.trim().replace(/\/$/, "") ?? "";
  const key = process.env.SUPABASE_SECRET_KEY?.trim() ?? "";
  if (!url || !key) {
    throw new WorkshopStoreError("supabase is not configured");
  }
  return { url, key };
}
