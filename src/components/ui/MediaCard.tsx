import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BookmarkAdd,
  BookmarkAdded,
  MovieCreation,
  PlayArrow,
  Star,
} from "@mui/icons-material";
import { useAppContext } from "context";
import { useToast } from "./Toast";
import { toggleFavoriteItem } from "lib/utils/mediaActions";
import {
  BOOKMARKS_UPDATED_EVENT,
  isLocallyBookmarked,
} from "lib/utils/localBookmarks";
import type { TmdbGenre, TmdbImageItem, TmdbMediaSummary } from "types/tmdb";

// Module-level cache + request deduplication for TMDB titled English backdrops
const backdropCache = new Map<string, string | null>();
const backdropInFlight = new Map<string, Promise<string | null>>();

function fetchTitledBackdrop(
  type: "movie" | "tv",
  id: number
): Promise<string | null> {
  const key = `${type}:${id}`;
  if (backdropCache.has(key)) {
    return Promise.resolve(backdropCache.get(key) ?? null);
  }
  const existing = backdropInFlight.get(key);
  if (existing) return existing;

  const request = fetch(`/api/tmdb/backdrop?type=${type}&id=${id}`)
    .then(async (response) => {
      if (!response.ok) return null;
      const json = (await response.json()) as {
        backdrop?: TmdbImageItem | null;
      };
      return json?.backdrop?.file_path ?? null;
    })
    .catch(() => null)
    .then((filePath) => {
      backdropCache.set(key, filePath);
      backdropInFlight.delete(key);
      return filePath;
    });

  backdropInFlight.set(key, request);
  return request;
}

export interface MediaCardProps {
  item: TmdbMediaSummary;
  genres?: TmdbGenre[];
  className?: string;
}

