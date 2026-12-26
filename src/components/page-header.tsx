import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ThemeToggle } from "./theme-toggle";

type PageHeaderProps = { title: string; children?: ReactNode };

/** Holds the page's filters as children. On phones they move to their own row. */
export function PageHeader({ title, children }: PageHeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex shrink-0 flex-wrap items-center gap-2 border-b bg-background/85 px-4 py-3 backdrop-blur-md lg:px-6">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mx-1 my-auto h-4" />
      <h1 className="font-medium">{title}</h1>
      <Badge variant="outline" className="ml-2">
        Sample project
      </Badge>
      {children && <div className="order-last flex w-full gap-2 sm:order-none sm:ml-auto sm:w-auto">{children}</div>}
      <div className={children ? "ml-auto sm:ml-0" : "ml-auto"}>
        <ThemeToggle />
      </div>
    </header>
  );
}
