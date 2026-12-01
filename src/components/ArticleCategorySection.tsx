import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import { articlesPageQuery } from "@/lib/queries";
import type { Category } from "@/lib/feeds.types";
import { SmartImage } from "@/components/SmartImage";
import { TimeAgo } from "@/components/TimeAgo";
import { AsyncSection, CardListSkeleton } from "@/components/Async";
import { Button } from "@/components/ui/button";

export function ArticleCategorySection({ category }: { category: Category }) {
  const articlesQ = useQuery(articlesPageQuery({ perPage: 4, page: 1, categoryId: category.id }));
  return (
    <section className="border-b border-line py-6" aria-labelledby={`category-${category.id}`}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id={`category-${category.id}`} className="min-w-0 border-l-4 border-blood pl-3 font-display text-xl font-extrabold leading-tight text-ink">{category.name}</h2>
        <Button asChild variant="ghost" size="sm" className="shrink-0 text-brand">
          <Link to="/categories/$slug" params={{ slug: category.slug }} search={{ page: 1 }}>Tout voir <ChevronRight /></Link>
        </Button>
      </div>
      <AsyncSection isPending={articlesQ.isPending} isError={articlesQ.isError} isFetching={articlesQ.isFetching}
        onRetry={() => void articlesQ.refetch()} errorMessage={`Impossible de charger la rubrique ${category.name}.`} skeleton={<CardListSkeleton rows={2} />}>
        <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
          {(articlesQ.data?.items ?? []).map((article) => (
            <article key={article.id} className="min-w-0">
              <Link to="/articles/$slug" params={{ slug: article.slug }} className="group block">
                <div className="aspect-video overflow-hidden rounded-lg bg-panel2">
                  <SmartImage src={article.image} alt={article.title} className="h-full w-full object-cover transition-transform motion-safe:group-hover:scale-105" />
                </div>
                <h3 className="mt-3 line-clamp-3 font-display text-base font-bold leading-snug text-ink group-hover:text-brand">{article.title}</h3>
                <p className="mt-2 text-xs text-inkmute"><TimeAgo date={article.date} /> · {article.readingTime} min</p>
              </Link>
            </article>
          ))}
        </div>
      </AsyncSection>
    </section>
  );
}