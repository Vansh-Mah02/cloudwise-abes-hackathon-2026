import test from "node:test";
import assert from "node:assert/strict";
import { withDatabaseRetry } from "@/lib/db-operation";

test("database operations retry a transient connection error once", async () => {
  let attempts = 0;
  const value = await withDatabaseRetry(async () => {
    attempts += 1;
    if (attempts === 1) throw Object.assign(new Error("temporary connection issue"), { errorCode: "P1001" });
    return "connected";
  });
  assert.equal(value, "connected");
  assert.equal(attempts, 2);
});

test("database operations do not retry non-transient errors", async () => {
  let attempts = 0;
  await assert.rejects(withDatabaseRetry(async () => {
    attempts += 1;
    throw Object.assign(new Error("missing row"), { code: "P2025" });
  }));
  assert.equal(attempts, 1);
});
