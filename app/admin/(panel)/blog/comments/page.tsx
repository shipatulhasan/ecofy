import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { BlogTabs } from "@/components/admin/blog/blog-tabs";
import { CommentListView } from "@/components/admin/blog/comment-list-view";
import { ProductListSkeleton, ProductRowsSkeleton } from "@/components/admin/products/list/skeletons";
import { Forbidden } from "@/components/admin/shell/forbidden";
import { Container } from "@/components/shared/container";
import { commentParamsHref, parseCommentParams, type CommentListParams } from "@/lib/admin/blog/params";
import { can } from "@/lib/auth/permissions";
import { requireStaff } from "@/lib/auth-guards";
import { listAdminComments } from "@/lib/queries/admin/blog";

export const metadata: Metadata = { title: "Comments" };

/**
 * Blog → Comments moderation (no PNG). URL state ?status=pending|approved|spam|all
 * &q=&page=. New storefront comments land here as Pending; approving one publishes
 * it and updates the post's comment count. `blog:write` moderates, `blog:read` views.
 */
export default function CommentsPage({ searchParams }: PageProps<"/admin/blog/comments">) {
  return (
    <Suspense fallback={<ProductListSkeleton />}>
      <Gate searchParams={searchParams} />
    </Suspense>
  );
}

async function Gate({ searchParams }: Pick<PageProps<"/admin/blog/comments">, "searchParams">) {
  const user = await requireStaff("/admin/blog/comments");
  if (!can(user, "blog:read")) return <Forbidden />;
  const params = parseCommentParams(await searchParams);
  return (
    <Container variant="admin" className="flex flex-col gap-4 py-5">
      <Suspense key={commentParamsHref(params)} fallback={<Fallback />}>
        <Rows params={params} canWrite={can(user, "blog:write")} />
      </Suspense>
    </Container>
  );
}

async function Rows({ params, canWrite }: { params: CommentListParams; canWrite: boolean }) {
  const page = await listAdminComments(params);
  if (page.rows.length === 0 && page.total > 0 && params.page > page.pages) redirect(commentParamsHref(params, { page: page.pages }));
  return (
    <>
      <BlogTabs active="comments" pending={page.counts.pending} />
      <section aria-label="Comments" className="rounded-xl bg-card p-4 tablet:p-6">
        <CommentListView params={params} page={page} canWrite={canWrite} />
      </section>
    </>
  );
}

function Fallback() {
  return (
    <>
      <BlogTabs active="comments" />
      <section aria-hidden className="rounded-xl bg-card p-4 tablet:p-6">
        <ProductRowsSkeleton />
      </section>
    </>
  );
}
