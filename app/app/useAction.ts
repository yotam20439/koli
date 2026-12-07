"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

/** POST JSON to an API route, track busy/error state, refresh the usage counter afterwards. */
export function useAction() {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function run<T = any>(key: string, url: string, body: unknown, method = "POST"): Promise<T | null> {
    setBusy(key);
    setError("");
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        router.push("/login");
        return null;
      }
      if (!res.ok) {
        setError(data.error || "משהו השתבש");
        return null;
      }
      router.refresh();
      return data as T;
    } catch {
      setError("אין חיבור לשרת. נסו שוב.");
      return null;
    } finally {
      setBusy(null);
    }
  }

  return { run, busy, error };
}
