"use client";

import { useEffect, useState, type FormEvent } from "react";
import { login, logout, signup } from "@netlify/identity";
import { DEALER_EMAIL } from "@/lib/dealerContact";

type Lead = { id: string; name: string; contact: string; enquiry: string; createdAt: string };

async function getLeads(): Promise<Lead[] | null> {
  const response = await fetch("/api/buyer-leads", { cache: "no-store" });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error("The buyer inbox is temporarily unavailable.");
  return (await response.json()).leads;
}

export default function BuyerLeadInbox() {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getLeads().then((result) => { if (active) setLeads(result); })
      .catch(() => { if (active) setError("The buyer inbox is temporarily unavailable."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function authenticate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const password = String(new FormData(form).get("password") || "");
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (creating) {
        await signup(DEALER_EMAIL, password);
        form.reset();
        setNotice("Check the dealership inbox for a confirmation link before signing in.");
        setCreating(false);
      } else {
        await login(DEALER_EMAIL, password);
        const result = await getLeads();
        if (result === null) throw new Error("Unverified account");
        setLeads(result);
      }
    } catch {
      setError(creating ? "Could not start verification. If the account exists, confirm your email or sign in." : "Could not open the inbox. Check your password and confirm the dealership email first.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/buyer-leads?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (response.status === 401) setLeads(null);
      else if (!response.ok) throw new Error("Delete failed");
      else setLeads((current) => current?.filter((lead) => lead.id !== id) ?? null);
    } catch {
      setError("The enquiry could not be deleted. Please try again.");
    } finally {
      setSelected(null);
      setBusy(false);
    }
  }

  async function lockInbox() {
    setBusy(true);
    try {
      await logout();
      setLeads(null);
      setNotice("");
      setError("");
    } catch {
      setError("Sign-out failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="buyer-leads-heading" className="mb-8 rounded-2xl border border-border bg-white p-6 text-gray-900">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><p className="text-xs font-semibold uppercase tracking-widest text-[#795525]">Car buying assistant</p><h2 id="buyer-leads-heading" className="mt-1 text-2xl font-bold">Buyer enquiries</h2></div>
        {leads && <button type="button" disabled={busy} onClick={() => void lockInbox()} className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold hover:bg-gray-100">Lock inbox</button>}
      </div>
      {loading ? <p role="status" className="mt-3 text-sm text-gray-600">Loading enquiries…</p> : leads === null ? (
        <form onSubmit={authenticate} className="mt-3 max-w-md space-y-3">
          <p className="text-sm text-gray-600">Buyer contact details are protected by a separate sign-in using the verified dealership email.</p>
          <label className="block text-sm font-semibold">{creating ? "Create an inbox password" : "Inbox password"}<input key={String(creating)} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" type="password" name="password" minLength={creating ? 12 : undefined} autoComplete={creating ? "new-password" : "current-password"} required /></label>
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" disabled={busy} className="rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-black disabled:opacity-60">{busy ? "Working…" : creating ? "Send confirmation email" : "Unlock inbox"}</button>
            <button type="button" disabled={busy} onClick={() => { setCreating(!creating); setError(""); setNotice(""); }} className="text-sm font-semibold text-[#795525] underline">{creating ? "Back to sign-in" : "Set up inbox access"}</button>
          </div>
        </form>
      ) : leads.length === 0 ? <p className="mt-3 text-sm text-gray-600">No buyer enquiries yet.</p> : (
        <ul className="mt-4 grid gap-3">
          {leads.map((lead) => (
            <li key={lead.id} className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <div className="flex flex-wrap justify-between gap-2">
                <div className="min-w-0 break-words"><h3 className="font-semibold">{lead.name}</h3><p className="text-sm text-gray-700">{lead.contact}</p></div>
                <time dateTime={lead.createdAt} className="text-xs text-gray-500">{new Date(lead.createdAt).toLocaleString("en-IE", { dateStyle: "medium", timeStyle: "short" })}</time>
              </div>
              <p className="mt-2 break-words whitespace-pre-wrap text-sm text-gray-700">{lead.enquiry}</p>
              {selected === lead.id ? <div className="mt-2 flex gap-3 text-xs font-semibold"><button type="button" disabled={busy} onClick={() => void remove(lead.id)} className="text-red-700 underline">Confirm deletion</button><button type="button" disabled={busy} onClick={() => setSelected(null)} className="text-gray-700">Cancel</button></div> : <button type="button" onClick={() => setSelected(lead.id)} className="mt-2 text-xs font-semibold text-gray-600 hover:text-red-700 hover:underline">Delete enquiry</button>}
            </li>
          ))}
        </ul>
      )}
      {notice && <p role="status" className="mt-3 text-sm text-green-800">{notice}</p>}
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
    </section>
  );
}
