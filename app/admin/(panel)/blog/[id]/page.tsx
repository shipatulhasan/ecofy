import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PostForm } from "@/components/admin/blog/post-form";
import { ProductFormSkeleton } from "@/components/admin/products/form/product-form-page";
import { Forbidden } from "@/components/admin/shell/forbidden";
import { Container } from "@/components/shared/container";
import { can } from "@/lib/auth/permissions";
import { requireStaff } from "@/lib/auth-guards";
import { getAdminPost, getPostFormOptions } from "@/lib/queries/admin/blog";
import { getMaxUploadMb } from "@/lib/queries/admin/products";

export const metadata: Metadata = { title: "Edit Post" };

/** Edit Post: the Add Post form loaded with the post. `blog:read` only sees it read-only. */
export default function EditPostPage({ params }: PageProps<"/admin/blog/[id]">) {
  return (
    <Suspense fallback={<ProductFormSkeleton />}>
      <Gate params={params} />
    </Suspense>
  );
}

async function Gate({ params }: Pick<PageProps<"/admin/blog/[id]">, "params">) {
  const { id } = await params;
  const user = await requireStaff(`/admin/blog/${encodeURIComponent(id)}`);
  if (!can(user, "blog:read")) return <Forbidden />;
  const [post, options, maxMb] = await Promise.all([getAdminPost(id), getPostFormOptions(), getMaxUploadMb()]);
  if (!post) notFound();
  return (
    <Container variant="admin" className="py-5">
      <PostForm
        key={`${id}:${post.updatedAt}`}
        initial={post.values}
        initialCover={post.cover}
        categories={options.categories}
        tags={options.tags}
        maxMb={maxMb}
        canWrite={can(user, "blog:write")}
        author={post.author}
        live={post.live}
      />
    </Container>
  );
}
