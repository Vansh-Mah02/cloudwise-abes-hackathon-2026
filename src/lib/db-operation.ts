const RETRYABLE_DATABASE_CODES = new Set(["P1001", "P1002", "P2024"]);

function getDatabaseErrorCode(error: unknown) {
  if (!error || typeof error !== "object") return undefined;
  const candidate = error as { code?: unknown; errorCode?: unknown; message?: unknown };
  if (typeof candidate.code === "string") return candidate.code;
  if (typeof candidate.errorCode === "string") return candidate.errorCode;
  if (typeof candidate.message === "string" && /can't reach database server|connect.*timed out|connection reset/i.test(candidate.message)) return "P1001";
  return undefined;
}

export async function withDatabaseRetry<T>(operation: () => Promise<T>, attempts = 2): Promise<T> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      if (attempt >= attempts || !RETRYABLE_DATABASE_CODES.has(getDatabaseErrorCode(error) ?? "")) throw error;
      await new Promise((resolve) => setTimeout(resolve, 350));
    }
  }
}
