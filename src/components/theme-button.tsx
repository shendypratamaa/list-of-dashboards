"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

export function ThemeButton({ children }: { children: ReactNode }) {
  function toggle() {
    const dark = document.documentElement.classList.toggle("dark");
    localStorage.setItem("theme", dark ? "dark" : "light");
  }

  return (
    <Button variant="ghost" size="icon" aria-label="Switch between light and dark" onClick={toggle}>
      {children}
    </Button>
  );
}
