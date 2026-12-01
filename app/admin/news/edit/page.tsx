import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireAdmin } from "../../_lib/auth";
import { readNews } from "../../_lib/store";
import NewsForm from "../../NewsForm";
import { FormShell } from "../../FormShell";

/** /admin/news/edit?id=... A query param for the same reason as /admin/edit. */
export default function EditNewsPage({ searchParams }: PageProps<"/admin/news/edit">) {
  return (
    <FormShell title="Edit news post">
      <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
        <Editor searchParams={searchParams} />
      </Suspense>
    </FormShell>
  );
}

async function Editor({ searchParams }: Pick<PageProps<"/admin/news/edit">, "searchParams">) {
  await requireAdmin();
  const { id } = await searchParams;
  const { posts } = await readNews();
  const post = posts.find((p) => p.id === id);
  if (!post) notFound();
  return <NewsForm post={post} />;
}
