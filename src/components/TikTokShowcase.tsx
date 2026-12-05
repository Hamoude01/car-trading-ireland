import { ArrowUpRight } from "lucide-react";
import { TikTokIcon } from "@/components/SocialIcons";
import { TIKTOK_HANDLE, TIKTOK_PAGE } from "@/lib/socialLinks";

export default function TikTokShowcase() {
  return (
    <section aria-labelledby="tiktok-heading" className="border-y border-border bg-surface/40 py-16 sm:py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-9 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:px-8">
        <div>
          <p className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.24em] text-accent">
            <TikTokIcon className="size-4" /> On TikTok
          </p>
          <h2 id="tiktok-heading" className="mt-4 font-display text-4xl text-white sm:text-5xl">See our cars in action</h2>
          <p className="mt-4 max-w-sm leading-relaxed text-gray-400">
            Walkarounds, close-ups and new arrivals straight from {TIKTOK_HANDLE}.
          </p>
          <a href={TIKTOK_PAGE} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-full border border-accent/45 px-5 py-3 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-black">
            Follow on TikTok <ArrowUpRight className="size-4" />
          </a>
        </div>
        <iframe
          title="Latest videos from Hamoude Car Trade on TikTok"
          src={`https://www.tiktok.com/embed/${TIKTOK_HANDLE}`}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          allow="fullscreen"
          className="h-[420px] w-full rounded-2xl border border-white/10 bg-black/25 sm:h-[390px]"
        />
      </div>
    </section>
  );
}
