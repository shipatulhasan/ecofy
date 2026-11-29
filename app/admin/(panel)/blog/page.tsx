import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { BlogTabs } from "@/components/admin/blog/blog-tabs";
import { PostListToolbar } from "@/components/admin/blog/post-list-toolbar";
import { PostListView } from "@/components/admin/blog/post-list-view";
import { ProductListSkeleton, ProductRowsSkeleton } from "@/components/admin/products/list/skeletons";
import { Forbidden } from "@/components/admin/shell/forbidden";
import { Container } from "@/components/shared/container";
import { parsePostParams, postParamsHref, type PostListParams } from "@/lib/admin/blog/params";
import { can } from "@/lib/auth/permissions";
import { requireStaff } from "@/lib/auth-guards";
import { listAdminPosts, getPostFormOptions } from "@/lib/queries/admin/blog";
import { getPendingCommentsCount } from "@/lib/queries/admin/counts";

export const metadata: Metadata = { title: "Blog Posts" };

/**
 * Blog Posts (no admin PNG: derived from Product List.png). URL state
 * ?q=&status=&category=&page=; filtering and paging on the server; rows stream
 * behind the product list skeleton. `blog:read` sees it read-only; actions need
 * `blog:write` (and re-check it).
 */
export default function BlogPostsPage({ searchParams }: PageProps<"/admin/blog">) {
  return (
    <Suspense fallback={<ProductListSkeleton />}>
      <Gate searchParams={searchParams} />
    </Suspense>
  );
}

async function Gate({ searchParams }: Pick<PageProps<"/admin/blog">, "searchParams">) {
  const user = await requireStaff("/admin/blog");
  if (!can(user, "blog:read")) return <Forbidden />;
  const params = parsePostParams(await searchParams);
  const [options, pending] = await Promise.all([getPostFormOptions(), getPendingCommentsCount()]);
  const canWrite = can(user, "blog:write");

  return (
    <Container variant="admin" className="flex flex-col gap-4 py-5">
      <BlogTabs active="posts" pending={pending} />
      <section aria-label="Blog posts" className="rounded-xl bg-card p-4 tablet:p-6">
        <PostListToolbar params={params} categories={options.categories} canWrite={canWrite} />
        <Suspense key={postParamsHref(params)} fallback={<ProductRowsSkeleton />}>
          <Rows params={params} canWrite={canWrite} />
        </Suspense>
      </section>
    </Container>
  );
}

async function Rows({ params, canWrite }: { params: PostListParams; canWrite: boolean }) {
  const page = await listAdminPosts(params);
  if (page.rows.length === 0 && page.total > 0 && params.page > page.pages) redirect(postParamsHref(params, { page: page.pages }));
  return <PostListView params={params} page={page} canWrite={canWrite} />;
}
