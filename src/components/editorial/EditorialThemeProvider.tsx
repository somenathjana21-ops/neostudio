"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type EditorialTheme = "light" | "dark";

interface EditorialThemeContextValue {
  theme: EditorialTheme;
  setTheme: (next: EditorialTheme) => void;
  toggleTheme: () => void;
}

const STORAGE_KEY = "neostudio_theme";
const COOKIE_NAME = "neostudio_theme";

const EditorialThemeContext = createContext<EditorialThemeContextValue>({
  theme: "light",
  setTheme: () => {},
  toggleTheme: () => {},
});

/**
 * Tiny pre-paint script injected inside PublicLayout so dark mode applies
 * before first paint without reading cookies() on the server (keeps ISR).
 */
export const EDITORIAL_THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("${STORAGE_KEY}");if(t!=="dark"&&t!=="light"){var m=document.cookie.match(/(?:^|; )${COOKIE_NAME}=(dark|light)/);t=m?m[1]:"light";}document.documentElement.dataset.edTheme=t;}catch(e){document.documentElement.dataset.edTheme="light";}})();`;

function persistTheme(next: EditorialTheme) {
  document.documentElement.dataset.edTheme = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Ignore storage errors (private browsing, quota).
  }
  document.cookie = `${COOKIE_NAME}=${next}; path=/; max-age=31536000; samesite=lax`;
}

function readInitialClientTheme(): EditorialTheme {
  if (typeof document === "undefined") return "light";
  const attr = document.documentElement.dataset.edTheme;
  if (attr === "dark" || attr === "light") return attr;
  return "light";
}

export function EditorialThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<EditorialTheme>("light");

  useEffect(() => {
    const initial = readInitialClientTheme();
    document.documentElement.dataset.edTheme = initial;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setThemeState(initial);
  }, []);

  const setTheme = useCallback((next: EditorialTheme) => {
    persistTheme(next);
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: EditorialTheme = prev === "dark" ? "light" : "dark";
      persistTheme(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ theme, setTheme, toggleTheme }),
    [theme, setTheme, toggleTheme],
  );

  return (
    <EditorialThemeContext.Provider value={value}>
      {children}
    </EditorialThemeContext.Provider>
  );
}

export function useEditorialTheme() {
  return useContext(EditorialThemeContext);
}
