/**
 * Shimmers in place of text. It lays out a typical value invisibly,
 * so it wraps and takes up space exactly like the text that replaces it.
 */
export function TextSkeleton({ children }: { children: string }) {
  return (
    <span aria-hidden className="skeleton-shimmer rounded-sm box-decoration-clone text-transparent select-none">
      {children}
    </span>
  );
}
