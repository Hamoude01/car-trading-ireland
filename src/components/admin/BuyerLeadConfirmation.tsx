"use client";

import { useEffect, useRef, useState } from "react";

export default function BuyerLeadConfirmation() {
  const started = useRef(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (started.current || !new URLSearchParams(window.location.hash.slice(1)).has("confirmation_token")) return;
    started.current = true;
    void import("@netlify/identity").then(({ handleAuthCallback }) => handleAuthCallback()).then((result) => {
      if (result?.type === "confirmation") window.location.replace("/admin/dashboard");
    }).catch(() => setError(true));
  }, []);

  return error ? <p role="alert" className="fixed top-24 right-4 z-50 max-w-xs rounded-xl border border-red-400/40 bg-[#321919] p-4 text-sm text-red-100">The inbox confirmation link is invalid or expired. Return to Messages to try again.</p> : null;
}
