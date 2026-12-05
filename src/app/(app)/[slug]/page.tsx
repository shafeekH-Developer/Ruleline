import Link from "next/link";
import { notFound } from "next/navigation";
import { ALL_NAV } from "@/lib/nav";

export default async function ComingSoonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = ALL_NAV.find(
    (i) => i.href === `/${slug}` && i.href !== "/dashboard"
  );
  if (!item) notFound();

  return (
    <div className="mx-auto max-w-md pt-10 text-center">
      <span
        className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${item.bg} ${item.text}`}
      >
        <item.Icon size={32} />
      </span>
      <h1 className="mt-5 text-2xl font-bold">{item.label}</h1>
      <p className="mt-2 text-muted">{item.description}</p>
      <p className="mt-6 inline-block rounded-full bg-surface-2 px-4 py-1.5 text-sm font-medium">
        Coming soon
      </p>
      <div className="mt-8">
        <Link href="/dashboard" className="font-medium text-primary hover:underline">
          Back to Home
        </Link>
      </div>
    </div>
  );
}