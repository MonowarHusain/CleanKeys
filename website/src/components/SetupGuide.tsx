import { useState } from "react";
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, Folder, Minus, Plus, Shield } from "lucide-react";

interface SetupStep {
  id: number;
  tabLabel: string;
  title: string;
  description: string[];
  pathHint: string;
}

const STEPS: SetupStep[] = [
  {
    id: 0,
    tabLabel: "1. Install from .dmg",
    title: "Drag CleanKeys into Applications",
    description: [
      "Open the CleanKeys-Universal.dmg file you downloaded from GitHub Releases.",
      "Drag CleanKeys.app directly onto the Applications folder icon inside the window.",
    ],
    pathHint: "CleanKeys.dmg → Applications",
  },
  {
    id: 1,
    tabLabel: "2. First-Time Open",
    title: "Allow CleanKeys in Apple Gatekeeper",
    description: [
      "Because CleanKeys is free and independent, macOS asks once to confirm. Try opening CleanKeys once, then click Done on the prompt.",
      "Next, open System Settings → Privacy & Security, scroll to Security, and click Open Anyway.",
    ],
    pathHint: "System Settings → Privacy & Security → Open Anyway",
  },
  {
    id: 2,
    tabLabel: "3. Allow Accessibility",
    title: "Turn on Accessibility once",
    description: [
      "Apple protects your Mac by blocking apps from pausing your keyboard unless you approve it once during setup.",
      "Open Accessibility settings and flip the switch ON next to CleanKeys—it is only used when you click Lock.",
    ],
    pathHint: "System Settings → Privacy & Security → Accessibility → CleanKeys",
  },
];

