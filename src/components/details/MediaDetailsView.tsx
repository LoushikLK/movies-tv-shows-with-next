import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  BookmarkAdd,
  BookmarkAdded,
  Download,
  Language,
  MovieCreation,
  Person,
  PlayArrow,
  Star,
} from "@mui/icons-material";
import { useDetails } from "hooks";
import {
  openStreamripDownload,
  pickBestTitleLogo,
  toggleFavoriteItem,
} from "lib/utils/mediaActions";
import {
  BOOKMARKS_UPDATED_EVENT,
  isLocallyBookmarked,
  setLocalBookmark,
} from "lib/utils/localBookmarks";
import { useAppContext } from "context";
import { VideoPlayer } from "components/common";
import TvEpisodesSection from "./TvEpisodesSection";
import {
  Badge,
  Button,
  Carousel,
  DetailsSkeleton,
  MediaCard,
  useToast,
} from "components/ui";
import type { MediaType, TmdbMediaDetails } from "types/tmdb";

interface MediaDetailsViewProps {
  mediaType: MediaType;
  data?: TmdbMediaDetails;
  loading: boolean;
  error?: string | null;
}

const MediaDetailsView: React.FC<MediaDetailsViewProps> = ({
  mediaType,
  data,
  loading,
  error,
}) => {
  const [playYoutube, setPlayYoutube] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteBusy, setFavoriteBusy] = useState(false);

  const { user } = useAppContext();
  const { toast } = useToast();

  const title =
    data?.title ||
    data?.original_title ||
    data?.name ||
    data?.original_name ||
    "Untitled";

  const youtubeData = useDetails.useYoutubeData(data?.id ? title : null);

  useEffect(() => {
    if (!data?.id) return;

    const syncLocal = () => {
      setIsFavorite(isLocallyBookmarked(mediaType, data.id));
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
              showId: data.id,
            }),
          }
        );
        const json = await response.json();
        if (active && response.status === 200) {
          const exists = Boolean(json?.data?.exist);
          setIsFavorite(exists || isLocallyBookmarked(mediaType, data.id));
          if (exists) {
            setLocalBookmark(mediaType, data.id, true);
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
  }, [data?.id, mediaType, user?._id]);

  const handleToggleFavorite = async () => {
    if (!data?.id) return;
    setFavoriteBusy(true);

    try {
      const result = await toggleFavoriteItem({
        userId: user?._id || undefined,
        mediaType,
        showId: data.id,
      });
      if (!result.ok) {
        toast({
          variant: "error",
          title: "Could not update bookmark",
          description: result.message,
        });
        return;
      }

      const added =
        typeof result.added === "boolean" ? result.added : !isFavorite;
      setIsFavorite(added);
      toast({
        variant: "success",
        title: added ? "Added to Favorites" : "Removed from Favorites",
        description: title,
      });
    } catch {
      toast({
        variant: "error",
        title: "Something went wrong",
        description: "Unable to update your favorites right now.",
      });
    } finally {
      setFavoriteBusy(false);
    }
  };

  if (loading) {
    return <DetailsSkeleton />;
  }

  if (error || !data?.id) {
    return (
      <div className="my-container py-20 text-center">
        <div className="mx-auto max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8">
          <h1 className="text-xl font-bold text-[var(--text-primary)]">
            Title unavailable
          </h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            {error || "We could not find details for this title."}
          </p>
        </div>
      </div>
    );
  }

  // Prefer TMDB official trailer, fallback to YouTube search proxy
  const tmdbTrailer =
    data.videos?.results?.find(
      (v) => v.site === "YouTube" && v.type === "Trailer"
    ) ?? data.videos?.results?.find((v) => v.site === "YouTube");

  const trailerKey =
    tmdbTrailer?.key || youtubeData?.data?.items?.[0]?.id?.videoId || "";

  const castList = (
    mediaType === "tv"
      ? data.aggregate_credits?.cast
      : data.credits?.cast
  )?.slice(0, 15) ?? [];

  const watchProviderRegion =
    data["watch/providers"]?.results?.US ||
    Object.values(data["watch/providers"]?.results ?? {})[0];
  const providers = [
    ...(watchProviderRegion?.flatrate ?? []),
    ...(watchProviderRegion?.rent ?? []),
  ].filter(
    (p, idx, arr) =>
      arr.findIndex((other) => other.provider_id === p.provider_id) === idx
  );

  const similarItems = data.similar?.results ?? [];
  const recommendedItems = data.recommendations?.results ?? [];

  const dateStr = data.release_date || data.first_air_date;
  const year = dateStr ? new Date(dateStr).getFullYear() : null;
  const runtime =
    data.runtime ||
    (data.episode_run_time && data.episode_run_time[0]) ||
    null;
  const titleLogo = pickBestTitleLogo(data.images?.logos);

  return (
    <article className="pb-6 sm:pb-12 overflow-x-clip">
      {playYoutube && trailerKey && (
        <VideoPlayer
          close={() => setPlayYoutube(false)}
          title={`${title} — Trailer`}
          url={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=0`}
        />
      )}

      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-[#070b14] min-h-[58vh] sm:min-h-[70vh] lg:min-h-[50vw] flex items-end">
        {data.backdrop_path && (
          <Image
            src={`https://image.tmdb.org/t/p/w1280${data.backdrop_path}`}
            alt={title}
            fill
            priority
            unoptimized
            sizes="100vw"
            className="object-cover object-top opacity-45"
          />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--bg-canvas)] via-[#070b14]/65 to-[#070b14]/30" />

        <div className="relative z-10 w-full my-container pt-24 pb-10 sm:pt-28 sm:pb-16">
          <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start">
            {/* Poster */}
            <div className="relative w-44 sm:w-60 md:w-64 aspect-[2/3] shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-[var(--bg-surface-elevated)] shadow-2xl mx-auto md:mx-0">
              {data.poster_path ? (
                <Image
                  src={`https://image.tmdb.org/t/p/w500${data.poster_path}`}
                  alt={title}
                  fill
                  unoptimized
                  sizes="256px"
                  className="object-cover object-top"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[var(--text-muted)]">
                  <MovieCreation fontSize="large" />
                </div>
              )}
            </div>

            {/* Metadata */}
            <div className="flex-1 flex flex-col gap-4 text-white">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="accent" className="uppercase">
                  {mediaType === "tv" ? "TV Series" : "Movie"}
                </Badge>
                {typeof data.vote_average === "number" &&
                  data.vote_average > 0 && (
                    <Badge variant="amber">
                      <Star sx={{ fontSize: 13 }} />
                      {data.vote_average.toFixed(1)}
                    </Badge>
                  )}
                {year && !Number.isNaN(year) && (
                  <Badge variant="glass">{year}</Badge>
                )}
                {runtime && <Badge variant="glass">{runtime} min</Badge>}
                {mediaType === "tv" && data.number_of_seasons && (
                  <Badge variant="glass">
                    {data.number_of_seasons} Season
                    {data.number_of_seasons > 1 ? "s" : ""}
                  </Badge>
                )}
                {data.status && <Badge variant="glass">{data.status}</Badge>}
              </div>

              <div>
                {titleLogo?.file_path ? (
                  <div className="py-1">
                    <h1 className="sr-only">{title}</h1>
                    <Image
                      src={`https://image.tmdb.org/t/p/w500${titleLogo.file_path}`}
                      alt={title}
                      width={titleLogo.width || 400}
                      height={titleLogo.height || 130}
                      unoptimized
                      priority
                      className="max-h-20 sm:max-h-24 lg:max-h-28 w-auto max-w-[250px] sm:max-w-[360px] lg:max-w-[420px] object-contain object-left drop-shadow-[0_6px_24px_rgba(0,0,0,0.85)]"
                    />
                  </div>
                ) : (
                  <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                    {title}
                  </h1>
                )}
                {data.tagline && (
                  <p className="mt-1.5 text-sm sm:text-base italic text-teal-300/90">
                    &ldquo;{data.tagline}&rdquo;
                  </p>
                )}
              </div>

              {data.genres && data.genres.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {data.genres.map((genre) => (
                    <Badge key={genre.id} variant="glass">
                      {genre.name}
                    </Badge>
                  ))}
                </div>
              )}

              {data.overview && (
                <p className="max-w-3xl text-sm sm:text-base text-slate-200 leading-relaxed">
                  {data.overview}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {trailerKey && (
                  <Button
                    variant="primary"
                    size="lg"
                    leftIcon={<PlayArrow />}
                    onClick={() => setPlayYoutube(true)}
                  >
                    Watch Trailer
                  </Button>
                )}

                <Button
                  variant={isFavorite ? "secondary" : "ghost"}
                  size="lg"
                  loading={favoriteBusy}
                  onClick={handleToggleFavorite}
                  className={
                    isFavorite
                      ? "border-teal-400/50 text-teal-300"
                      : "border border-white/25 bg-white/10 text-white hover:bg-white/20"
                  }
                  leftIcon={isFavorite ? <BookmarkAdded /> : <BookmarkAdd />}
                >
                  {isFavorite ? "In Favorites" : "Add to Favorites"}
                </Button>

                <Button
                  variant="ghost"
                  size="lg"
                  onClick={() => {
                    if (mediaType === "tv") {
                      document
                        .getElementById("episodes")
                        ?.scrollIntoView({ behavior: "smooth" });
                      return;
                    }

                    const { ok } = openStreamripDownload({
                      mediaType: "movie",
                      tmdbId: data.id,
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
                  }}
                  className="border border-white/25 bg-white/10 text-white hover:bg-white/20"
                  leftIcon={<Download />}
                >
                  {mediaType === "tv" ? "Download Episodes" : "Download"}
                </Button>

                {data.homepage && (
                  <a
                    href={data.homepage}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] h-11 sm:h-12 items-center gap-2 rounded-full border border-white/25 bg-white/12 px-5 text-sm font-semibold text-white backdrop-blur-xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.25)] hover:bg-white/22 transition-all"
                  >
                    <Language fontSize="small" />
                    Official Site
                  </a>
                )}
              </div>

              {/* Watch Providers */}
              {providers.length > 0 && (
                <div className="pt-2">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Where to Watch
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {providers.slice(0, 8).map((provider) => (
                      <div
                        key={provider.provider_id}
                        title={provider.provider_name}
                        className="flex items-center gap-2 rounded-full border border-white/20 bg-white/12 px-3 py-1.5 backdrop-blur-xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2)]"
                      >
                        {provider.logo_path && (
                          <Image
                            src={`https://image.tmdb.org/t/p/w92${provider.logo_path}`}
                            alt={provider.provider_name}
                            width={24}
                            height={24}
                            unoptimized
                            className="rounded-md"
                          />
                        )}
                        <span className="text-xs font-medium text-white">
                          {provider.provider_name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Episodes (TV Shows) */}
      {mediaType === "tv" && (
        <TvEpisodesSection
          tmdbId={data.id}
          showTitle={title}
          seasons={data.seasons}
          numberOfSeasons={data.number_of_seasons}
        />
      )}

      {/* Top Billed Cast */}
      {castList.length > 0 && (
        <Carousel title="Top Billed Cast">
          {castList.map((member) => {
            const role =
              member.character || member.roles?.[0]?.character || "";
            return (
              <div
                key={member.id}
                className="w-[8.75rem] sm:w-[10.5rem] shrink-0 snap-start rounded-2xl overflow-hidden surface-card"
              >
                <div className="relative aspect-[3/4] w-full bg-[var(--bg-surface-elevated)]">
                  {member.profile_path ? (
                    <Image
                      src={`https://image.tmdb.org/t/p/w300${member.profile_path}`}
                      alt={member.name}
                      fill
                      unoptimized
                      sizes="168px"
                      loading="lazy"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[var(--text-muted)]">
                      <Person fontSize="large" />
                    </div>
                  )}
                </div>
                <div className="p-2.5">
                  <p className="truncate text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                    {member.name || member.original_name}
                  </p>
                  {role && (
                    <p className="truncate text-xs text-[var(--text-muted)]">
                      {role}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </Carousel>
      )}

      {/* Recommendations */}
      {recommendedItems.length > 0 && (
        <Carousel title="Recommended for You">
          {recommendedItems.map((item) => (
            <MediaCard key={item.id} item={item} />
          ))}
        </Carousel>
      )}

      {/* Similar */}
      {similarItems.length > 0 && (
        <Carousel title="More Like This">
          {similarItems.map((item) => (
            <MediaCard
              key={item.id}
              item={{ ...item, media_type: mediaType }}
            />
          ))}
        </Carousel>
      )}
    </article>
  );
};

export default MediaDetailsView;
