import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  BookmarkAdd,
  BookmarkAdded,
  Download,
  MovieCreation,
  Star,
} from "@mui/icons-material";
import { useAppContext } from "context";
import { useToast } from "./Toast";
import {
  openStreamripDownload,
  toggleFavoriteItem,
} from "lib/utils/mediaActions";
import {
  BOOKMARKS_UPDATED_EVENT,
  isLocallyBookmarked,
} from "lib/utils/localBookmarks";
import type { TmdbGenre, TmdbMediaSummary } from "types/tmdb";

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
  const router = useRouter();
  const [bookmarked, setBookmarked] = useState(false);
  const [bookmarkBusy, setBookmarkBusy] = useState(false);

  const isTv = Boolean(
    item.media_type === "tv" || item.first_air_date || (!item.title && item.name)
  );
  const mediaType = isTv ? "tv" : "movie";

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

  const imagePath = item.backdrop_path || item.poster_path;
  const imageUrl = imagePath
    ? `https://image.tmdb.org/t/p/${item.backdrop_path ? "w780" : "w500"}${imagePath}`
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

  const handleDownloadClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (mediaType === "tv") {
      toast({
        variant: "info",
        title: "Select an episode",
        description: `Choose a season & episode for ${title}`,
      });
      void router.push(`/details/tv/${item.id}#episodes`);
      return;
    }

    const { ok } = openStreamripDownload({
      mediaType: "movie",
      tmdbId: item.id,
    });

    if (ok) {
      toast({
        variant: "info",
        title: "Opening download page",
        description: title,
      });
    } else {
      toast({
        variant: "error",
        title: "Download unavailable",
        description: "Missing valid TMDB ID for this title.",
      });
    }
  };

  const widthClass = /\bw-/.test(className)
    ? ""
    : "w-[15.5rem] sm:w-[20rem] lg:w-[24rem]";

  return (
    <Link
      href={href}
      className={`group relative flex flex-col shrink-0 ${widthClass} snap-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl ${className}`}
    >
      {/* 16:9 Landscape Thumbnail */}
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] shadow-md transition-all duration-300 group-hover:-translate-y-1 group-hover:border-teal-500/50 group-hover:shadow-xl">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={title}
            fill
            unoptimized
            sizes="(max-width: 640px) 248px, (max-width: 1024px) 320px, 384px"
            loading="lazy"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-[var(--text-muted)]">
            <MovieCreation fontSize="large" />
            <span className="text-xs font-medium line-clamp-1">{title}</span>
          </div>
        )}

        {/* Quick Action Buttons (Bookmark & Download) */}
        <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleBookmarkClick}
            disabled={bookmarkBusy}
            aria-label={bookmarked ? "Remove bookmark" : "Add bookmark"}
            title={bookmarked ? "Remove from Favorites" : "Add to Favorites"}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-all touch-manipulation cursor-pointer ${
              bookmarked
                ? "border-teal-400/60 bg-teal-500/80 text-white"
                : "border-white/20 bg-black/55 text-white hover:bg-black/80 hover:border-teal-400/60"
            }`}
          >
            {bookmarked ? (
              <BookmarkAdded sx={{ fontSize: 16 }} />
            ) : (
              <BookmarkAdd sx={{ fontSize: 16 }} />
            )}
          </button>
          <button
            type="button"
            onClick={handleDownloadClick}
            aria-label={`Download ${title}`}
            title={`Download ${title}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md hover:bg-black/80 hover:border-teal-400/60 transition-all touch-manipulation cursor-pointer"
          >
            <Download sx={{ fontSize: 16 }} />
          </button>
        </div>

        {/* Subtle bottom vignette & hover overview */}
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/35 to-transparent p-3.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          {matchedGenres.length > 0 && (
            <div className="mb-1.5 flex flex-wrap gap-1.5">
              {matchedGenres.map((g) => (
                <span
                  key={g.id}
                  className="rounded-md bg-teal-500/25 border border-teal-400/35 px-2 py-0.5 text-[10px] font-semibold text-teal-200 backdrop-blur-sm"
                >
                  {g.name}
                </span>
              ))}
            </div>
          )}
          {item.overview && (
            <p className="text-xs text-slate-200 line-clamp-2 leading-relaxed">
              {item.overview}
            </p>
          )}
        </div>
      </div>

      {/* Metadata below thumbnail */}
      <div className="mt-2.5 flex flex-col gap-0.5 px-0.5">
        <h3 className="truncate text-sm sm:text-base font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
          {title}
        </h3>
        <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
          {rating && (
            <>
              <span className="inline-flex items-center gap-0.5 font-medium text-[var(--text-secondary)]">
                <Star sx={{ fontSize: 13 }} className="text-amber-400" />
                {rating}
              </span>
              <span aria-hidden="true">•</span>
            </>
          )}
          <span>{year && !Number.isNaN(year) ? year : "TBA"}</span>
          <span aria-hidden="true">•</span>
          <span className="uppercase tracking-wider font-medium text-[11px]">
            {isTv ? "TV" : "Movie"}
          </span>
        </div>
      </div>
    </Link>
  );
};