export function SetupGuide() {
  const [activeStep, setActiveStep] = useState(0);
  const iconSrc = `${import.meta.env.BASE_URL}AppIcon.png`;
  const step = STEPS[activeStep];

  return (
    <section
      id="setup"
      className="border-t border-black/8 bg-white py-20 sm:py-24 dark:border-white/10 dark:bg-[#0E0F12]"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-[#1D1D1F] sm:text-[34px] dark:text-[#F5F5F7]">
            One-Minute Setup Guide
          </h2>
          <p className="mt-2.5 text-[16px] text-[#515154] dark:text-[#A1A1A6]">
            Three calm, one-time steps so macOS trusts CleanKeys.
          </p>
        </div>

        {/* Clickable Step Pills */}
        <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
          {STEPS.map((item) => {
            const selected = item.id === activeStep;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveStep(item.id)}
                className={`cursor-pointer rounded-full px-4 py-2 text-[13.5px] font-semibold transition-colors ${
                  selected
                    ? "bg-[#1D1D1F] text-white dark:bg-[#F5F5F7] dark:text-[#1D1D1F]"
                    : "border border-black/10 bg-[#F5F5F7] text-[#515154] hover:text-[#1D1D1F] dark:border-white/12 dark:bg-[#18191E] dark:text-[#A1A1A6] dark:hover:text-white"
                }`}
              >
                {item.tabLabel}
              </button>
            );
          })}
        </div>

        {/* Walkthrough Card */}
        <div className="grid grid-cols-1 items-center gap-8 rounded-2xl border border-black/10 bg-[#FBFBFD] p-6 shadow-xs lg:grid-cols-12 lg:p-9 dark:border-white/12 dark:bg-[#141519]">
          {/* Left Explanation */}
          <div className="lg:col-span-5">
            <span className="inline-block font-mono text-[12px] font-semibold uppercase tracking-wider text-[#0071E3] dark:text-[#2997FF]">
              Step {activeStep + 1} of {STEPS.length}
            </span>
            <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7]">
              {step.title}
            </h3>
            <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-[#515154] dark:text-[#A1A1A6]">
              {step.description.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-5 rounded-lg border border-black/8 bg-white px-3 py-2 font-mono text-[12px] text-[#515154] dark:border-white/10 dark:bg-[#1C1D22] dark:text-[#C7C7CC]">
              {step.pathHint}
            </div>

            {/* Next / Previous Controls */}
            <div className="mt-6 flex items-center gap-2.5">
              <button
                type="button"
                disabled={activeStep === 0}
                onClick={() => setActiveStep((s) => Math.max(0, s - 1))}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-black/12 bg-white px-3.5 py-2 text-[13px] font-medium text-[#1D1D1F] transition-colors hover:bg-black/4 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/14 dark:bg-[#1C1D22] dark:text-[#F5F5F7] dark:hover:bg-white/8"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                disabled={activeStep === STEPS.length - 1}
                onClick={() => setActiveStep((s) => Math.min(STEPS.length - 1, s + 1))}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#0071E3] px-3.5 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#0077ED] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#2997FF] dark:hover:bg-[#40A3FF]"
              >
                <span>Next Step</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right Mini macOS UI Illustration */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-black/12 bg-white shadow-[0_12px_30px_rgba(0,0,0,0.06)] dark:border-white/12 dark:bg-[#1A1B20] dark:shadow-[0_16px_36px_rgba(0,0,0,0.45)]">
              <div className="flex items-center justify-between border-b border-black/8 bg-[#F4F4F6] px-4 py-2.5 dark:border-white/10 dark:bg-[#22232A]">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
                </div>
                <span className="text-[12px] font-medium text-[#6E6E73] dark:text-[#98989D]">
                  {activeStep === 0
                    ? "CleanKeys.dmg"
                    : activeStep === 1
                    ? "System Settings — Privacy & Security"
                    : "System Settings — Accessibility"}
                </span>
                <div className="w-10" />
              </div>

              {/* Step 1 Illustration: DMG Window */}
              {activeStep === 0 && (
                <div className="flex min-h-56 flex-col items-center justify-center gap-6 p-8 sm:flex-row sm:gap-10">
                  <div className="flex flex-col items-center gap-2">
                    <img
                      src={iconSrc}
                      alt="CleanKeys app"
                      width={64}
                      height={64}
                      className="h-16 w-16 rounded-[22%] shadow-md"
                    />
                    <span className="text-[12.5px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                      CleanKeys.app
                    </span>
                  </div>

                  <div className="flex items-center justify-center rounded-full border border-[#0071E3]/25 bg-[#0071E3]/10 p-2.5 text-[#0071E3] dark:border-[#2997FF]/30 dark:bg-[#2997FF]/15 dark:text-[#2997FF]">
                    <ArrowRight className="h-5 w-5" />
                  </div>

                  <div className="flex flex-col items-center gap-2">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#0071E3]/25 bg-[#0071E3]/12 text-[#0071E3] dark:border-[#2997FF]/30 dark:bg-[#2997FF]/15 dark:text-[#2997FF]">
                      <Folder className="h-8 w-8" />
                    </div>
                    <span className="text-[12.5px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                      Applications
                    </span>
                  </div>
                </div>
              )}

              {/* Step 2 Illustration: Gatekeeper Open Anyway */}
              {activeStep === 1 && (
                <div className="min-h-56 p-6 sm:p-8">
                  <div className="mb-3 flex items-center gap-2 text-[12.5px] font-semibold text-[#515154] dark:text-[#A1A1A6]">
                    <Shield className="h-4 w-4 text-[#0071E3] dark:text-[#2997FF]" />
                    <span>Security</span>
                  </div>
                  <div className="rounded-xl border border-black/10 bg-[#FBFBFD] p-4 dark:border-white/10 dark:bg-[#22242B]">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div>
                        <p className="text-[13.5px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                          “CleanKeys” was blocked to protect your Mac.
                        </p>
                        <p className="mt-1 text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                          Click Open Anyway to allow CleanKeys on this Mac.
                        </p>
                      </div>
                      <span className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#0071E3] px-3.5 py-1.5 text-[12.5px] font-semibold text-white ring-4 ring-[#0071E3]/20 dark:bg-[#2997FF] dark:ring-[#2997FF]/25">
                        Open Anyway
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3 Illustration: Accessibility Toggle */}
              {activeStep === 2 && (
                <div className="min-h-56 p-6 sm:p-8">
                  <p className="mb-3 text-[12.5px] font-semibold text-[#515154] dark:text-[#A1A1A6]">
                    Allow the applications below to control your computer.
                  </p>
                  <div className="divide-y divide-black/8 overflow-hidden rounded-xl border border-black/10 bg-[#FBFBFD] dark:divide-white/10 dark:border-white/10 dark:bg-[#22242B]">
                    <div className="flex items-center justify-between px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={iconSrc}
                          alt=""
                          width={24}
                          height={24}
                          className="h-6 w-6 rounded-[22%]"
                        />
                        <span className="text-[13.5px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                          CleanKeys
                        </span>
                      </div>
                      <div
                        className="relative h-5.5 w-10 rounded-full bg-[#34C759] ring-4 ring-[#34C759]/20"
                        aria-label="CleanKeys accessibility switch enabled"
                      >
                        <span className="absolute top-0.5 right-0.5 h-4.5 w-4.5 rounded-full bg-white shadow-xs" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between bg-black/2 px-4 py-2.5 text-[#6E6E73] dark:bg-white/2 dark:text-[#8E8E93]">
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-black/10 bg-white dark:border-white/12 dark:bg-[#2C2D35]">
                          <Plus className="h-3 w-3" />
                        </span>
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-black/10 bg-white dark:border-white/12 dark:bg-[#2C2D35]">
                          <Minus className="h-3 w-3" />
                        </span>
                      </div>
                      <span className="text-[11.5px]">Only used while locked</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Collapsible Updating Callout */}
        <details className="group mx-auto mt-6 max-w-3xl rounded-xl border border-black/10 bg-[#FBFBFD] px-5 py-3.5 dark:border-white/12 dark:bg-[#141519]">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[14px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            <span>Updating from an older version?</span>
            <ChevronDown className="h-4 w-4 text-[#6E6E73] transition-transform group-open:rotate-180 dark:text-[#98989D]" />
          </summary>
          <p className="mt-2.5 text-[14px] leading-relaxed text-[#515154] dark:text-[#A1A1A6]">
            If macOS stops honoring your previous Accessibility grant after replacing{" "}
            <code className="rounded bg-black/5 px-1.5 py-0.5 dark:bg-white/10">CleanKeys.app</code>, open{" "}
            <strong>System Settings &rarr; Privacy &amp; Security &rarr; Accessibility</strong>, select{" "}
            <strong>CleanKeys</strong>, click the <strong>&ndash;</strong> (minus) button to remove the old entry, then click{" "}
            <strong>+</strong> to add the updated app.
          </p>
        </details>
      </div>
    </section>
  );
}
