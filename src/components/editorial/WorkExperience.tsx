"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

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
 * Client boundary for the /work surface. The server owns the first paint;
 * this provider only resolves responsive fallback and persists the instant
 * polarity switch.
 */
export function WorkExperienceProvider({
  initialPolarity,
  initialView,
  canUseCorridor,
  children,
}: WorkExperienceProviderProps) {
  const [polarity, setPolarity] = useState<WorkPolarity>(initialPolarity);
  const [view, setView] = useState<WorkView>(initialView);
  const polarityRef = useRef<WorkPolarity>(initialPolarity);

  useEffect(() => {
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

  const togglePolarity = useCallback(() => {
    const next = polarityRef.current === "dark" ? "light" : "dark";
    polarityRef.current = next;
    document.cookie = `neostudio_work_polarity=${next}; path=/; max-age=31536000; samesite=lax`;
    setPolarity(next);
  }, []);

  const value = useMemo(
    () => ({ polarity, view, canUseCorridor, togglePolarity }),
    [canUseCorridor, polarity, togglePolarity, view],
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
