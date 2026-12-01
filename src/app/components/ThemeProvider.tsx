
"use client";

import {
  createContext,
  useContext,
  useCallback,
  ReactNode,
} from "react";

type Theme = "Light" | "Dark";

type ThemeContextType = {
  setTheme: (theme: Theme) => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(
  undefined
);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const setTheme = useCallback((theme: Theme) => {
    document.documentElement.classList.toggle("dark", theme === "Dark");
  }, []);

  return (
    <ThemeContext.Provider value={{ setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
}
