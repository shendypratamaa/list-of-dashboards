import { MoonIcon, SunIcon } from "lucide-react";
import { ThemeButton } from "./theme-button";

/** Runs before the first paint, so a dark page never flashes white. */
export const THEME_SCRIPT = `
try {
  const saved = localStorage.getItem("theme");
  const dark = saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.classList.toggle("dark", dark);
} catch {}
`;

export function ThemeToggle() {
  return (
    <ThemeButton>
      <SunIcon className="hidden dark:block" />
      <MoonIcon className="dark:hidden" />
    </ThemeButton>
  );
}
