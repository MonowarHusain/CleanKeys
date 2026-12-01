import { FaqSection } from "./components/FaqSection";
import { FeatureGrid } from "./components/FeatureGrid";
import { Footer } from "./components/Footer";
import { Hero } from "./components/Hero";
import { MacDesktopDemo } from "./components/MacDesktopDemo";
import { Navbar } from "./components/Navbar";
import { PrivacySection } from "./components/PrivacySection";
import { SetupGuide } from "./components/SetupGuide";
import { useLatestRelease } from "./hooks/useLatestRelease";
import { useTheme } from "./hooks/useTheme";

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const release = useLatestRelease();

  return (
    <div className="min-h-screen bg-[#FBFBFD] text-[#1D1D1F] dark:bg-[#0B0B0D] dark:text-[#F5F5F7]">
      <Navbar theme={theme} onToggleTheme={toggleTheme} downloadUrl={release.downloadUrl} />
      <main>
        <Hero release={release} />
        <MacDesktopDemo />
        <SetupGuide />
        <PrivacySection release={release} />
        <FeatureGrid />
        <FaqSection />
      </main>
      <Footer release={release} />
    </div>
  );
}
