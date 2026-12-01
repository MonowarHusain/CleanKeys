import { useEffect, useState } from "react";

export interface ReleaseInfo {
  version: string;
  downloadUrl: string;
  releasesUrl: string;
  fileSizeLabel: string;
  checksum: string | null;
  checksumUrl: string;
}

const RELEASES_FALLBACK = "https://github.com/MonowarHusain/CleanKeys/releases";

const DEFAULT_RELEASE: ReleaseInfo = {
  version: "v1.0.0",
  downloadUrl: RELEASES_FALLBACK,
  releasesUrl: RELEASES_FALLBACK,
  fileSizeLabel: "~3.1 MB",
  checksum: null,
  checksumUrl: RELEASES_FALLBACK,
};

interface GitHubAsset {
  name: string;
  size: number;
  browser_download_url: string;
}

interface GitHubRelease {
  tag_name?: string;
  html_url?: string;
  assets?: GitHubAsset[];
}

export function useLatestRelease(): ReleaseInfo {
  const [release, setRelease] = useState<ReleaseInfo>(DEFAULT_RELEASE);

  useEffect(() => {
    let active = true;

    async function fetchRelease() {
      try {
        const res = await fetch(
          "https://api.github.com/repos/MonowarHusain/CleanKeys/releases/latest",
          { headers: { Accept: "application/vnd.github+json" } }
        );
        if (!res.ok) return;

        const data = (await res.json()) as GitHubRelease;
        const assets = Array.isArray(data.assets) ? data.assets : [];
        const dmgAsset = assets.find((a) => a.name.endsWith(".dmg"));
        const shaAsset = assets.find((a) => a.name.endsWith(".sha256"));

        const nextRelease: ReleaseInfo = {
          version: data.tag_name || DEFAULT_RELEASE.version,
          downloadUrl: dmgAsset?.browser_download_url || data.html_url || RELEASES_FALLBACK,
          releasesUrl: data.html_url || RELEASES_FALLBACK,
          fileSizeLabel: dmgAsset?.size
            ? `${(dmgAsset.size / (1024 * 1024)).toFixed(1)} MB`
            : DEFAULT_RELEASE.fileSizeLabel,
          checksum: null,
          checksumUrl: shaAsset?.browser_download_url || data.html_url || RELEASES_FALLBACK,
        };

        if (shaAsset?.browser_download_url) {
          try {
            const shaRes = await fetch(shaAsset.browser_download_url);
            if (shaRes.ok) {
              const shaText = await shaRes.text();
              const match = shaText.match(/[a-f0-9]{64}/i);
              if (match) {
                nextRelease.checksum = match[0];
              }
            }
          } catch {
            // Release asset downloads may redirect across origins with CORS restrictions; ignore silently.
          }
        }

        if (active) {
          setRelease(nextRelease);
        }
      } catch {
        // Offline or API rate-limited: fallback metadata stays intact cleanly.
      }
    }

    fetchRelease();
    return () => {
      active = false;
    };
  }, []);

  return release;
}
