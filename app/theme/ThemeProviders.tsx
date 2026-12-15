"use client";

import { ThemeProvider } from "@/lib/theme";
import { ReactNode } from "react";

type ProvidersProps = {
  children: ReactNode;
};

// Before: it received `initialTheme` from the server (the "theme" cookie). Now the theme is read
// in the browser (see RootDocument), so the pages can be static.
export function ThemeProviders({ children }: ProvidersProps) {
  return <ThemeProvider>{children}</ThemeProvider>;
}
