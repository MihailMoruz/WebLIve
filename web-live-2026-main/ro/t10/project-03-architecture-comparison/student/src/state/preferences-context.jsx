import React, { createContext, useContext, useReducer } from "react";

const INITIAL_PREFERENCES = { compact: false, fontSize: 16 };
const ALLOWED_FONT_SIZES = new Set([16, 20, 24]);

const PreferencesContext = createContext(null);

export function preferencesReducer(state, action) {
  switch (action?.type) {
    case "layout/toggled":
      return { ...state, compact: !state.compact };
    case "font/selected":
      return ALLOWED_FONT_SIZES.has(action.payload)
        ? { ...state, fontSize: action.payload }
        : state;
    case "preferences/reset":
      return INITIAL_PREFERENCES;
    default:
      return state;
  }
}

export function PreferencesProvider({ children }) {
  const [preferences, dispatch] = useReducer(
    preferencesReducer,
    INITIAL_PREFERENCES
  );

  const value = {
    preferences,
    toggleLayout: () => dispatch({ type: "layout/toggled" }),
    setFontSize: (payload) => dispatch({ type: "font/selected", payload }),
    reset: () => dispatch({ type: "preferences/reset" }),
  };

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (context === null) {
    throw new Error(
      "usePreferences trebuie folosit în interiorul PreferencesProvider"
    );
  }
  return context;
}
