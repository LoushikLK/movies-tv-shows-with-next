import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Close, MovieCreation, Search, Star } from "@mui/icons-material";
import { useApiData } from "hooks";
import { Skeleton } from "components/ui";
import type { TmdbMediaSummary, TmdbPaginatedResponse } from "types/tmdb";

interface SearchAreaProps {
  onClose?: () => void;
}

const SearchArea = ({ onClose }: SearchAreaProps) => {
  const [searchKeyword, setSearchKeyword] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchKeyword.trim());
    }, 280);
    return () => clearTimeout(timer);
  }, [searchKeyword]);

  const searchUrl = debouncedQuery
    ? `/api/tmdb/search?query=${encodeURIComponent(debouncedQuery)}&page=1`
    : null;

  const trendingUrl = "/api/tmdb/trending?mediaType=all&timeWindow=day&page=1";

  const {
    data: searchData,
    loading: searchLoading,
    error: searchError,
  } = useApiData<TmdbPaginatedResponse>(searchUrl);

  const { data: trendingData, loading: trendingLoading } =
    useApiData<TmdbPaginatedResponse>(trendingUrl);

  const isSearching = Boolean(debouncedQuery);

  const activeItems = (
    (isSearching ? searchData?.results : trendingData?.results) ?? []
  )
    .filter(
      (item: TmdbMediaSummary) =>
        item.media_type === "movie" ||
        item.media_type === "tv" ||
        Boolean(item.title || item.name)
    )
    .slice(0, 18);

  const isLoading = isSearching ? searchLoading : trendingLoading;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search movies and TV shows"
      className="fixed inset-0 z-[90] overflow-y-auto bg-[#070b14]/90 backdrop-blur-2xl pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
      onClick={() => onClose?.()}
    >
      {/* Subtle ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(20,184,166,0.18),rgba(245,158,11,0.06)_45%,transparent_75%)]"
      />

      {/* Top-right Close Pill */}
      {onClose && (
        <div className="sticky top-4 z-20 flex justify-end px-4 sm:px-8 pt-3 sm:pt-4 pointer-events-none">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Close search"
            className="pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-full liquid-glass-control text-slate-200 hover:text-white hover:border-teal-400/60 transition-all cursor-pointer"
          >
            <Close fontSize="small" />
          </button>
        </div>
      )}

      <div
        className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 pb-20 pt-2 sm:pt-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Centered Hero Heading + Pill Search Bar */}
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            What are you watching?
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-300/85">
            Search movies and TV shows, then pick up right where you left off.
          </p>

          <div className="mt-6 sm:mt-8 flex items-center gap-3 rounded-full liquid-glass-input border border-white/20 bg-white/10 px-4 sm:px-5 h-13 sm:h-14 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.22),0_16px_40px_-12px_rgba(0,0,0,0.55)] focus-within:border-teal-400/80 focus-within:ring-2 focus-within:ring-teal-400/40 transition-all">
            <Search className="text-teal-400 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="Search movies, shows, people..."
              className="w-full bg-transparent text-base text-white placeholder:text-slate-400 focus:outline-none"
            />
            {searchKeyword && (
              <button
                type="button"
                onClick={() => {
                  setSearchKeyword("");
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="shrink-0 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-slate-200 hover:bg-white/20 transition-colors cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Results / Trending Poster Grid */}
        <div className="mt-10 sm:mt-12">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm sm:text-base font-bold tracking-tight text-white">
              {isSearching
                ? `Results for "${debouncedQuery}"`
                : "Trending now"}
            </h3>
            {isSearching && !isLoading && activeItems.length > 0 && (
              <span className="text-xs font-medium text-slate-400">
                {activeItems.length} titles
              </span>
            )}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5 sm:gap-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <Skeleton
                  key={i}
                  className="aspect-[2/3] w-full"
                  rounded="xl"
                />
              ))}
            </div>
          ) : isSearching && searchError ? (
            <div className="rounded-3xl liquid-glass p-8 text-center">
              <p className="text-sm text-red-400">{searchError}</p>
            </div>
          ) : activeItems.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5 sm:gap-4">
              {activeItems.map((item) => {
                const isTv = Boolean(
                  item.media_type === "tv" ||
                    item.first_air_date ||
                    (!item.title && item.name)
                );
                const href = isTv
                  ? `/details/tv/${item.id}`
                  : `/details/movie/${item.id}`;
                const title =
                  item.title ||
                  item.name ||
                  item.original_title ||
                  item.original_name ||
                  "Untitled";
                const dateStr = item.release_date || item.first_air_date;
                const year = dateStr ? new Date(dateStr).getFullYear() : null;
                const rating =
                  typeof item.vote_average === "number" && item.vote_average > 0
                    ? item.vote_average.toFixed(1)
                    : null;

                return (
                  <Link
                    key={`${item.media_type ?? "media"}-${item.id}`}
                    href={href}
                    onClick={() => onClose?.()}
                    className="group relative aspect-[2/3] w-full overflow-hidden rounded-2xl border border-white/15 bg-slate-900/80 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-teal-400/60 hover:shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                  >
                    {item.poster_path ? (
                      <Image
                        src={`https://image.tmdb.org/t/p/w500${item.poster_path}`}
                        alt={title}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 46vw, (max-width: 1024px) 24vw, 180px"
                        loading="lazy"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-3 text-center text-slate-400">
                        <MovieCreation fontSize="large" />
                        <span className="text-xs font-medium line-clamp-2">
                          {title}
                        </span>
                      </div>
                    )}

                    {/* Subtle top badge */}
                    <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1">
                      <span className="rounded-full bg-black/60 border border-white/15 backdrop-blur-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                        {isTv ? "TV" : "Movie"}
                      </span>
                      {rating && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-black/60 border border-white/15 backdrop-blur-md px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                          <Star sx={{ fontSize: 11 }} />
                          {rating}
                        </span>
                      )}
                    </div>

                    {/* Bottom title gradient */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/65 to-transparent p-2.5 pt-8 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300">
                      <p className="truncate text-xs font-semibold text-white">
                        {title}
                      </p>
                      {year && !Number.isNaN(year) && (
                        <p className="text-[10px] text-slate-300">{year}</p>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="rounded-3xl liquid-glass p-10 text-center">
              <p className="text-base font-semibold text-white">
                No results found
              </p>
              <p className="mt-1 text-sm text-slate-400">
                No movies or TV shows matched &ldquo;{debouncedQuery}&rdquo;.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchArea;
