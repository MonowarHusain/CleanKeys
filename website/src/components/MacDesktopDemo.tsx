import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { BatteryCharging, Keyboard, Lock, ShieldCheck, Unlock, Wifi } from "lucide-react";

function formatKeyLabel(key: string): string {
  if (key === " ") return "Space";
  if (key === "Meta") return "⌘ Command";
  if (key === "Control") return "⌃ Control";
  if (key === "Alt") return "⌥ Option";
  if (key === "Shift") return "⇧ Shift";
  if (key === "Backspace") return "⌫ Delete";
  if (key === "Enter") return "↩ Return";
  if (key === "Escape") return "⎋ Esc";
  return key.length === 1 ? key.toUpperCase() : key;
}

function formatMacClock(date: Date): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
    .format(date)
    .replace(/,/g, "");
}

export function MacDesktopDemo() {
  const [isLocked, setIsLocked] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [noteText, setNoteText] = useState(
    "Click here and press any keys on your keyboard. Try locking CleanKeys first!"
  );
  const [blockedKey, setBlockedKey] = useState<string | null>(null);
  const [pulseTick, setPulseTick] = useState(0);
  const [clockText, setClockText] = useState(() => formatMacClock(new Date()));

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const updateClock = () => setClockText(formatMacClock(new Date()));
    updateClock();
    const id = window.setInterval(updateClock, 10000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        menuOpen &&
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        menuBtnRef.current &&
        !menuBtnRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [menuOpen]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const applyLockState = (nextLocked: boolean) => {
    setIsLocked(nextLocked);
    setMenuOpen(false);
    setBlockedKey(null);
    if (nextLocked) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  };

  const triggerBlockedFeedback = (keyLabel: string) => {
    setBlockedKey(keyLabel);
    setPulseTick((t) => t + 1);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setBlockedKey(null);
    }, 1400);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (!isLocked) return;
    if (e.key === "Tab") return; // Preserve keyboard navigation accessibility for the webpage
    e.preventDefault();
    triggerBlockedFeedback(formatKeyLabel(e.key));
  };

  const handleBeforeInput = (e: FormEvent<HTMLTextAreaElement>) => {
    if (!isLocked) return;
    e.preventDefault();
    triggerBlockedFeedback("Key");
  };

  return (
    <section id="demo" className="pb-20 sm:pb-24">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="overflow-hidden rounded-2xl border border-black/12 bg-[#ECEFF4] shadow-[0_24px_60px_rgba(0,0,0,0.08)] dark:border-white/12 dark:bg-[#131418] dark:shadow-[0_24px_64px_rgba(0,0,0,0.55)]">
          {/* Realistic macOS Menu Bar */}
          <div className="flex h-8.5 items-center justify-between border-b border-black/8 bg-white/85 px-3.5 text-[12px] backdrop-blur-md select-none dark:border-white/10 dark:bg-[#1E1F24]/90">
            <div className="flex items-center gap-3.5 text-[#1D1D1F] dark:text-[#F5F5F7]">
              <svg
                viewBox="0 0 170 170"
                width="12"
                height="12"
                fill="currentColor"
                aria-hidden="true"
                className="shrink-0"
              >
                <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.13-1.9-14.34-6.08-3.69-3.03-7.61-7.82-11.77-14.37-5.05-7.87-9.21-16.95-12.48-27.25-3.27-10.3-4.91-19.99-4.91-29.06 0-10.75 2.71-19.68 8.13-26.81 5.42-7.13 12.23-10.8 20.43-11.02 4.13 0 9.01 1.24 14.66 3.71 5.64 2.47 9.29 3.73 10.96 3.78 1.34 0 5.39-1.49 12.14-4.47 6.75-2.98 12.45-4.24 17.1-3.79 12.66 1.02 22.17 6.02 28.54 14.99-11.33 6.86-16.92 16.47-16.77 28.81.14 9.61 3.63 17.61 10.48 23.98 4.74 4.44 10.37 7.42 16.88 8.95-1.34 4.17-2.85 8.11-4.51 11.79zM119.22 31.01c0 7.51-2.75 14.53-8.24 21.05-6.64 7.76-14.67 12.25-23.38 11.54-.11-.89-.17-1.83-.17-2.81 0-7.21 3.14-14.92 8.75-21.37 2.8-3.21 6.37-5.88 10.7-8.01 4.33-2.12 8.43-3.29 12.29-3.51.04 1.04.05 2.08.05 3.11z" />
              </svg>
              <span className="font-semibold">Finder</span>
              <span className="hidden text-[#515154] sm:inline dark:text-[#A1A1A6]">File</span>
              <span className="hidden text-[#515154] sm:inline dark:text-[#A1A1A6]">Edit</span>
              <span className="hidden text-[#515154] sm:inline dark:text-[#A1A1A6]">View</span>
            </div>

            <div className="flex items-center gap-3">
              {/* Interactive CleanKeys Status Item */}
              <button
                ref={menuBtnRef}
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-label="CleanKeys menu bar icon"
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded px-2 py-0.5 text-[11px] font-bold tracking-wide transition-colors ${
                  isLocked
                    ? "bg-[#FF3B30]/14 text-[#FF3B30] dark:bg-[#FF453A]/18 dark:text-[#FF453A]"
                    : "text-[#1D1D1F] hover:bg-black/6 dark:text-[#F5F5F7] dark:hover:bg-white/10"
                }`}
              >
                {isLocked ? (
                  <>
                    <Lock className="h-3 w-3" />
                    <span>LOCKED</span>
                  </>
                ) : (
                  <Keyboard className="h-3.5 w-3.5" />
                )}
              </button>

              <Wifi className="h-3.5 w-3.5 text-[#1D1D1F]/80 dark:text-[#F5F5F7]/80" aria-hidden="true" />
              <BatteryCharging
                className="h-3.5 w-3.5 text-[#1D1D1F]/80 dark:text-[#F5F5F7]/80"
                aria-hidden="true"
              />
              <span className="font-medium tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
                {clockText}
              </span>
            </div>
          </div>

          {/* Desktop Stage */}
          <div className="relative p-5 sm:p-8">
            {/* Menu Bar Popover Dropdown */}
            {menuOpen && (
              <div
                ref={dropdownRef}
                role="menu"
                aria-label="CleanKeys menu bar dropdown"
                className="absolute top-2 right-5 z-30 w-52 rounded-xl border border-black/12 bg-white/95 p-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.14)] backdrop-blur-md sm:right-24 dark:border-white/15 dark:bg-[#23242A]/95 dark:shadow-[0_16px_40px_rgba(0,0,0,0.55)]"
              >
                <div
                  className={`flex items-center gap-2 px-2.5 py-1.5 text-[12px] font-semibold ${
                    isLocked
                      ? "text-[#FF3B30] dark:text-[#FF453A]"
                      : "text-[#6E6E73] dark:text-[#98989D]"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isLocked ? "bg-[#FF3B30] dark:bg-[#FF453A]" : "bg-[#8E8E93]"
                    }`}
                  />
                  <span>{isLocked ? "Keyboard Locked" : "Keyboard Unlocked"}</span>
                </div>
                <div className="my-1 h-px bg-black/8 dark:bg-white/10" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => applyLockState(!isLocked)}
                  className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[13px] font-medium text-[#1D1D1F] transition-colors hover:bg-[#0071E3] hover:text-white dark:text-[#F5F5F7] dark:hover:bg-[#2997FF]"
                >
                  <span>{isLocked ? "Unlock Keyboard" : "Lock Keyboard"}</span>
                </button>
                <div className="my-1 h-px bg-black/8 dark:bg-white/10" />
                <div className="px-2.5 py-1 text-[12.5px] text-[#8E8E93]">Quit</div>
              </div>
            )}

            {/* Top Interactive Action Strip */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => applyLockState(!isLocked)}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-[13.5px] font-semibold transition-colors ${
                    isLocked
                      ? "border border-[#FF3B30]/40 bg-[#FF3B30]/12 text-[#FF3B30] hover:bg-[#FF3B30]/18 dark:border-[#FF453A]/40 dark:bg-[#FF453A]/16 dark:text-[#FF453A]"
                      : "bg-[#1D1D1F] text-white hover:bg-[#333336] dark:bg-[#F5F5F7] dark:text-[#1D1D1F] dark:hover:bg-white"
                  }`}
                >
                  {isLocked ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                  <span>{isLocked ? "Unlock Keyboard" : "Try Locking Now"}</span>
                </button>
                <span className="text-[13px] text-[#6E6E73] dark:text-[#98989D]">
                  {isLocked
                    ? "Now click inside Notes below and press any key"
                    : "Or click the CleanKeys icon in the menu bar above"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              {/* Simulated Apple Notes Window */}
              <div className="lg:col-span-7">
                <div
                  key={pulseTick}
                  className={`overflow-hidden rounded-xl border bg-white shadow-sm transition-colors dark:bg-[#1C1D21] ${
                    blockedKey
                      ? "animate-blocked-pulse border-[#FF3B30]/60 dark:border-[#FF453A]/60"
                      : "border-black/10 dark:border-white/10"
                  }`}
                >
                  {/* Window Title Bar */}
                  <div className="flex items-center justify-between border-b border-black/8 bg-[#F7F7F9] px-3.5 py-2.5 dark:border-white/8 dark:bg-[#232429]">
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
                    </div>
                    <span className="text-[12px] font-medium text-[#6E6E73] dark:text-[#98989D]">
                      Notes &mdash; Cleaning Scratchpad
                    </span>
                    <div className="w-10" />
                  </div>

                  <div className="p-4">
                    <textarea
                      ref={inputRef}
                      rows={4}
                      value={noteText}
                      onChange={(e) => {
                        if (!isLocked) setNoteText(e.target.value);
                      }}
                      onKeyDown={handleKeyDown}
                      onBeforeInput={handleBeforeInput}
                      aria-label="Simulated macOS Notes typing area"
                      className="w-full resize-none border-0 bg-transparent text-[14.5px] leading-relaxed text-[#1D1D1F] placeholder-[#8E8E93] focus:outline-none dark:text-[#F5F5F7]"
                    />

                    {/* Live Typing / Blocked Status Pill Bar */}
                    <div className="mt-3 flex min-h-8 flex-wrap items-center justify-between gap-2 border-t border-black/6 pt-3 dark:border-white/8">
                      {isLocked ? (
                        <div className="inline-flex items-center gap-2 rounded-full bg-[#FF3B30]/10 px-3 py-1 text-[12px] font-semibold text-[#D70015] dark:bg-[#FF453A]/15 dark:text-[#FF6961]">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          <span>
                            {blockedKey
                              ? "Keystroke safely ignored — keep wiping"
                              : "Keyboard frozen — press keys to test"}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[12px] font-medium text-[#6E6E73] dark:text-[#8E8E93]">
                          Unlocked &mdash; keys type normally
                        </span>
                      )}

                      {isLocked && blockedKey && (
                        <span className="inline-flex items-center rounded-md border border-black/12 bg-[#F5F5F7] px-2 py-0.5 font-mono text-[11.5px] font-semibold text-[#1D1D1F] shadow-2xs dark:border-white/15 dark:bg-[#2C2D33] dark:text-[#F5F5F7]">
                          {blockedKey} blocked
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating "Keyboard Locked — Click to Unlock" HUD Card */}
              <div className="flex items-center justify-center lg:col-span-5">
                <div
                  aria-hidden={!isLocked}
                  className={`w-full max-w-xs rounded-2xl border border-black/12 bg-white/95 p-5 text-center shadow-[0_18px_40px_rgba(0,0,0,0.14)] backdrop-blur-md transition-all duration-200 dark:border-white/14 dark:bg-[#202127]/95 dark:shadow-[0_20px_44px_rgba(0,0,0,0.55)] ${
                    isLocked
                      ? "translate-y-0 scale-100 opacity-100"
                      : "pointer-events-none translate-y-1 scale-[0.98] opacity-40"
                  }`}
                >
                  <div className="mb-2 inline-flex items-center gap-2 text-[15.5px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        isLocked ? "bg-[#FF3B30] dark:bg-[#FF453A]" : "bg-[#8E8E93]"
                      }`}
                    />
                    <span>{isLocked ? "Keyboard Locked" : "Floating Unlock Card"}</span>
                  </div>

                  <p className="text-[12.5px] leading-relaxed text-[#515154] dark:text-[#A1A1A6]">
                    {isLocked
                      ? "Your keys are safely frozen for cleaning. Click the button below when you're ready to type again."
                      : "Appears automatically on your screen whenever CleanKeys is locked."}
                  </p>

                  <button
                    type="button"
                    disabled={!isLocked}
                    onClick={() => applyLockState(false)}
                    className="mt-4 w-full cursor-pointer rounded-xl bg-[#FF3B30] px-4 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#E0352B] disabled:cursor-default disabled:bg-black/10 disabled:text-[#8E8E93] dark:bg-[#FF453A] dark:hover:bg-[#FF5B52] dark:disabled:bg-white/10 dark:disabled:text-[#6E6E73]"
                  >
                    Unlock Keyboard
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
