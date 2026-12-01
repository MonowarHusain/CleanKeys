import { AppWindow, Cpu, Lock, Trash2 } from "lucide-react";

const FEATURES = [
  {
    icon: AppWindow,
    red: false,
    title: "Menu Bar Native",
    description: "Lives quietly in your top menu bar and never takes up space in your Dock.",
  },
  {
    icon: Lock,
    red: true,
    title: "Red Visual Lock State",
    description: "Switches to a red LOCKED indicator and shows a floating Unlock button on screen.",
  },
  {
    icon: Cpu,
    red: false,
    title: "Universal Chip Support",
    description: "One single Universal download runs natively on Apple Silicon (M1–M5) and Intel Macs.",
  },
  {
    icon: Trash2,
    red: false,
    title: "Lightweight & Instant Uninstall",
    description: "Under 3 MB with zero background daemons—drag CleanKeys to the Trash anytime.",
  },
];

export function FeatureGrid() {
  return (
    <section className="border-t border-black/8 bg-white py-20 sm:py-24 dark:border-white/10 dark:bg-[#0E0F12]">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-[#1D1D1F] sm:text-[34px] dark:text-[#F5F5F7]">
            Designed to Stay Out of Your Way
          </h2>
          <p className="mt-2.5 text-[16px] text-[#515154] dark:text-[#A1A1A6]">
            Focused utility design with zero bloat or background overhead.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="rounded-2xl border border-black/8 bg-[#FBFBFD] p-6 shadow-2xs dark:border-white/10 dark:bg-[#141519]"
              >
                <div
                  className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl ${
                    feature.red
                      ? "bg-[#FF3B30]/12 text-[#FF3B30] dark:bg-[#FF453A]/16 dark:text-[#FF453A]"
                      : "bg-[#0071E3]/10 text-[#0071E3] dark:bg-[#2997FF]/15 dark:text-[#2997FF]"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-[17.5px] font-semibold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7]">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#515154] dark:text-[#A1A1A6]">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
