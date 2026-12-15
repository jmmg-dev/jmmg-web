import { Moon, Sun } from "lucide-react";

type ThemeToggleProps = {
  onToggle: () => void;
};

/**
 * Both icons are rendered and CSS shows the right one (sun in dark mode, moon in light mode).
 * The HTML is static and always starts dark, so choosing the icon in React would show the wrong
 * one for an instant in light mode. Before: `theme === Theme.dark ? <Sun/> : <Moon/>`.
 */
export const ThemeToggle = ({ onToggle }: ThemeToggleProps) => {
  return (
    <button
      onClick={onToggle}
      className="cursor-pointer rounded-lg border border-border bg-secondary/50 p-2 text-muted-foreground transition-colors hover:text-foreground"
      aria-label="Toggle theme"
    >
      <Sun className="hidden h-4 w-4 dark:block" />
      <Moon className="h-4 w-4 dark:hidden" />
    </button>
  );
};
