import { Moon, Sun } from "lucide-react";
import type { Theme } from "../hooks/useTheme";

interface NavbarProps {
  theme: Theme;
  onToggleTheme: () => void;
  downloadUrl: string;
}

export function Navbar({ theme, onToggleTheme, downloadUrl }: NavbarProps) {
  const iconSrc = `${import.meta.env.BASE_URL}AppIcon.png`;

  return (
    <header className="sticky top-0 z-40 border-b border-black/8 bg-[#FBFBFD]/85 backdrop-blur-md dark:border-white/10 dark:bg-[#0B0B0D]/85">
      <div className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <a
          href="#top"
          className="flex shrink-0 items-center gap-2.5 text-[15px] font-semibold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7]"
        >
          <img
            src={iconSrc}
            alt=""
            width={28}
            height={28}
            className="h-7 w-7 rounded-[22%] shadow-xs"
          />
          <span>CleanKeys</span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-[13.5px] font-medium text-[#515154] md:flex dark:text-[#A1A1A6]"
        >
          <a href="#demo" className="transition-colors hover:text-[#1D1D1F] dark:hover:text-white">
            Demo
          </a>
          <a href="#setup" className="transition-colors hover:text-[#1D1D1F] dark:hover:text-white">
            Setup Guide
          </a>
          <a href="#privacy" className="transition-colors hover:text-[#1D1D1F] dark:hover:text-white">
            Privacy
          </a>
          <a href="#faq" className="transition-colors hover:text-[#1D1D1F] dark:hover:text-white">
            FAQ
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex h-8.5 w-8.5 cursor-pointer items-center justify-center rounded-lg border border-black/10 bg-white/70 text-[#515154] transition-colors hover:bg-black/5 hover:text-[#1D1D1F] dark:border-white/12 dark:bg-white/5 dark:text-[#A1A1A6] dark:hover:bg-white/10 dark:hover:text-white"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <a
            href="https://github.com/MonowarHusain/CleanKeys"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="CleanKeys on GitHub"
            title="View source on GitHub"
            className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-lg border border-black/10 bg-white/70 text-[#515154] transition-colors hover:bg-black/5 hover:text-[#1D1D1F] dark:border-white/12 dark:bg-white/5 dark:text-[#A1A1A6] dark:hover:bg-white/10 dark:hover:text-white"
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
              <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
          </a>

          <a
            href={downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8.5 items-center justify-center rounded-lg bg-[#0071E3] px-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#0077ED] dark:bg-[#2997FF] dark:hover:bg-[#40A3FF]"
          >
            Download
          </a>
        </div>
      </div>
    </header>
  );
}
