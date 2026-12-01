"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { buttonClass } from "../components/ui";
import type { NewsPost } from "../lib/news";
import { saveNews, type NewsInput } from "./actions";
import { uploadPhoto } from "./_lib/photo";
import Thumb from "./Thumb";

type ImageState =
  | { state: "empty" }
  | { state: "uploading"; preview: string }
  | { state: "error"; preview: string; error: string }
  | { state: "ready"; preview: string; input: NonNullable<NewsInput["image"]> };

const field = "min-h-12 w-full border border-ink/20 bg-white px-3 text-base text-ink outline-none focus:border-navy";
const label = "flex flex-col gap-2 text-sm font-medium text-ink";

export default function NewsForm({ post }: { post?: NewsPost }) {
  const [image, setImage] = useState<ImageState>(() =>
    post ? { state: "ready", preview: post.image, input: { kind: "existing", src: post.image } } : { state: "empty" },
  );
  const [error, setError] = useState<string>();
  const [saving, startSave] = useTransition();
  const [dragOver, setDragOver] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const objectUrl = useRef<string | null>(null);
  // Ignores a slow upload that finishes after a newer file was picked.
  const latest = useRef(0);

  useEffect(() => () => void (objectUrl.current && URL.revokeObjectURL(objectUrl.current)), []);

  async function pick(files: FileList | File[]) {
    const file = [...files].find((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name));
    if (!file) return;
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    const preview = (objectUrl.current = URL.createObjectURL(file));
    const run = ++latest.current;
    setImage({ state: "uploading", preview });
    const res = await uploadPhoto(file);
    if (run !== latest.current) return;
    setImage(
      "error" in res
        ? { state: "error", preview, error: res.error }
        : { state: "ready", preview, input: { kind: "upload", token: res.token, width: res.width, height: res.height } },
    );
  }

  function submit(form: FormData) {
    setError(undefined);
    if (image.state === "uploading") return setError("Wait for the image to finish uploading.");
    if (image.state !== "ready") return setError("Add an image.");
    const input: NewsInput = {
      id: post?.id,
      title: String(form.get("title") ?? ""),
      description: String(form.get("description") ?? ""),
      image: image.input,
    };
    startSave(async () => {
      const res = await saveNews(input);
      if (res?.error) setError(res.error);
    });
  }

  return (
    <form action={submit} className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col gap-5">
        <p className="border border-navy/15 bg-navy/5 px-4 py-3 text-sm leading-relaxed text-ink">
          The image is required. The title and description are optional: fill in <strong>both</strong> to show them
          under the image on the home page, otherwise only the image is shown.
        </p>
        <label className={label}>
          Title <span className="font-normal text-muted">(optional)</span>
          <input name="title" defaultValue={post?.title} placeholder="Annual Jetski Run" maxLength={120} className={field} />
        </label>
        <label className={label}>
          Description <span className="font-normal text-muted">(optional)</span>
          <textarea
            name="description"
            rows={10}
            defaultValue={post?.description}
            maxLength={3000}
            className={`${field} py-3 leading-relaxed`}
          />
          <span className="text-xs font-normal text-muted">Leave a blank line between paragraphs.</span>
        </label>
      </div>

      <div className="flex flex-col gap-4">
        <p className="text-sm font-medium text-ink">Image</p>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            pick(e.dataTransfer.files);
          }}
          className={`border border-dashed p-3 transition-colors ${dragOver ? "border-navy bg-navy/5" : "border-ink/25"}`}
        >
          {image.state !== "empty" && (
            <div className="relative mb-3 bg-navy/5">
              <Thumb key={image.preview} src={image.preview} fit="contain" className="h-80 w-full" />
              {image.state === "uploading" && (
                <span className="absolute inset-0 flex items-center justify-center bg-navy/60 text-sm text-white">Uploading…</span>
              )}
              {image.state === "error" && (
                <span className="absolute inset-0 flex items-center justify-center bg-brand/80 p-4 text-center text-sm text-white">
                  {image.error}
                </span>
              )}
            </div>
          )}
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className="flex min-h-24 w-full items-center justify-center text-sm text-muted hover:text-ink"
          >
            {image.state === "empty" ? "Drop an image here or click to choose" : "Replace image"}
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              if (e.target.files) pick(e.target.files);
              e.target.value = "";
            }}
          />
        </div>
        <p className="text-xs text-muted">
          Posters and photos of any shape show in full, uncropped.
          {post && " A replaced image is deleted from the site when you save."}
        </p>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-ink/10 pt-6 sm:flex-row sm:items-center sm:justify-end lg:col-span-2">
        {error && (
          <p role="alert" className="text-sm text-brand sm:mr-auto">
            {error}
          </p>
        )}
        <Link href="/admin#news" className="flex min-h-11 items-center justify-center px-4 text-sm text-muted hover:text-ink">
          Cancel
        </Link>
        <button
          type="submit"
          disabled={saving || image.state === "uploading"}
          className={`${buttonClass("navyToBrand")} disabled:opacity-60`}
        >
          {saving ? "Saving…" : image.state === "uploading" ? "Uploading image…" : post ? "Save changes" : "Publish post"}
        </button>
      </div>
    </form>
  );
}
