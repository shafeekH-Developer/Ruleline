import { ALL_NAV } from "@/lib/nav";

// The same page heading for every tool: a tilted sticker icon, a title
// with a highlighter underline, and one short line of help.
export default function PageHeader({
  href,
  title,
  description,
  children,
}: {
  href: string; // the tool's route, e.g. "/notes" (picks icon and colour)
  title?: string; // defaults to the tool's name
  description?: string;
  children?: React.ReactNode; // optional button(s) on the right
}) {
  const item = ALL_NAV.find((i) => i.href === href);

  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-4 sm:mb-8">
      <div className="flex items-center gap-4">
        {item && (
          <span
            aria-hidden
            className={`flex h-12 w-12 shrink-0 -rotate-3 items-center justify-center rounded-2xl shadow-sm sm:h-14 sm:w-14 ${item.bg} ${item.text}`}
          >
            <item.Icon size={26} />
          </span>
        )}
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold leading-tight sm:text-3xl">
            <span className="hl">{title ?? item?.label}</span>
          </h1>
          {description && (
            <p className="mt-1.5 max-w-2xl text-sm text-muted sm:text-base">
              {description}
            </p>
          )}
        </div>
      </div>
      {children}
    </header>
  );
}