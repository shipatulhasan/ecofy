import type { Metadata } from "next";
import { Suspense } from "react";
import { PostForm } from "@/components/admin/blog/post-form";
import { ProductFormSkeleton } from "@/components/admin/products/form/product-form-page";
import { Forbidden } from "@/components/admin/shell/forbidden";
import { Container } from "@/components/shared/container";
import { can } from "@/lib/auth/permissions";
import { requireStaff } from "@/lib/auth-guards";
import { getPostFormOptions } from "@/lib/queries/admin/blog";
import { getMaxUploadMb } from "@/lib/queries/admin/products";

export const metadata: Metadata = { title: "Add Post" };

/** Add Post (no PNG: Add Products.png's layout), blank form. */
export default function NewPostPage() {
  return (
    <Suspense fallback={<ProductFormSkeleton />}>
      <Gate />
    </Suspense>
  );
}

async function Gate() {
  const user = await requireStaff("/admin/blog/new");
  if (!can(user, "blog:write")) return <Forbidden />;
  const [options, maxMb] = await Promise.all([getPostFormOptions(), getMaxUploadMb()]);
  return (
    <Container variant="admin" className="py-5">
      <PostForm
        initial={{
          status: "DRAFT",
          title: "",
          slug: "",
          excerpt: "",
          content: "",
          coverImageId: null,
          coverAlt: "",
          categoryId: "",
          tags: [],
          publishedAt: null,
          seoTitle: "",
          seoDescription: "",
        }}
        initialCover={null}
        categories={options.categories}
        tags={options.tags}
        maxMb={maxMb}
        canWrite
        author={user.name}
        live={false}
      />
    </Container>
  );
}
