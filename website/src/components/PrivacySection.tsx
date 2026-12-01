import { useState } from "react";
import { Check, Copy, ExternalLink, EyeOff, FileCode2, MousePointerClick, WifiOff } from "lucide-react";
import type { ReleaseInfo } from "../hooks/useLatestRelease";

interface PrivacySectionProps {
  release: ReleaseInfo;
}

const EVENT_TAP_SNIPPET = `// Returning \`nil\` from a CGEventTap callback tells CoreGraphics to discard
// the event completely before delivery to any app. Key codes, characters,
// and modifier states are never inspected, stored, or logged.
if type == .keyDown || type == .keyUp || type == .flagsChanged || type.rawValue == 14 {
    return nil
}`;

const PRIVACY_PILLARS = [
  {
    icon: WifiOff,
    title: "100% Offline",
    description: "Zero network calls, zero telemetry, and no analytics or crash reporters.",
  },
  {
    icon: EyeOff,
    title: "Zero Keystroke Logging",
    description: "CleanKeys never reads, saves, or inspects which keys you press.",
  },
  {
    icon: MousePointerClick,
    title: "Trackpad Always Active",
    description: "Mouse movement and trackpad clicks pass straight through so you are never trapped.",
  },
  {
    icon: FileCode2,
    title: "Open Source (MIT)",
    description: "Single-file Swift app anyone can read and build from source in seconds.",
  },
];

export function PrivacySection({ release }: PrivacySectionProps) {
  const [copied, setCopied] = useState(false);

  const checksumDisplay = release.checksum ?? "shasum -a 256 CleanKeys-Universal.dmg";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(checksumDisplay);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in non-secure context; ignore gracefully.
    }
  };

  return (
    <section
      id="privacy"
      className="border-t border-black/8 bg-[#F5F5F7] py-20 sm:py-24 dark:border-white/10 dark:bg-[#0B0B0D]"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-[#1D1D1F] sm:text-[34px] dark:text-[#F5F5F7]">
            Built for Verifiable Trust
          </h2>
          <p className="mt-2.5 text-[16px] text-[#515154] dark:text-[#A1A1A6]">
            Any app that pauses your keyboard should prove it isn&apos;t watching what you type.
          </p>
        </div>

        {/* 4-Card Privacy Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PRIVACY_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="rounded-2xl border border-black/8 bg-white p-5 shadow-2xs dark:border-white/10 dark:bg-[#141519]"
              >
                <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#0071E3]/10 text-[#0071E3] dark:bg-[#2997FF]/15 dark:text-[#2997FF]">
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <h3 className="text-[15.5px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#515154] dark:text-[#A1A1A6]">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>

        {/* Plain-English Code Transparency Card */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-black/10 bg-white shadow-xs dark:border-white/12 dark:bg-[#141519]">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* macOS Code Window */}
            <div className="border-b border-black/8 bg-[#18191E] p-5 text-[#E5E7EB] lg:col-span-7 lg:border-r lg:border-b-0 dark:border-white/10">
              <div className="mb-3.5 flex items-center justify-between">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
                </div>
                <span className="font-mono text-[11.5px] text-[#9CA3AF]">
                  main.swift &mdash; lines 223&ndash;228
                </span>
              </div>
              <pre className="overflow-x-auto font-mono text-[12.5px] leading-relaxed text-[#E5E7EB]">
                <code>{EVENT_TAP_SNIPPET}</code>
              </pre>
            </div>

            {/* Plain-English Annotation */}
            <div className="flex flex-col justify-between p-6 lg:col-span-5">
              <div>
                <span className="inline-block rounded-full bg-[#34C759]/14 px-2.5 py-1 text-[11.5px] font-semibold text-[#1D8F4E] dark:text-[#32D74B]">
                  Plain-English Code Audit
                </span>
                <h3 className="mt-3 text-[18px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                  Nothing to hide, 6 lines to verify
                </h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-[#515154] dark:text-[#A1A1A6]">
                  This is the entire locking mechanism. When locked, CleanKeys tells macOS to discard the keypress&mdash;it never reads, saves, or sends what you pressed.
                </p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <a
                  href="https://github.com/MonowarHusain/CleanKeys/blob/main/main.swift#L191-L236"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-black/12 bg-[#FBFBFD] px-3.5 py-2 text-[13px] font-medium text-[#1D1D1F] transition-colors hover:bg-black/4 dark:border-white/14 dark:bg-[#1D1E24] dark:text-[#F5F5F7] dark:hover:bg-white/8"
                >
                  <span>Inspect main.swift</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#6E6E73]" />
                </a>
                <a
                  href="https://github.com/MonowarHusain/CleanKeys/blob/main/SECURITY.md"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-black/12 bg-[#FBFBFD] px-3.5 py-2 text-[13px] font-medium text-[#1D1D1F] transition-colors hover:bg-black/4 dark:border-white/14 dark:bg-[#1D1E24] dark:text-[#F5F5F7] dark:hover:bg-white/8"
                >
                  <span>Read SECURITY.md</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#6E6E73]" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Release Checksum Verification Bar */}
        <div className="mt-5 flex flex-col justify-between gap-3 rounded-xl border border-black/10 bg-white px-4 py-3.5 sm:flex-row sm:items-center dark:border-white/12 dark:bg-[#141519]">
          <div className="min-w-0">
            <div className="text-[12px] font-semibold text-[#515154] dark:text-[#A1A1A6]">
              {release.checksum
                ? `SHA-256 Checksum (${release.version})`
                : `Verify Download Checksum (${release.version})`}
            </div>
            <div className="mt-0.5 truncate font-mono text-[12.5px] text-[#1D1D1F] dark:text-[#F5F5F7]">
              {checksumDisplay}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-black/12 bg-[#FBFBFD] px-3 py-1.5 text-[12.5px] font-medium text-[#1D1D1F] transition-colors hover:bg-black/4 dark:border-white/14 dark:bg-[#1D1E24] dark:text-[#F5F5F7] dark:hover:bg-white/8"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#1D8F4E]" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
            <a
              href={release.checksumUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-black/12 bg-[#FBFBFD] px-3 py-1.5 text-[12.5px] font-medium text-[#0071E3] transition-colors hover:bg-black/4 dark:border-white/14 dark:bg-[#1D1E24] dark:text-[#2997FF] dark:hover:bg-white/8"
            >
              <span>.sha256 Asset</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
