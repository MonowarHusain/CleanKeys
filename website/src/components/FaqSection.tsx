import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "Does it lock the Power / Touch ID button?",
    a: "No. Apple does not allow any Mac app to disable the physical Power / Touch ID button at the top-right corner of the keyboard. Simply avoid pressing down firmly on that key while wiping.",
  },
  {
    q: "Can I accidentally lock myself out of my Mac?",
    a: "No. Your trackpad and mouse stay fully active while locked, a floating Unlock Keyboard button stays visible on your screen, and quitting CleanKeys immediately restores normal typing.",
  },
  {
    q: "Why does macOS say “Apple could not verify CleanKeys”?",
    a: "Apple shows that standard prompt for free, independent apps downloaded outside the Mac App Store without a paid Apple Developer ID subscription. Clicking Open Anyway once in System Settings → Privacy & Security remembers your choice.",
  },
  {
    q: "How do I uninstall it completely?",
    a: "Quit CleanKeys from the menu bar and drag CleanKeys.app from your Applications folder to the Trash. There are no background daemons, launch agents, or helper files left behind.",
  },
  {
    q: "Is it really free forever?",
    a: "Yes. CleanKeys is 100% free and open source under the MIT License—with no subscriptions, trials, or paid upgrades.",
  },
];

export function FaqSection() {
  return (
    <section
      id="faq"
      className="border-t border-black/8 bg-[#F5F5F7] py-20 sm:py-24 dark:border-white/10 dark:bg-[#0B0B0D]"
    >
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-[#1D1D1F] sm:text-[34px] dark:text-[#F5F5F7]">
            Frequently Asked Questions
          </h2>
          <p className="mt-2.5 text-[16px] text-[#515154] dark:text-[#A1A1A6]">
            Clear, honest answers before you install.
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => (
            <details
              key={item.q}
              open={idx === 0}
              className="group rounded-2xl border border-black/8 bg-white px-5 py-4 shadow-2xs dark:border-white/10 dark:bg-[#141519]"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15.5px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                <span>{item.q}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-[#6E6E73] transition-transform group-open:rotate-180 dark:text-[#98989D]" />
              </summary>
              <p className="mt-3 text-[14.5px] leading-relaxed text-[#515154] dark:text-[#A1A1A6]">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
