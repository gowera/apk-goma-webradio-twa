import type { Article } from "./feeds.types";

export function latestArticles(articles: Article[]): Article[] {
  return [...articles].sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 5);
}