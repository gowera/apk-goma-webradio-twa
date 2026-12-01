import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Screen } from "@/components/Screen";
import { articlesQuery, categoriesQuery } from "@/lib/queries";
import { AsyncSection, CardListSkeleton } from "@/components/Async";
import { ArticleSlider } from "@/components/ArticleSlider";
import { ArticleCategorySection } from "@/components/ArticleCategorySection";
import { Button } from "@/components/ui/button";
import { CategoryDrawer } from "@/components/CategoryDrawer";

type Search = { page: number };

export const Route = createFileRoute("/articles/")({
  component: Articles,
  validateSearch: (search: Record<string, unknown>): Search => {
    const raw = Number(search.page);
    return { page: Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 1 };
  },
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.prefetchQuery(articlesQuery({ perPage: 5 })),
      context.queryClient.prefetchQuery(categoriesQuery()),
    ]);
  },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Actualités — GOMA WEBRADIO" },
      { name: "description", content: "Toute l'actualité de Goma, du Nord-Kivu et de la RDC." },
      { property: "og:title", content: "Actualités — GOMA WEBRADIO" },
      { property: "og:description", content: "Les dernières informations de Goma Webradio." },
    ],
    links: [{ rel: "canonical", href: "/articles" }],
  }),
});

function Articles() {
  const [menu, setMenu] = useState(false);
  const articlesQ = useQuery(articlesQuery({ perPage: 5 }));
  const categoriesQ = useQuery(categoriesQuery());

  return (
    <Screen
      title="Actualités"
      action={
        <Button variant="ghost" size="icon"
          aria-label="Catégories"
          onClick={() => setMenu(true)}
          className="flex h-10 w-10 items-center justify-center rounded-full text-ink active:scale-95"
        >
          <span className="material-symbols-outlined">menu</span>
        </Button>
      }
    >
      <CategoryDrawer open={menu} onClose={() => setMenu(false)} />
      <div>
        <AsyncSection
          isPending={articlesQ.isPending}
          isError={articlesQ.isError}
          isFetching={articlesQ.isFetching}
          onRetry={() => void articlesQ.refetch()}
          errorMessage="Impossible de charger les actualités."
          skeleton={<CardListSkeleton rows={5} />}
        >
          <ArticleSlider articles={articlesQ.data ?? []} />
          {(articlesQ.data?.length ?? 0) === 0 && (
            <p className="text-sm text-inkmute">Aucune actualité pour le moment.</p>
          )}
        </AsyncSection>
        <AsyncSection isPending={categoriesQ.isPending} isError={categoriesQ.isError} isFetching={categoriesQ.isFetching}
          onRetry={() => void categoriesQ.refetch()} errorMessage="Impossible de charger les catégories." skeleton={<CardListSkeleton rows={3} />}>
          {(categoriesQ.data ?? []).filter((category) => category.count > 0).map((category) => (
            <ArticleCategorySection key={category.id} category={category} />
          ))}
        </AsyncSection>
      </div>
    </Screen>
  );
}
