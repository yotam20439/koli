"use client";
import Link from "next/link";
import { useState } from "react";

export function SaveDraftButton({ text, source = "writer" }: { text: string; source?: string }) {
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  if (state === "saved")
    return (
      <Link href="/app/drafts" className="btn secondary small">
        נשמר בטיוטות ←
      </Link>
    );
  return (
    <button
      className="btn secondary small"
      disabled={state === "saving"}
      onClick={async () => {
        setState("saving");
        const res = await fetch("/api/drafts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "create", text, source }),
        });
        setState(res.ok ? "saved" : "error");
      }}
    >
      {state === "error" ? "השמירה נכשלה" : "שמירה כטיוטה"}
    </button>
  );
}
