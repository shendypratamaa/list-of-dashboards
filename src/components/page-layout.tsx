import type { ReactNode } from "react";

/** Fills the screen below the header, so cards can grow instead of leaving a gap at the bottom. */
export function PageBody({ children }: { children: ReactNode }) {
  return <div className="flex flex-1 flex-col p-4 pb-0 lg:p-6 lg:pb-0">{children}</div>;
}

/** Main content with a side rail on wide screens. Shared by both pages and their placeholders. */
export function RailLayout({ rail, children }: { rail: ReactNode; children: ReactNode }) {
  return (
    <div className="grid flex-1 grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex min-w-0 flex-col gap-4">{children}</div>
      <div className="flex min-w-0 flex-col gap-4">{rail}</div>
    </div>
  );
}

/** Three blocks in a row on very wide screens. Below that, the last one takes a row of its own. */
export function BlockRow({ children }: { children: ReactNode }) {
  return (
    <div className="grid gap-4 md:max-2xl:grid-cols-2 md:max-2xl:*:last:col-span-2 2xl:flex-1 2xl:grid-cols-3">
      {children}
    </div>
  );
}
