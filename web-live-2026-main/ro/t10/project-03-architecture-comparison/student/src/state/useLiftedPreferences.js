import { useState } from "react";

const INITIAL_PREFERENCES = { compact: false, fontSize: 16 };
const ALLOWED_FONT_SIZES = new Set([16, 20, 24]);

export function useLiftedPreferences() {
  const [preferences, setPreferences] = useState(INITIAL_PREFERENCES);

  function toggleLayout() {
    setPreferences((prev) => ({ ...prev, compact: !prev.compact }));
  }

  function setFontSize(value) {
    if (!ALLOWED_FONT_SIZES.has(value)) {
      return;
    }
    setPreferences((prev) => ({ ...prev, fontSize: value }));
  }

  function reset() {
    setPreferences(INITIAL_PREFERENCES);
  }

  return {
    preferences,
    toggleLayout,
    setFontSize,
    reset,
  };
}
