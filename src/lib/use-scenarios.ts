"use client";

import { useCallback, useEffect, useState } from "react";
import type { SavedScenario } from "@/lib/client-types";

export function useScenarios() {
  const [scenarios, setScenarios] = useState<SavedScenario[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/scenarios?limit=100", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load scenarios.");
      setScenarios(data.scenarios as SavedScenario[]);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load scenarios.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  return { scenarios, loading, error, refresh };
}
