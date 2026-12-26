import type { ReactNode } from "react";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ThemeToggle } from "./theme-toggle";

type PageHeaderProps = { title: string; children?: ReactNode };

/** Holds the page's controls as children. On phones they move to their own row. */
export function PageHeader({ title, children }: PageHeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex min-h-12 shrink-0 flex-wrap items-center gap-2 border-b bg-background/85 px-4 py-2 backdrop-blur-md md:rounded-t-xl lg:px-6">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mx-1 h-4 data-vertical:self-auto" />
      <h1 className="text-base font-medium">{title}</h1>
      {children && <div className="order-last flex w-full gap-2 lg:order-none lg:ml-auto lg:w-auto">{children}</div>}
      <div className={children ? "ml-auto lg:ml-0" : "ml-auto"}>
        <ThemeToggle />
      </div>
    </header>
  );
}
