import { Code2, Download } from "lucide-react";
import type { ReleaseInfo } from "../hooks/useLatestRelease";

interface HeroProps {
  release: ReleaseInfo;
}

export function Hero({ release }: HeroProps) {
  return (
    <section id="top" className="pt-14 pb-12 sm:pt-20 sm:pb-14">
      <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-[#515154] shadow-2xs dark:border-white/12 dark:bg-[#141417] dark:text-[#C7C7CC]">
          <span>Universal Binary</span>
          <span className="text-[#86868B]" aria-hidden="true">
            &bull;
          </span>
          <span>Apple Silicon (M1&ndash;M5) &amp; Intel</span>
        </div>

        <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight text-[#1D1D1F] sm:text-5xl lg:text-[56px] lg:leading-[1.08] dark:text-[#F5F5F7]">
          Freeze your Mac keyboard. Wipe away the dust.
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-relaxed text-[#515154] sm:text-[19px] dark:text-[#A1A1A6]">
          A free, offline menu bar app that temporarily locks your keys so you can clean your MacBook without closing tabs or typing gibberish.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href={release.downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0071E3] px-6 py-3 text-[15px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0077ED] dark:bg-[#2997FF] dark:hover:bg-[#40A3FF]"
          >
            <Download className="h-4 w-4" />
            <span>Download CleanKeys (.dmg)</span>
          </a>

          <a
            href="https://github.com/MonowarHusain/CleanKeys"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-black/12 bg-white px-5 py-3 text-[14.5px] font-medium text-[#1D1D1F] transition-colors hover:bg-black/4 dark:border-white/14 dark:bg-[#141417] dark:text-[#F5F5F7] dark:hover:bg-white/8"
          >
            <Code2 className="h-4 w-4 text-[#6E6E73] dark:text-[#98989D]" />
            <span>Inspect Source Code</span>
          </a>
        </div>

        <p className="mt-4 font-mono text-[12px] text-[#6E6E73] dark:text-[#8E8E93]">
          {release.version} &bull; macOS 13+ &bull; Universal (Apple Silicon &amp; Intel) &bull;{" "}
          {release.fileSizeLabel}
        </p>
      </div>
    </section>
  );
}
