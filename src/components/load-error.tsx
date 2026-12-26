import { CloudAlertIcon, RotateCwIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <Empty role="alert" className="min-h-96 animate-in border duration-300 fade-in-0">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <CloudAlertIcon aria-hidden />
        </EmptyMedia>
        <EmptyTitle>The orders did not load</EmptyTitle>
        <EmptyDescription>Check your internet connection, then try again.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button onClick={onRetry}>
          <RotateCwIcon data-icon="inline-start" />
          Try again
        </Button>
      </EmptyContent>
    </Empty>
  );
}
