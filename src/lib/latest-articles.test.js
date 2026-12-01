import { expect, test } from "bun:test";
import { latestArticles } from "./latest-articles";

test("the headlines carousel contains only the five most recent articles", () => {
  const articles = Array.from({ length: 8 }, (_, index) => ({
    id: index + 1, date: `2026-11-${String(index + 10).padStart(2, "0")}T12:00:00`,
  }));
  expect(latestArticles(articles).map((article) => article.id)).toEqual([8, 7, 6, 5, 4]);
  expect(articles[0].id).toBe(1);
});