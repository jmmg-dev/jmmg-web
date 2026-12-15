"use client";

import { Theme } from "@/models/enums";
import { createContext, useContext, useState, type ReactNode } from "react";

type ThemeContextType = {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

/**
 * Current theme, read from <html>: the script in RootDocument has already applied the "theme"
 * cookie before React starts. On the server (static HTML) it is always dark.
 * Before: the server read the cookie and passed it here as `initialTheme`.
 */
const readTheme = (): Theme =>
  typeof document !== "undefined" &&
  document.documentElement.classList.contains(Theme.light)
    ? Theme.light
    : Theme.dark;

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setThemeState] = useState<Theme>(readTheme);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);

    //Create a cookie to store the theme
    const maxAge = 60 * 60 * 24 * 365;
    document.cookie = `theme=${newTheme}; max-age=${maxAge}; path=/; SameSite=Lax`;

    // Apply the theme to the DOM immediately. Only the theme class changes: replacing the whole
    // className (as before) also removed the font variable classes from <html>.
    const root = document.documentElement;
    root.classList.remove(Theme.light, Theme.dark);
    root.classList.add(newTheme);
    root.style.colorScheme = newTheme;
  };

  const toggleTheme = () => {
    setTheme(readTheme() === Theme.dark ? Theme.light : Theme.dark);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// hook to use the theme
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
