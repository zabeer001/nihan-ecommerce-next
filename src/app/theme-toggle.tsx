"use client";

import { useSyncExternalStore } from "react";

const themeChange = "nihan-theme-change";

function subscribe(callback: () => void) {
  function syncSharedTheme() {
    const theme = document.cookie.match(/(?:^|;\s*)nihan-theme=(light|dark)(?:;|$)/)?.[1];
    if (theme) document.documentElement.dataset.theme = theme;
    callback();
  }

  function syncStoredTheme(event: StorageEvent) {
    if (event.key !== "nihan-theme" && event.key !== null) return;
    syncSharedTheme();
  }

  window.addEventListener(themeChange, callback);
  window.addEventListener("focus", syncSharedTheme);
  window.addEventListener("storage", syncStoredTheme);
  return () => {
    window.removeEventListener(themeChange, callback);
    window.removeEventListener("focus", syncSharedTheme);
    window.removeEventListener("storage", syncStoredTheme);
  };
}

function isLightTheme() {
  return document.documentElement.dataset.theme !== "dark";
}

export function ThemeToggle() {
  const light = useSyncExternalStore(subscribe, isLightTheme, () => true);

  function toggleTheme() {
    const theme = isLightTheme() ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    document.cookie = `nihan-theme=${theme}; Path=/; Max-Age=31536000; SameSite=Lax`;

    try {
      localStorage.setItem("nihan-theme", theme);
    } catch {
      // The current page still supports switching when storage is unavailable.
    }

    window.dispatchEvent(new Event(themeChange));
  }

  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label="Light theme"
      title={light ? "Switch to dark theme" : "Switch to light theme"}
      aria-pressed={light}
      onClick={toggleTheme}
    >
      <span aria-hidden="true">{light ? "☀" : "☾"}</span>
    </button>
  );
}
