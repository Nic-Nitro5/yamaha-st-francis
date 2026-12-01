import data from "@/data/news.json";

export type NewsPost = {
  id: string;
  /** Optional. Shown only when the description is filled in too. */
  title: string;
  /** Optional plain text; blank lines separate paragraphs. Shown only when the title is filled in too. */
  description: string;
  image: string;
  /** Image size in pixels, so posters of any shape show uncropped. */
  width: number;
  height: number;
  /** Screen-reader text for image-only posts. Falls back to a generic description. */
  alt?: string;
  /** Date first published, YYYY-MM-DD. */
  date: string;
};

/** Newest first, as stored. */
export const newsPosts = () => data as NewsPost[];

/** The title and description only appear when both are filled in; otherwise the post is just its image. */
export const showsText = (p: Pick<NewsPost, "title" | "description">) => Boolean(p.title.trim() && p.description.trim());

export const newsAlt = (p: NewsPost) => p.alt || p.title || "News from St Francis Yamaha";
