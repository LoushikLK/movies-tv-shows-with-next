import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  BookmarkAdd,
  BookmarkAdded,
  Download,
  Language,
  MovieCreation,
  Person,
  PlayArrow,
  Star,
  Theaters,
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
import { EmbedPlayer, VideoPlayer } from "components/common";
import TvEpisodesSection from "./TvEpisodesSection";
import {
  Badge,
  Button,
  Carousel,
  DetailsSkeleton,
  useToast,
} from "components/ui";
import type { MediaType, TmdbEpisode, TmdbMediaDetails } from "types/tmdb";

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
  const [showPlayer, setShowPlayer] = useState(false);
  const [activeSeason, setActiveSeason] = useState(1);
  const [activeEpisode, setActiveEpisode] = useState(1);
  const [seasonEpisodes, setSeasonEpisodes] = useState<TmdbEpisode[]>([]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteBusy, setFavoriteBusy] = useState(false);

  const { user } = useAppContext();
  const { toast } = useToast();
  const router = useRouter();

  const title =
    data?.title ||
    data?.original_title ||
    data?.name ||
    data?.original_name ||
    "Untitled";

  const youtubeData = useDetails.useYoutubeData(data?.id ? title : null);

  // Auto-open fullscreen player when navigated with ?watch=1 or #watch
  useEffect(() => {
    if (!router.isReady || !data?.id) return;
    const watchParam = router.query.watch === "1";
    const sParam = Number(router.query.s);
    const eParam = Number(router.query.e);
    const hasHash =
      typeof window !== "undefined" && window.location.hash === "#watch";

    if (watchParam || hasHash) {
      const timer = window.setTimeout(() => {
        if (mediaType === "tv") {
          if (Number.isInteger(sParam) && sParam > 0) setActiveSeason(sParam);
          if (Number.isInteger(eParam) && eParam > 0) setActiveEpisode(eParam);
        }
        setShowPlayer(true);
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [
    data?.id,
    mediaType,
    router.isReady,
    router.query.e,
    router.query.s,
    router.query.watch,
  ]);

  const handleEpisodesLoaded = useCallback(
    (_season: number, episodes: TmdbEpisode[]) => {
      setSeasonEpisodes(episodes);
    },
    []
  );

  const handlePlayEpisode = useCallback((season: number, episode: number) => {
    setActiveSeason(season);
    setActiveEpisode(episode);
    setShowPlayer(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleSeasonChange = useCallback((season: number) => {
    setActiveSeason(season);
    setActiveEpisode(1);
    setSeasonEpisodes([]);
  }, []);

  const currentEpisodeIndex = seasonEpisodes.findIndex(
    (ep) => ep.episode_number === activeEpisode
  );
  const currentEpisodeInfo =
    currentEpisodeIndex >= 0 ? seasonEpisodes[currentEpisodeIndex] : undefined;
  const hasPrevEpisode = currentEpisodeIndex > 0;
  const hasNextEpisode =
    currentEpisodeIndex >= 0 && currentEpisodeIndex < seasonEpisodes.length - 1;

  const handlePrevEpisode = useCallback(() => {
    if (!hasPrevEpisode) return;
    const prev = seasonEpisodes[currentEpisodeIndex - 1];
    if (prev) setActiveEpisode(prev.episode_number);
  }, [currentEpisodeIndex, hasPrevEpisode, seasonEpisodes]);

  const handleNextEpisode = useCallback(() => {
    if (!hasNextEpisode) return;
    const next = seasonEpisodes[currentEpisodeIndex + 1];
    if (next) setActiveEpisode(next.episode_number);
  }, [currentEpisodeIndex, hasNextEpisode, seasonEpisodes]);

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

      {/* Hero Banner OR Inline Theater Player */}
      {showPlayer ? (
        <section id="watch" aria-label={`Watching ${title}`}>
          <EmbedPlayer
            bannerMode
            mediaType={mediaType}
            tmdbId={data.id}
            title={title}
            season={activeSeason}
            episode={activeEpisode}
            episodeTitle={currentEpisodeInfo?.name}
            hasPrevEpisode={hasPrevEpisode}
            hasNextEpisode={hasNextEpisode}
            onPrevEpisode={mediaType === "tv" ? handlePrevEpisode : undefined}
            onNextEpisode={mediaType === "tv" ? handleNextEpisode : undefined}
            onClose={() => setShowPlayer(false)}
          />
        </section>
      ) : (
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
                <Button
                  variant="primary"
                  size="lg"
                  leftIcon={<PlayArrow />}
                  onClick={() => setShowPlayer(true)}
                >
                  {mediaType === "tv"
                    ? `Watch S${activeSeason} E${activeEpisode}`
                    : "Watch Now"}
                </Button>

                {trailerKey && (
                  <Button
                    variant="ghost"
                    size="lg"
                    leftIcon={<Theaters />}
                    onClick={() => setPlayYoutube(true)}
                    className="border border-white/25 bg-white/10 text-white hover:bg-white/20"
                  >
                    Trailer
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
      )}

      {/* Episodes (TV Shows) */}
      {mediaType === "tv" && (
        <TvEpisodesSection
          tmdbId={data.id}
          showTitle={title}
          seasons={data.seasons}
          numberOfSeasons={data.number_of_seasons}
          selectedSeason={activeSeason}
          activeEpisode={activeEpisode}
          isPlaying={showPlayer}
          onSeasonChange={handleSeasonChange}
          onPlayEpisode={handlePlayEpisode}
          onEpisodesLoaded={handleEpisodesLoaded}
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

      {/* Recommendations (Vertical Poster Grid) */}
      {recommendedItems.length > 0 && (
        <section className="py-8">
          <div className="my-container">
            <h2 className="mb-5 text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Recommended for You
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
              {recommendedItems.map((item) => {
                const isRecTv = Boolean(
                  item.media_type === "tv" ||
                    item.first_air_date ||
                    (!item.title && item.name)
                );
                const recHref = isRecTv
                  ? `/details/tv/${item.id}`
                  : `/details/movie/${item.id}`;
                const recTitle =
                  item.title ||
                  item.name ||
                  item.original_title ||
                  item.original_name ||
                  "Untitled";
                const recDate = item.release_date || item.first_air_date;
                const recYear = recDate ? new Date(recDate).getFullYear() : null;
                const recRating =
                  typeof item.vote_average === "number" &&
                  item.vote_average > 0
                    ? item.vote_average.toFixed(1)
                    : null;
                const recImage = item.poster_path || item.backdrop_path;
                const recImageUrl = recImage
                  ? `https://image.tmdb.org/t/p/${item.poster_path ? "w500" : "w780"}${recImage}`
                  : null;

                return (
                  <Link
                    key={`${isRecTv ? "tv" : "movie"}-${item.id}`}
                    href={recHref}
                    className="group flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl"
                  >
                    <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] shadow-md transition-all duration-300 group-hover:-translate-y-1 group-hover:border-teal-500/50 group-hover:shadow-xl">
                      {recImageUrl ? (
                        <Image
                          src={recImageUrl}
                          alt={recTitle}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 16vw"
                          loading="lazy"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[var(--text-muted)]">
                          <MovieCreation fontSize="large" />
                        </div>
                      )}

                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-white/20 text-white backdrop-blur-md shadow-lg">
                          <PlayArrow />
                        </span>
                      </div>
                    </div>

                    <div className="mt-2 flex flex-col gap-0.5 px-0.5">
                      <h3 className="truncate text-xs sm:text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                        {recTitle}
                      </h3>
                      <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                        {recRating && (
                          <span className="inline-flex items-center gap-0.5 font-medium text-[var(--text-secondary)]">
                            <Star sx={{ fontSize: 12 }} className="text-amber-400" />
                            {recRating}
                          </span>
                        )}
                        {recYear && !Number.isNaN(recYear) && (
                          <span>{recYear}</span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </article>
  );
};

export default MediaDetailsView;
