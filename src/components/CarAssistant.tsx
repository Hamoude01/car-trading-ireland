"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { BUYER_RESOURCES, type ChatAnswer, type ChatTurn } from "@/lib/carAssistant";
import { WHATSAPP_LINK } from "@/lib/socialLinks";

const STARTERS = ["What cars are in stock?", "What should I check on a used car?", "How does VRT work?"];
const euro = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const fieldClass = "w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-white placeholder:text-gray-400 focus-visible:outline-2 focus-visible:outline-accent";
type Exchange = { question: string; answer: ChatAnswer };

async function post<T>(payload: object): Promise<T> {
  const response = await fetch("/api/car-assistant", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data as T;
}

export default function CarAssistant() {
  const [open, setOpen] = useState(false);
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  const [leadOpen, setLeadOpen] = useState(false);
  const [enquiry, setEnquiry] = useState("");
  const [leadPending, setLeadPending] = useState(false);
  const [leadError, setLeadError] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const launcher = useRef<HTMLButtonElement>(null);
  const questionField = useRef<HTMLInputElement>(null);
  const scrollArea = useRef<HTMLDivElement>(null);
  const nameField = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) questionField.current?.focus();
  }, [open]);

  useEffect(() => {
    const area = scrollArea.current;
    if (open && area) area.scrollTop = area.scrollHeight;
  }, [exchanges, pending, leadOpen, whatsapp, open]);

  useEffect(() => {
    if (leadOpen) nameField.current?.focus();
  }, [leadOpen]);

  function close() {
    setOpen(false);
    launcher.current?.focus();
  }

  async function send(question: string) {
    const content = question.trim();
    if (!content || pending) return;
    setInput("");
    setPending(content);
    setError("");
    const messages = exchanges.slice(-4).flatMap(({ question, answer }): ChatTurn[] => [
      { role: "user", content: question }, { role: "assistant", content: answer.reply },
    ]);
    messages.push({ role: "user", content });
    try {
      const answer = await post<ChatAnswer>({ action: "chat", messages });
      setExchanges((previous) => [...previous, { question: content, answer }]);
    } catch (issue) {
      setInput((current) => current || content);
      setError(issue instanceof Error ? issue.message : "The assistant is temporarily unavailable.");
    } finally {
      setPending("");
    }
  }

  function showLead(title?: string) {
    if (title) setEnquiry(`I'd like to know more about the ${title}.`);
    setWhatsapp("");
    setLeadError("");
    setLeadOpen(true);
  }

  async function submitLead(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (leadPending) return;
    const form = new FormData(event.currentTarget);
    setLeadPending(true);
    setLeadError("");
    try {
      const data = await post<{ whatsapp: string }>({
        action: "lead", name: form.get("name"), contact: form.get("contact"), enquiry, consent: form.has("consent"),
      });
      setWhatsapp(data.whatsapp);
      setEnquiry("");
      setLeadOpen(false);
    } catch (issue) {
      setLeadError(issue instanceof Error ? issue.message : "Your enquiry could not be saved.");
    } finally {
      setLeadPending(false);
    }
  }

  return (
    <div onKeyDown={(event) => { if (open && event.key === "Escape") close(); }}>
      {open && (
        <section id="car-assistant-panel" role="region" aria-labelledby="car-assistant-heading" className="fixed bottom-[8.75rem] right-3 flex max-h-[min(38rem,calc(100dvh-10rem))] w-[min(24rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-accent/40 bg-[#161519] text-white shadow-2xl sm:right-5">
          <header className="flex shrink-0 items-center gap-3 border-b border-accent/25 bg-gradient-to-r from-[#322719] to-[#1d1b1e] px-4 py-3.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-accent/50 bg-accent/15 text-accent"><Sparkles className="size-4" aria-hidden="true" /></span>
            <div className="min-w-0 grow">
              <h2 id="car-assistant-heading" className="font-display text-lg leading-tight">Car buying assistant</h2>
              <p className="text-xs text-gray-300">Irish buying advice · AI assistant</p>
            </div>
            <button type="button" onClick={close} aria-label="Close car buying assistant" className="grid size-9 shrink-0 place-items-center rounded-lg text-gray-300 hover:bg-white/10 hover:text-white"><X className="size-5" /></button>
          </header>
          <div ref={scrollArea} className="min-h-0 grow overflow-y-auto overscroll-contain px-4 py-4 text-sm">
            <div role="log" aria-label="Conversation" className="space-y-3">
              <p className="mr-6 rounded-xl bg-white/[.07] p-3 leading-relaxed text-gray-100">Looking for a car in Ireland? Ask me about our stock, NCT, motor tax, importing or what to check before buying.</p>
              {!exchanges.length && !pending && (
                <div className="flex flex-wrap gap-2">
                  {STARTERS.map((starter) => <button type="button" key={starter} onClick={() => void send(starter)} className="rounded-full border border-accent/35 px-3 py-1.5 text-xs text-accent hover:bg-accent/15">{starter}</button>)}
                </div>
              )}
              {exchanges.map(({ question, answer }, index) => (
                <div key={index} className="space-y-2.5">
                  <p className="ml-8 break-words whitespace-pre-wrap rounded-xl bg-accent/15 p-3 text-[#fae5c0]">{question}</p>
                  <div className="mr-3 space-y-2.5 rounded-xl bg-white/[.07] p-3 leading-relaxed">
                    <p className="break-words whitespace-pre-wrap">{answer.reply}</p>
                    {answer.cars.map((car) => (
                      <div key={car.id} className="rounded-lg border border-white/10 bg-black/20 px-3 py-2.5">
                        <p className="font-semibold">{car.title}</p>
                        <p className="text-xs text-gray-300">{euro.format(car.price)}</p>
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-accent">
                          <Link href={`/cars/${encodeURIComponent(car.id)}`} onClick={close} className="inline-flex items-center gap-1 hover:underline">View car <ArrowRight className="size-3" /></Link>
                          <button type="button" onClick={() => showLead(car.title)} className="hover:underline">Enquire about this car</button>
                        </div>
                      </div>
                    ))}
                    {answer.resources.map((id) => (
                      <a key={id} href={BUYER_RESOURCES[id].href} target="_blank" rel="noopener noreferrer" className="flex w-fit items-center gap-1 text-xs text-accent hover:underline">{BUYER_RESOURCES[id].label} <ArrowUpRight className="size-3" /></a>
                    ))}
                    {answer.offerFollowUp && <button type="button" onClick={() => showLead(answer.cars.length === 1 ? answer.cars[0].title : undefined)} className="font-semibold text-accent hover:underline">Share my details</button>}
                  </div>
                </div>
              ))}
              {pending && <><p className="ml-8 break-words rounded-xl bg-accent/15 p-3 text-[#fae5c0]">{pending}</p><p className="text-xs text-gray-300">Checking your question…</p></>}
            </div>
            {error && <p role="alert" className="mt-3 rounded-lg bg-red-950/70 p-3 text-red-200">{error} <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="underline">Open WhatsApp</a></p>}
            {leadOpen && (
              <form onSubmit={submitLead} className="mt-4 space-y-2.5 rounded-xl border border-accent/30 bg-black/25 p-3">
                <div className="flex items-center justify-between gap-2"><h3 className="font-display text-lg">Ask the team to follow up</h3><button type="button" onClick={() => setLeadOpen(false)} disabled={leadPending} className="rounded p-1 text-gray-300" aria-label="Close enquiry form"><X className="size-4" /></button></div>
                <label className="block">Name<input ref={nameField} name="name" maxLength={100} autoComplete="name" required className={`mt-1 ${fieldClass}`} /></label>
                <label className="block">Email or phone<input name="contact" maxLength={160} required className={`mt-1 ${fieldClass}`} /></label>
                <label className="block">What are you interested in?<textarea name="enquiry" value={enquiry} onChange={(event) => setEnquiry(event.target.value)} rows={2} maxLength={600} required className={`mt-1 ${fieldClass}`} /></label>
                <label className="flex items-start gap-2 text-xs leading-relaxed text-gray-300"><input name="consent" type="checkbox" required className="mt-0.5 accent-accent" />I agree that Hamoude Car Trade may save these details and contact me about this enquiry.</label>
                {leadError && <p role="alert" className="text-xs text-red-300">{leadError}</p>}
                <button type="submit" disabled={leadPending} className="w-full rounded-lg bg-accent px-3 py-2 font-semibold text-black hover:bg-accent-hover disabled:opacity-60">{leadPending ? "Saving enquiry…" : "Save enquiry"}</button>
              </form>
            )}
            {whatsapp && (
              <div role="status" className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-950/35 p-3">
                <p className="font-semibold">Your enquiry is saved.</p>
                <p className="mt-1 text-xs leading-relaxed text-gray-300">You can also open WhatsApp with a draft. Tap Send there when you’re ready.</p>
                <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="mt-2.5 inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-3 py-2 font-semibold text-black"><MessageCircle className="size-4" /> Send to WhatsApp</a>
              </div>
            )}
          </div>
          <div className="shrink-0 border-t border-white/10 px-4 py-3">
            <form onSubmit={(event) => { event.preventDefault(); void send(input); }} className="flex gap-2">
              <input ref={questionField} aria-label="Your car buying question" value={input} onChange={(event) => setInput(event.target.value)} maxLength={500} className={fieldClass} placeholder="Ask a car-buying question…" />
              <button type="submit" aria-label="Send question" disabled={!input.trim() || !!pending} className="grid size-10 shrink-0 place-items-center self-center rounded-lg bg-accent text-black hover:bg-accent-hover disabled:opacity-45"><Send className="size-4" /></button>
            </form>
            <div className="mt-2 flex items-start justify-between gap-2 text-[11px] leading-snug text-gray-400"><p>AI can get things wrong. Keep personal details out of chat.</p><button type="button" className="shrink-0 text-accent hover:underline" onClick={() => showLead()}>Contact the team</button></div>
          </div>
        </section>
      )}
      <button ref={launcher} type="button" onClick={() => open ? close() : setOpen(true)} aria-label={open ? "Close car buying assistant" : "Open AI car buying assistant"} aria-expanded={open} aria-controls={open ? "car-assistant-panel" : undefined} className="grid size-14 place-items-center rounded-full bg-accent text-black shadow-xl shadow-black/40 transition-transform hover:scale-105 hover:bg-accent-hover active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
        {open ? <X className="size-6" /> : <span className="relative"><MessageCircle className="size-7" /><Sparkles className="absolute -top-1 -right-1 size-3.5 rounded-full bg-accent" /></span>}
      </button>
    </div>
  );
}
