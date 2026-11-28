import Link from "next/link";
import { SearchXIcon } from "@/components/admin/icons";
import { Container } from "@/components/shared/container";
import { statusCopy } from "@/lib/config/status-pages";

/**
 * 404 inside the admin shell: unknown /admin paths (the [...slug] catch-all) and
 * notFound() from admin pages (unknown product / order). Same card as <Forbidden />
 * and <ComingSoon />, with the storefront 404's message. The tab title comes from
 * the page that called notFound() (the catch-all says "Page not found").
 */
const t = statusCopy.admin;

export default function AdminNotFound() {
  return (
    <Container variant="admin" className="py-section">
      <div className="flex min-h-80 flex-col items-center justify-center gap-3 rounded-xl bg-card px-6 py-16 text-center">
        <span className="grid size-14 place-items-center rounded-full bg-secondary text-primary">
          <SearchXIcon aria-hidden className="size-7" />
        </span>
        <p className="text-caption font-bold tracking-wide text-muted-foreground uppercase">{t.caption}</p>
        <h1 className="text-h2 text-foreground">{t.title}</h1>
        <p className="max-w-md text-copy text-muted-foreground">{t.message}</p>
        <Link href="/admin" className="tap-target mt-2 text-copy font-bold text-primary hover:underline">
          {t.back}
        </Link>
      </div>
    </Container>
  );
}
