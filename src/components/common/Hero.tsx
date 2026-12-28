import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BookmarkAdd,
  BookmarkAdded,
  ChevronLeft,
  ChevronRight,
  InfoOutlined,
  PlayArrow,
  Star,
} from "@mui/icons-material";
import { useAppContext } from "context";
import { Badge, useToast } from "components/ui";
import { pickBestTitleLogo, toggleFavoriteItem } from "lib/utils/mediaActions";
import {
  BOOKMARKS_UPDATED_EVENT,
  isLocallyBookmarked,
  setLocalBookmark,
} from "lib/utils/localBookmarks";
import type { TmdbImageItem, TmdbMediaSummary } from "types/tmdb";

interface HeroProps {
  data?: TmdbMediaSummary[];
}

const Hero = ({ data = [] }: HeroProps) => {
  const slides = data.filter((item) => Boolean(item?.backdrop_path)).slice(0, 6);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [bookmarkBusy, setBookmarkBusy] = useState(false);
  const [logosById, setLogosById] = useState<Record<number, TmdbImageItem | null>>({});

  const { user } = useAppContext();
  const { toast } = useToast();

  const slideKey = slides.map((s) => s.id).join(",");

  useEffect(() => {
    if (slides.length <= 1) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 10000);
    return () => clearInterval(interval);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length === 0) return;
    let active = true;

    Promise.all(
      slides.map(async (slide) => {
        const slideIsTv = Boolean(
          slide?.media_type === "tv" ||
          slide?.first_air_date ||
          (!slide?.title && slide?.name)
        );
        const type = slideIsTv ? "tv" : "movie";
        try {
          const response = await fetch(
            `/api/tmdb/logo?type=${type}&id=${slide.id}`
          );
          if (!response.ok) return [slide.id, null] as const;
          const json = (await response.json()) as { logos?: TmdbImageItem[] };
          return [slide.id, pickBestTitleLogo(json?.logos)] as const;
        } catch {
          return [slide.id, null] as const;
        }
      })
    ).then((entries) => {
      if (!active) return;
      const next: Record<number, TmdbImageItem | null> = {};
      for (const [id, logo] of entries) {
        next[id] = logo;
      }
      setLogosById(next);
    });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slideKey]);

  const current = slides[activeIndex % (slides.length || 1)];
  const isTv = Boolean(
    current?.media_type === "tv" ||
    current?.first_air_date ||
    (!current?.title && current?.name)
  );
  const mediaType = isTv ? "tv" : "movie";
  const titleLogo = current?.id ? logosById[current.id] ?? null : null;

  useEffect(() => {
    if (!current?.id) return;

    const syncLocal = () => {
      setIsBookmarked(isLocallyBookmarked(mediaType, current.id));
    };
    const timer = window.setTimeout(syncLocal, 0);
    window.addEventListener(BOOKMARKS_UPDATED_EVENT, syncLocal);

    if (!user?._id) {
      return () => {
        window.clearTimeout(timer);
        window.removeEventListener(BOOKMARKS_UPDATED_EVENT, syncLocal);
      };
    }

    let active = true;
    (async () => {
      try {
        const response = await fetch(
          `/api/user/${user._id}/favorites/check-favorites`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              type: mediaType === "tv" ? "TV" : "MOVIE",
              showId: current.id,
            }),
          }
        );
        const json = await response.json();
        if (active && response.status === 200) {
          const exists = Boolean(json?.data?.exist);
          setIsBookmarked(exists || isLocallyBookmarked(mediaType, current.id));
          if (exists) {
            setLocalBookmark(mediaType, current.id, true);
          }
        }
      } catch {
        // Ignore silent check errors; localStorage state remains intact
      }
    })();

    return () => {
      active = false;
      window.clearTimeout(timer);
      window.removeEventListener(BOOKMARKS_UPDATED_EVENT, syncLocal);
    };
  }, [user?._id, current?.id, mediaType]);

  if (slides.length === 0 || !current) {
    return null;
  }

  const title =
    current?.title ||
    current?.original_title ||
    current?.name ||
    current?.original_name ||
    "Featured Title";
  const dateStr = current?.release_date || current?.first_air_date;
  const year = dateStr ? new Date(dateStr).getFullYear() : null;
  const detailsHref = isTv
    ? `/details/tv/${current.id}`
    : `/details/movie/${current.id}`;

  const handleHeroBookmark = async () => {
    setBookmarkBusy(true);
    try {
      const result = await toggleFavoriteItem({
        userId: user?._id || undefined,
        mediaType,
        showId: current.id,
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
        typeof result.added === "boolean" ? result.added : !isBookmarked;
      setIsBookmarked(added);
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

  return (
    <section className="relative w-full min-h-[78vh] sm:min-h-[92vh] overflow-hidden bg-[#070b14]">
      {/* Backdrop Image */}
      <div className="absolute inset-0">
        <Image
          key={current.id}
          src={`https://image.tmdb.org/t/p/w1280${current.backdrop_path}`}
          alt={title}
          fill
          preload
          unoptimized
          sizes="100vw"
          className="object-cover object-[center_20%] transition-opacity duration-700"
        />
        <div className="absolute inset-0 hero-scrim" />
      </div>

      {/* Content */}
      <div className="relative z-10 my-container flex min-h-[78vh] sm:min-h-[92vh] flex-col justify-end pb-10 pt-24 sm:pb-14 sm:pt-28">
        <div className="max-w-2xl flex flex-col gap-3 sm:gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent" className="uppercase">
              {isTv ? "TV Series" : "Movie"}
            </Badge>
            {typeof current?.vote_average === "number" &&
              current.vote_average > 0 && (
                <Badge variant="amber">
                  <Star sx={{ fontSize: 13 }} />
                  {current.vote_average.toFixed(1)}
                </Badge>
              )}
            {year && !Number.isNaN(year) && (
              <Badge variant="glass">{year}</Badge>
            )}
          </div>

          {titleLogo?.file_path ? (
            <div className="py-1">
              <h1 className="sr-only">{title}</h1>
              <Image
                key={current.id}
                src={`https://image.tmdb.org/t/p/w500${titleLogo.file_path}`}
                alt={title}
                width={titleLogo.width || 420}
                height={titleLogo.height || 140}
                unoptimized
                preload
                className="max-h-20 sm:max-h-28 lg:max-h-32 w-auto max-w-[260px] sm:max-w-[380px] lg:max-w-[440px] object-contain object-left drop-shadow-[0_6px_24px_rgba(0,0,0,0.85)]"
              />
            </div>
          ) : (
            <h1 className="text-2xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.08]">
              {title}
            </h1>
          )}

          {current?.overview && (
            <p className="text-sm sm:text-base text-slate-200/90 leading-relaxed line-clamp-3">
              {current.overview}
            </p>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-2.5 sm:gap-3">
            <Link
              href={`${detailsHref}?watch=1`}
              className="inline-flex min-h-[46px] h-11 sm:h-12 items-center gap-2 rounded-full bg-[var(--accent-primary)] px-6 sm:px-7 text-sm sm:text-base font-semibold text-white shadow-lg shadow-teal-500/25 transition-all hover:scale-[1.02] hover:bg-[var(--accent-primary-hover)]"
            >
              <PlayArrow fontSize="small" />
              Watch Now
            </Link>

            <Link
              href={detailsHref}
              className="inline-flex min-h-[46px] h-11 sm:h-12 items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 sm:px-6 text-sm sm:text-base font-semibold text-white backdrop-blur-xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.22)] transition-all hover:bg-white/20"
            >
              <InfoOutlined fontSize="small" />
              More Info
            </Link>

            <button
              type="button"
              onClick={handleHeroBookmark}
              disabled={bookmarkBusy}
              aria-label={
                isBookmarked ? "Remove from Favorites" : "Add to Favorites"
              }
              title={
                isBookmarked ? "Remove from Favorites" : "Add to Favorites"
              }
              className={`inline-flex min-h-[46px] min-w-[46px] h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border backdrop-blur-xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.22)] transition-all cursor-pointer ${isBookmarked
                ? "border-teal-400/60 bg-teal-500/80 text-white"
                : "border-white/20 bg-white/10 text-white hover:bg-white/20"
                }`}
            >
              {isBookmarked ? <BookmarkAdded /> : <BookmarkAdd />}
            </button>
          </div>
        </div>

        {/* Slide Controls */}
        {slides.length > 1 && (
          <div className="mt-8 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {slides.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Show slide ${idx + 1}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${idx === activeIndex
                    ? "w-8 bg-[var(--accent-primary)]"
                    : "w-2 bg-white/35 hover:bg-white/60"
                    }`}
                />
              ))}
            </div>

            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous featured title"
                onClick={() =>
                  setActiveIndex(
                    (prev) => (prev - 1 + slides.length) % slides.length
                  )
                }
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-md hover:border-teal-400 transition-colors cursor-pointer"
              >
                <ChevronLeft fontSize="small" />
              </button>
              <button
                type="button"
                aria-label="Next featured title"
                onClick={() =>
                  setActiveIndex((prev) => (prev + 1) % slides.length)
                }
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-md hover:border-teal-400 transition-colors cursor-pointer"
              >
                <ChevronRight fontSize="small" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Hero;
