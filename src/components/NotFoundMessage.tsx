import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFoundMessage() {
  return (
    <div className="mx-auto max-w-md pt-10 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-2 text-primary">
        <SearchX size={32} />
      </span>
      <h1 className="mt-5 text-2xl font-bold">Page not found</h1>
      <p className="mt-2 text-muted">
        We couldn&apos;t find that page. It may have moved, or the link may be
        wrong.
      </p>
      <div className="mt-8">
        <Link
          href="/dashboard"
          className="inline-flex min-h-11 items-center rounded-xl bg-primary px-5 font-semibold text-primary-foreground"
        >
          Go to Home
        </Link>
      </div>
    </div>
  );
}