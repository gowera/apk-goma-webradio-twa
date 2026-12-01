import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { SmartImage } from "@/components/SmartImage";
import { TimeAgo } from "@/components/TimeAgo";
import { latestArticles } from "@/lib/latest-articles";
import type { Article } from "@/lib/feeds.types";

export function ArticleSlider({ articles }: { articles: Article[] }) {
  const slides = latestArticles(articles);
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);

  useEffect(() => {
    if (!api) return;
    const update = () => setSelected(api.selectedScrollSnap());
    update();
    api.on("select", update);
    api.on("reInit", update);
    return () => { api.off("select", update); api.off("reInit", update); };
  }, [api]);

  useEffect(() => {
    if (!api || paused || interacting || slides.length < 2) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      if (!document.hidden && !reducedMotion.matches) api.scrollNext();
    }, 6000);
    return () => window.clearInterval(timer);
  }, [api, paused, interacting, selected, slides.length]);

  if (!slides.length) return null;

  return (
    <Carousel opts={{ loop: true }} setApi={setApi} aria-label="Les cinq dernières actualités"
      className="-mx-4 text-primary-foreground"
      onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)}
      onFocusCapture={() => setInteracting(true)}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false); }}
    >
      <CarouselContent className="ml-0 touch-pan-y">
        {slides.map((article, index) => (
          <CarouselItem key={article.id} className="pl-0" aria-label={`${index + 1} sur ${slides.length}`}>
            <div className="relative h-[27rem] sm:h-[30rem] overflow-hidden bg-brand-deep">
              <Link to="/articles/$slug" params={{ slug: article.slug }} tabIndex={index === selected ? 0 : -1}
                className="absolute inset-0" aria-label={article.title}>
                <SmartImage src={article.image} alt={article.title} loading={index === 0 ? "eager" : "lazy"}
                  className="h-full w-full object-cover" />
                <div className="gw-news-shade absolute inset-0" />
                <div className="absolute inset-x-0 bottom-0 px-5 pb-20 pt-16 sm:px-8">
                  <p className="mb-3 text-xs font-extrabold uppercase text-primary-foreground">{article.category}</p>
                  <h2 className="line-clamp-5 font-display text-2xl font-extrabold leading-tight sm:text-3xl">{article.title}</h2>
                  <p className="mt-3 text-xs text-primary-foreground/80"><TimeAgo date={article.date} /> · {article.readingTime} min de lecture</p>
                </div>
              </Link>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      {slides.length > 1 && (
        <div className="absolute inset-x-0 bottom-4 flex items-center justify-between gap-3 px-5 sm:px-8">
          <div className="flex gap-1" aria-label="Choisir une actualité">
            {slides.map((article, index) => (
              <Button key={article.id} variant="ghost" size="icon" className="h-10 w-8 rounded-full text-primary-foreground hover:bg-primary-foreground/15"
                aria-label={`Actualité ${index + 1}`} aria-current={selected === index ? "true" : undefined}
                onClick={() => api?.scrollTo(index)}>
                <span className={`h-1 rounded-full bg-primary-foreground transition-all ${selected === index ? "w-6" : "w-2 opacity-50"}`} />
              </Button>
            ))}
          </div>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" className="rounded-full text-primary-foreground hover:bg-primary-foreground/15" title={paused ? "Reprendre le défilement" : "Suspendre le défilement"}
              aria-label={paused ? "Reprendre le défilement" : "Suspendre le défilement"} onClick={() => setPaused(!paused)}>{paused ? <Play /> : <Pause />}</Button>
            <Button variant="ghost" size="icon" className="rounded-full text-primary-foreground hover:bg-primary-foreground/15" aria-label="Actualité précédente" onClick={() => api?.scrollPrev()}><ChevronLeft /></Button>
            <Button variant="ghost" size="icon" className="rounded-full text-primary-foreground hover:bg-primary-foreground/15" aria-label="Actualité suivante" onClick={() => api?.scrollNext()}><ChevronRight /></Button>
          </div>
        </div>
      )}
    </Carousel>
  );
}