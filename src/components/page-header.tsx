import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ThemeToggle } from "./theme-toggle";

export function PageHeader({ title }: { title: string }) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4 lg:px-6">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mx-1 my-auto h-4" />
      <h1 className="font-medium">{title}</h1>
      <Badge variant="outline" className="ml-2">
        Sample project
      </Badge>
      <div className="ml-auto">
        <ThemeToggle />
      </div>
    </header>
  );
}
