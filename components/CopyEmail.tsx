"use client";

import { useState } from "react";

export default function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState("Copy address");
  return (
    <button type="button" className="button" aria-live="polite"
      onClick={async () => {
        try { await navigator.clipboard.writeText(email); setState("Address copied"); }
        catch { setState("Copy failed. Select the address above"); }
        setTimeout(() => setState("Copy address"), 3000);
      }}>
      {state}
    </button>
  );
}
