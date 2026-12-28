import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";

export interface CarouselProps {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  contentClassName?: string;
  children: React.ReactNode;
}

export const Carousel: React.FC<CarouselProps> = ({
  title,
  subtitle,
  action,
  contentClassName = "gap-4 py-1.5",
  children,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    updateScrollState();
    el.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);

    return () => {
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [updateScrollState, children]);

  const scrollByAmount = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(el.clientWidth * 0.78, 320);
    el.scrollBy({
      left: direction === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  return (
    <section className="py-5 sm:py-7">
      <div className="my-container">
        {(title || action) && (
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              {title && (
                <h2 className="text-lg sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="mt-0.5 text-xs sm:text-sm text-[var(--text-muted)]">
                  {subtitle}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              {action}
              <div className="hidden sm:flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => scrollByAmount("left")}
                  disabled={!canScrollLeft}
                  aria-label="Scroll left"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full liquid-glass-control text-[var(--text-secondary)] hover:border-[var(--accent-primary)]/60 hover:text-[var(--accent-primary)] disabled:opacity-35 disabled:pointer-events-none transition-all cursor-pointer"
                >
                  <ChevronLeft fontSize="small" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollByAmount("right")}
                  disabled={!canScrollRight}
                  aria-label="Scroll right"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full liquid-glass-control text-[var(--text-secondary)] hover:border-[var(--accent-primary)]/60 hover:text-[var(--accent-primary)] disabled:opacity-35 disabled:pointer-events-none transition-all cursor-pointer"
                >
                  <ChevronRight fontSize="small" />
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="relative">
          {/* Left entry fade */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-16 bg-gradient-to-r from-[var(--bg-canvas)] via-[var(--bg-canvas)]/75 to-transparent transition-opacity duration-300 ${
              canScrollLeft ? "opacity-100" : "opacity-0"
            }`}
          />

          <div
            ref={scrollRef}
            className={`content-section-scroll ${contentClassName}`}
          >
            {children}
          </div>

          {/* Right exit fade */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 right-0 z-10 w-12 sm:w-20 bg-gradient-to-l from-[var(--bg-canvas)] via-[var(--bg-canvas)]/75 to-transparent transition-opacity duration-300 ${
              canScrollRight ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>
      </div>
    </section>
  );
};
