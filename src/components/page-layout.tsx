import type { ReactNode } from "react";

/**
 * The spacing of shadcn's dashboard block, with a width limit so cards keep their proportions on large monitors.
 * Each block fades in when a page opens and again when its data replaces the placeholder.
 */
export function PageBody({ children }: { children: ReactNode }) {
  return (
    <div className="@container/main mx-auto flex w-full max-w-[110rem] flex-1 flex-col gap-4 p-4 *:animate-in *:duration-300 *:fade-in-0 *:slide-in-from-bottom-2 lg:p-6">
      {children}
    </div>
  );
}

/** A wide block with a narrower one beside it. They stack when the page is narrow. */
export function MainAndSide({ main, side }: { main: ReactNode; side: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-4 @5xl/main:grid-cols-3">
      <div className="flex min-w-0 flex-col gap-4 @5xl/main:col-span-2">{main}</div>
      <div className="flex min-w-0 flex-col gap-4">{side}</div>
    </div>
  );
}

export function ThreeBlocks({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-4 @5xl/main:grid-cols-3">{children}</div>;
}
