import { Link } from "@tanstack/react-router";
import type { Article } from "@/lib/feeds.types";
import { latestArticles } from "@/lib/latest-articles";

export function NewsTicker({ articles }: { articles: Article[] }) {
  const headlines = latestArticles(articles);
  if (!headlines.length) return null;
  return (
    <aside aria-label="À la une" className="gw-news-ticker absolute inset-x-0 top-14 z-10 flex h-11 min-w-0 items-center gap-3 px-4 text-primary-foreground">
      <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-extrabold uppercase">
        <span className="h-1.5 w-1.5 rounded-full bg-blood" aria-hidden /> À LA UNE
      </span>
      <div className="min-w-0 flex-1 overflow-hidden">
        <div className="gw-headlines flex w-max">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1 ? true : undefined}>
              {headlines.map((article) => (
                <Link key={article.id} to="/articles/$slug" params={{ slug: article.slug }} tabIndex={copy === 1 ? -1 : 0}
                  className="flex items-center gap-5 whitespace-nowrap pr-5 text-xs font-semibold hover:underline">
                  {article.title}<span className="text-brand" aria-hidden>•</span>
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}