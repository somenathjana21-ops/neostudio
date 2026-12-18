"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useEditorialTheme } from "./EditorialThemeProvider";

export type WorkView = "corridor" | "index";
export type WorkPolarity = "dark" | "light";

interface WorkExperienceValue {
  polarity: WorkPolarity;
  view: WorkView;
  canUseCorridor: boolean;
  togglePolarity: () => void;
}

const WorkExperienceContext = createContext<WorkExperienceValue | null>(null);

interface WorkExperienceProviderProps {
  initialPolarity: WorkPolarity;
  initialView: WorkView;
  canUseCorridor: boolean;
  children: ReactNode;
}

/**
 * Client boundary for the /work surface. Polarity follows the global
 * EditorialThemeProvider so switching dark/light mode in the header menu
 * propagates cleanly to both Corridor and Index views (defaulting to light).
 */
export function WorkExperienceProvider({
  initialPolarity,
  initialView,
  canUseCorridor,
  children,
}: WorkExperienceProviderProps) {
  const { theme, toggleTheme } = useEditorialTheme();
  const [view, setView] = useState<WorkView>(initialView);
  const [hydrated, setHydrated] = useState(false);
  const polarity: WorkPolarity = hydrated ? theme : initialPolarity;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHydrated(true);
    const mobile = window.matchMedia("(max-width: 767px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const resolveView = () => {
      setView(
        canUseCorridor && initialView === "corridor" && !mobile.matches && !reduced.matches
          ? "corridor"
          : "index",
      );
    };

    resolveView();
    mobile.addEventListener("change", resolveView);
    reduced.addEventListener("change", resolveView);
    return () => {
      mobile.removeEventListener("change", resolveView);
      reduced.removeEventListener("change", resolveView);
    };
  }, [canUseCorridor, initialView]);

  const value = useMemo(
    () => ({ polarity, view, canUseCorridor, togglePolarity: toggleTheme }),
    [canUseCorridor, polarity, toggleTheme, view],
  );

  return (
    <WorkExperienceContext.Provider value={value}>
      <div data-work-polarity={polarity} data-work-view={view}>
        {children}
      </div>
    </WorkExperienceContext.Provider>
  );
}

export function useWorkExperience() {
  const value = useContext(WorkExperienceContext);
  if (!value) {
    throw new Error("useWorkExperience must be used inside WorkExperienceProvider");
  }
  return value;
}