export const MediaCard: React.FC<MediaCardProps> = ({
  item,
  genres = [],
  className = "",
}) => {
  const { user } = useAppContext();
  const { toast } = useToast();
  const cardRef = useRef<HTMLAnchorElement>(null);
  const [bookmarked, setBookmarked] = useState(false);
  const [bookmarkBusy, setBookmarkBusy] = useState(false);

  const isTv = Boolean(
    item.media_type === "tv" || item.first_air_date || (!item.title && item.name)
  );
  const mediaType = isTv ? "tv" : "movie";
  const cacheKey = `${mediaType}:${item.id}`;

  const [titledBackdrop, setTitledBackdrop] = useState<string | null>(
    () => backdropCache.get(cacheKey) ?? null
  );
  const [backdropResolved, setBackdropResolved] = useState<boolean>(() =>
    backdropCache.has(cacheKey)
  );
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const syncLocal = () => {
      setBookmarked(isLocallyBookmarked(mediaType, item.id));
    };
    const timer = window.setTimeout(syncLocal, 0);
    window.addEventListener(BOOKMARKS_UPDATED_EVENT, syncLocal);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(BOOKMARKS_UPDATED_EVENT, syncLocal);
    };
  }, [mediaType, item.id]);

  // Lazy-fetch official English titled backdrop first; only fall back if missing or failed
  useEffect(() => {
    if (backdropCache.has(cacheKey)) {
      const timer = window.setTimeout(() => {
        setTitledBackdrop(backdropCache.get(cacheKey) ?? null);
        setBackdropResolved(true);
      }, 0);
      return () => window.clearTimeout(timer);
    }

    let cancelled = false;
    const node = cardRef.current;

    const load = () => {
      void fetchTitledBackdrop(mediaType, item.id).then((filePath) => {
        if (!cancelled) {
          setTitledBackdrop(filePath);
          setBackdropResolved(true);
        }
      });
    };

    if (!node || typeof IntersectionObserver === "undefined") {
      load();
      return () => {
        cancelled = true;
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          load();
        }
      },
      { rootMargin: "240px" }
    );

    observer.observe(node);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [cacheKey, item.id, mediaType]);

  const href = isTv ? `/details/tv/${item.id}` : `/details/movie/${item.id}`;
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

  const fallbackPath = item.backdrop_path || item.poster_path;
  const useTitled = Boolean(titledBackdrop) && !imgFailed;
  const activePath = useTitled
    ? titledBackdrop
    : backdropResolved
      ? fallbackPath
      : null;
  const isBackdrop = Boolean(useTitled || item.backdrop_path);
  const imageUrl = activePath
    ? `https://image.tmdb.org/t/p/${isBackdrop ? "w780" : "w500"}${activePath}`
    : null;

  const matchedGenres =
    item.genre_ids
      ?.map((id) => genres.find((g) => g.id === id))
      .filter((g): g is TmdbGenre => Boolean(g))
      .slice(0, 2) ?? [];

  const handleBookmarkClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (bookmarkBusy) return;
    setBookmarkBusy(true);

    try {
      const result = await toggleFavoriteItem({
        userId: user?._id || undefined,
        mediaType,
        showId: item.id,
      });

      if (!result.ok) {
        toast({
          variant: "error",
          title: "Bookmark failed",
          description: result.message,
        });
        return;
      }

      const added =
        typeof result.added === "boolean" ? result.added : !bookmarked;
      setBookmarked(added);
      toast({
        variant: "success",
        title: added ? "Added to Favorites" : "Removed from Favorites",
        description: title,
      });
    } catch {
      toast({
        variant: "error",
        title: "Something went wrong",
        description: "Unable to update bookmark right now.",
      });
    } finally {
      setBookmarkBusy(false);
    }
  };

  const widthClass = /\bw-/.test(className)
    ? ""
    : "w-[16rem] sm:w-[20.5rem] lg:w-[23.5rem]";

  return (
    <Link
      ref={cardRef}
      href={href}
      className={`group relative flex flex-col shrink-0 ${widthClass} snap-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl ${className}`}
    >
      {/* 16:9 Landscape Poster Artwork (uses TMDB titled English backdrop when available) */}
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] shadow-md transition-all duration-300 group-hover:-translate-y-1 group-hover:border-teal-500/50 group-hover:shadow-xl">
        {!backdropResolved ? (
          <div className="h-full w-full skeleton-shimmer" aria-hidden="true" />
        ) : imageUrl ? (
          <Image
            src={imageUrl}
            alt={title}
            fill
            unoptimized
            sizes="(max-width: 640px) 256px, (max-width: 1024px) 328px, 376px"
            loading="lazy"
            onError={() => {
              if (useTitled) {
                setImgFailed(true);
              }
            }}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-[var(--text-muted)]">
            <MovieCreation fontSize="large" />
            <span className="text-xs font-medium line-clamp-1">{title}</span>
          </div>
        )}

        {/* Single Bookmark Action (revealed on hover or when saved) */}
        <button
          type="button"
          onClick={handleBookmarkClick}
          disabled={bookmarkBusy}
          aria-label={bookmarked ? "Remove bookmark" : "Add bookmark"}
          title={bookmarked ? "Remove from Favorites" : "Add to Favorites"}
          className={`absolute top-2.5 right-2.5 z-20 inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 touch-manipulation cursor-pointer ${
            bookmarked
              ? "opacity-100 border-teal-400/60 bg-teal-500/85 text-white"
              : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100 border-white/20 bg-black/55 text-white hover:bg-black/80 hover:border-teal-400/60"
          }`}
        >
          {bookmarked ? (
            <BookmarkAdded sx={{ fontSize: 15 }} />
          ) : (
            <BookmarkAdd sx={{ fontSize: 15 }} />
          )}
        </button>

        {/* Hover Bottom-Left Play Button & Genres */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/70 via-black/20 to-transparent p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-slate-950 shadow-lg transition-transform duration-200 group-hover:scale-105">
            <PlayArrow sx={{ fontSize: 22 }} />
          </span>
          {matchedGenres.length > 0 && (
            <div className="flex flex-wrap justify-end gap-1">
              {matchedGenres.map((g) => (
                <span
                  key={g.id}
                  className="rounded-full bg-black/60 border border-white/20 px-2 py-0.5 text-[10px] font-semibold text-white/95 backdrop-blur-sm"
                >
                  {g.name}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Metadata below thumbnail */}
      <div className="mt-2.5 flex flex-col gap-0.5 px-0.5">
        <h3 className="truncate text-sm sm:text-base font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
          {title}
        </h3>
        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
          {rating && (
            <span className="inline-flex items-center gap-0.5 font-medium text-[var(--text-secondary)]">
              <Star sx={{ fontSize: 13 }} className="text-amber-400" />
              {rating}
            </span>
          )}
          <span>{year && !Number.isNaN(year) ? year : "TBA"}</span>
          <span>{isTv ? "Show" : "Movie"}</span>
        </div>
      </div>
    </Link>
  );
};
