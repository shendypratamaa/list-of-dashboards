import Link from "next/link";

const PAGES = [
  { name: "Sales", href: "/" },
  { name: "Orders", href: "/orders/" },
] as const;

export function SiteHeader({ current }: { current: (typeof PAGES)[number]["name"] }) {
  return (
    <header className="bg-pine text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <span className="flex flex-col sm:flex-row sm:items-baseline sm:gap-3">
          <span className="text-lg font-bold">Pannier &amp; Post</span>
          <span className="text-sm text-pine-soft">Sample project</span>
        </span>
        <nav aria-label="Main" className="flex gap-6">
          {PAGES.map(({ name, href }) => (
            <Link
              key={name}
              href={href}
              aria-current={name === current ? "page" : undefined}
              className="border-b-3 border-transparent py-1 text-pine-soft hover:text-white aria-[current=page]:border-webbing aria-[current=page]:text-white"
            >
              {name}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
