import type { ReleaseInfo } from "../hooks/useLatestRelease";

interface FooterProps {
  release: ReleaseInfo;
}

export function Footer({ release }: FooterProps) {
  return (
    <footer className="border-t border-black/8 bg-white py-8 dark:border-white/10 dark:bg-[#0E0F12]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-[13.5px] sm:flex-row sm:px-8">
        <p className="text-[#6E6E73] dark:text-[#8E8E93]">
          CleanKeys &bull; MIT License &bull; Built by Monowar Husain
        </p>

        <div className="flex flex-wrap items-center gap-5 text-[#515154] dark:text-[#A1A1A6]">
          <a
            href={release.releasesUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[#1D1D1F] dark:hover:text-white"
          >
            Releases
          </a>
          <a
            href="https://github.com/MonowarHusain/CleanKeys"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[#1D1D1F] dark:hover:text-white"
          >
            Source Code
          </a>
          <a
            href="https://github.com/MonowarHusain/CleanKeys/blob/main/SECURITY.md"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[#1D1D1F] dark:hover:text-white"
          >
            SECURITY.md
          </a>
          <a
            href="https://github.com/MonowarHusain/CleanKeys/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[#1D1D1F] dark:hover:text-white"
          >
            Report an Issue
          </a>
        </div>
      </div>
    </footer>
  );
}
