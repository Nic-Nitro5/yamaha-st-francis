import Link from "next/link";
import { Suspense } from "react";
import { buttonClass } from "../components/ui";
import { showsText, type NewsPost } from "../lib/news";
import { deleteNews, logout } from "./actions";
import { requireAdmin } from "./_lib/auth";
import { isDeploying, readListings, readNews, storeMode } from "./_lib/store";
import DeleteButton from "./DeleteButton";
import ListingTable from "./ListingTable";
import Thumb from "./Thumb";

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <section className="gutter py-10 lg:py-14">
      <div className="mx-auto max-w-6xl">
        <Suspense fallback={<p className="text-sm text-muted">Loading listings…</p>}>
          <Dashboard searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}

async function Dashboard({ searchParams }: Pick<PageProps<"/admin">, "searchParams">) {
  await requireAdmin();
  const params = await searchParams;
  const mode = storeMode();
  if (mode === "unconfigured") {
    return <Notice tone="error">GITHUB_TOKEN isn&apos;t set on this deployment, so listings can&apos;t be loaded or saved.</Notice>;
  }

  const [{ listings, head }, { posts }] = await Promise.all([readListings(), readNews()]);
  const sorted = [...listings].sort(
    (a, b) => Number(a.status === "sold") - Number(b.status === "sold") || a.order - b.order,
  );
  const available = listings.filter((l) => l.status === "available").length;
  const saved = typeof params.saved === "string" ? listings.find((l) => l.slug === params.saved) : undefined;
  const deleted = typeof params.deleted === "string" ? params.deleted : undefined;
  const newsSaved = typeof params.newsSaved === "string" ? posts.find((p) => p.id === params.newsSaved) : undefined;
  const newsDeleted = params.newsDeleted !== undefined;
  const live = mode === "github" ? "It will be live on the site in 1–2 minutes." : "Saved to your local files.";

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-brand">Stock dashboard</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.02em] text-ink">Listings</h1>
          <p className="mt-2 text-sm text-muted">
            {available} available · {listings.length - available} sold
            {mode === "local" && " · local mode (changes write to this computer, not GitHub)"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <form action={logout}>
            <button type="submit" className="min-h-11 px-3 text-sm text-muted hover:text-ink">
              Sign out
            </button>
          </form>
          <Link href="/admin/new" className={buttonClass("navyToBrand", "sm")}>
            Add listing
          </Link>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {saved && <Notice>Saved &ldquo;{saved.title}&rdquo;. {live}</Notice>}
        {deleted && <Notice>Removed &ldquo;{deleted}&rdquo; and its photos. {live}</Notice>}
        {newsSaved && <Notice>Saved the news post{newsSaved.title && <> &ldquo;{newsSaved.title}&rdquo;</>}. {live}</Notice>}
        {newsDeleted && <Notice>Removed the news post and its image. {live}</Notice>}
        {isDeploying(head) && !saved && !deleted && !newsSaved && !newsDeleted && (
          <Notice tone="info">Recent changes are still deploying. New photos may not show here until that finishes.</Notice>
        )}
      </div>

      <ListingTable
        rows={sorted.map((l) => ({
          slug: l.slug,
          title: l.title,
          category: l.category,
          status: l.status,
          year: l.year,
          price: l.price,
          cover: l.images[0],
          photos: l.images.length,
        }))}
      />

      <NewsAdmin posts={posts} />
    </>
  );
}

function NewsAdmin({ posts }: { posts: NewsPost[] }) {
  return (
    <div id="news" className="mt-16 scroll-mt-24 border-t border-ink/10 pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-brand">Home page</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-ink">News &amp; events</h2>
          <p className="mt-2 max-w-xl text-sm text-muted">
            Newest first. Posts with both a title and a description show them under the image; anything else shows
            the image only.
          </p>
        </div>
        <Link href="/admin/news/new" className={buttonClass("navyToBrand", "sm")}>
          Add news post
        </Link>
      </div>

      {posts.length === 0 ? (
        <p className="mt-6 border border-dashed border-ink/20 px-4 py-8 text-center text-sm text-muted">
          No news posts yet. The section is hidden on the home page until you add one.
        </p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => {
            const label = p.title || "Image-only post";
            return (
              <li key={p.id} className="flex gap-4 border border-ink/10 bg-white p-3">
                <Thumb src={p.image} fit="contain" className="h-28 w-24 shrink-0 bg-navy/5" />
                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="truncate font-medium text-ink">{label}</p>
                  <p className="mt-1 text-xs text-muted">
                    {p.date} · {showsText(p) ? "Image, title & description" : "Image only"}
                  </p>
                  <div className="mt-auto flex flex-wrap items-center gap-1 pt-2">
                    <Link href={`/admin/news/edit?id=${encodeURIComponent(p.id)}`} className="min-h-11 px-3 py-3 text-sm text-ink hover:text-brand">
                      Edit
                    </Link>
                    <DeleteButton title={label} action={deleteNews.bind(null, p.id)} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Notice({ children, tone = "ok" }: { children: React.ReactNode; tone?: "ok" | "info" | "error" }) {
  const styles = {
    ok: "border-whatsapp/40 bg-whatsapp/10",
    info: "border-navy/20 bg-navy/5",
    error: "border-brand/40 bg-brand/10",
  }[tone];
  return <p className={`border px-4 py-3 text-sm text-ink ${styles}`}>{children}</p>;
}
