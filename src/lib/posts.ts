import posts from "../data/posts.json";

export type Block =
  | { type: "p"; text: string }
  | { type: "h3"; text: string }
  | { type: "img"; src: string }
  | { type: "gallery"; images: string[] };

export type Post = {
  slug: string;
  category: "events" | "blogs";
  date: string;
  legacyUrl: string;
  title: string;
  excerpt: string;
  cover: string;
  content: Block[];
};

const all = (posts as Post[]).slice().sort((a, b) => b.date.localeCompare(a.date));

export const getPosts = (category: Post["category"]) => all.filter((p) => p.category === category);

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
