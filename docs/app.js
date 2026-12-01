document.addEventListener("DOMContentLoaded", () => {
  // 1. Theme toggle (respects system preference by default, persists manual override)
  const themeToggle = document.getElementById("theme-toggle");
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("cleankeys-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const current = root.getAttribute("data-theme") || (systemDark ? "dark" : "light");
      const next = current === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("cleankeys-theme", next);
    });
  }

  // 2. Resolve latest GitHub release tag & .dmg asset gracefully (silent fallback to v1.0.0)
  const releasesFallback = "https://github.com/MonowarHusain/CleanKeys/releases";
  const versionBadges = document.querySelectorAll(".js-version-badge");
  const downloadLinks = document.querySelectorAll(".js-download-link");

  fetch("https://api.github.com/repos/MonowarHusain/CleanKeys/releases/latest", {
    headers: { Accept: "application/vnd.github+json" },
  })
    .then((res) => (res.ok ? res.json() : null))
    .then((release) => {
      if (!release) return;
      if (release.tag_name) {
        versionBadges.forEach((el) => {
          el.textContent = release.tag_name;
        });
      }
      const dmgAsset = Array.isArray(release.assets)
        ? release.assets.find((asset) => typeof asset.name === "string" && asset.name.endsWith(".dmg"))
        : null;
      const targetUrl = (dmgAsset && dmgAsset.browser_download_url) || release.html_url || releasesFallback;
      downloadLinks.forEach((link) => {
        link.setAttribute("href", targetUrl);
      });
    })
    .catch(() => {
      // Offline or rate-limited: fallback URLs & v1.0.0 badge remain intact with zero console errors.
    });

  // 3. Interactive macOS Menu Bar & Floating Unlock Simulator
  const sim = document.getElementById("mac-sim");
  const menuBarBtn = document.getElementById("sim-menubar-btn");
  const menuDropdown = document.getElementById("sim-menu-dropdown");
  const dropdownStatusText = document.getElementById("sim-dropdown-status-text");
  const menuToggleBtn = document.getElementById("sim-menu-toggle-btn");
  const floatingCard = document.getElementById("sim-floating-card");
  const floatingUnlockBtn = document.getElementById("sim-floating-unlock-btn");
  const quickToggle = document.getElementById("sim-quick-toggle");
  const stateHint = document.getElementById("sim-state-hint");
  const sandboxBox = document.getElementById("sim-sandbox");
  const typingInput = document.getElementById("sim-typing-input");
  const feedbackEl = document.getElementById("sim-feedback");

  if (!sim || !menuBarBtn || !menuDropdown || !typingInput) return;

  let isLocked = false;
  let feedbackTimer = null;

  function setMenuOpen(open) {
    menuDropdown.classList.toggle("is-open", open);
    menuBarBtn.setAttribute("aria-expanded", String(open));
  }

  function setLocked(locked) {
    isLocked = locked;
    sim.setAttribute("data-locked", String(locked));
    floatingCard.setAttribute("aria-hidden", String(!locked));
    setMenuOpen(false);

    if (locked) {
      dropdownStatusText.textContent = "Keyboard Locked";
      menuToggleBtn.textContent = "Unlock Keyboard";
      quickToggle.textContent = "Unlock Keyboard";
      stateHint.textContent = "Locked — try typing below";
      feedbackEl.textContent = "Keyboard frozen";
      feedbackEl.classList.add("is-blocked");
      typingInput.placeholder = "Keys are ignored while locked...";
      typingInput.focus();
    } else {
      dropdownStatusText.textContent = "Keyboard Unlocked";
      menuToggleBtn.textContent = "Lock Keyboard";
      quickToggle.textContent = "Lock Keyboard";
      stateHint.textContent = "Interactive preview — click Lock to test";
      feedbackEl.textContent = "Ready to type";
      feedbackEl.classList.remove("is-blocked");
      typingInput.placeholder = "Type anything here to test...";
    }
  }

  menuBarBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    setMenuOpen(!menuDropdown.classList.contains("is-open"));
  });

  document.addEventListener("click", (e) => {
    if (!menuDropdown.contains(e.target) && e.target !== menuBarBtn) {
      setMenuOpen(false);
    }
  });

  menuToggleBtn.addEventListener("click", () => setLocked(!isLocked));
  quickToggle.addEventListener("click", () => setLocked(!isLocked));
  floatingUnlockBtn.addEventListener("click", () => setLocked(false));

  function showBlockedPulse() {
    sandboxBox.classList.remove("is-pulsing");
    void sandboxBox.offsetWidth; // restart CSS pulse cleanly
    sandboxBox.classList.add("is-pulsing");
    feedbackEl.textContent = "Keystroke safely ignored";
    feedbackEl.classList.add("is-blocked");
    clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(() => {
      if (isLocked) {
        feedbackEl.textContent = "Keyboard frozen";
      }
    }, 1100);
  }

  typingInput.addEventListener("keydown", (e) => {
    if (!isLocked) return;
    // Allow Tab focus navigation so keyboard accessibility of the page itself isn't trapped
    if (e.key === "Tab") return;
    e.preventDefault();
    showBlockedPulse();
  });

  typingInput.addEventListener("beforeinput", (e) => {
    if (!isLocked) return;
    e.preventDefault();
    showBlockedPulse();
  });
});
