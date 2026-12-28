import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Download, MovieCreation, PlayArrow } from "@mui/icons-material";
import { useApiData } from "hooks";
import { Skeleton, useToast } from "components/ui";
import { openStreamripDownload } from "lib/utils/mediaActions";
import type {
  TmdbEpisode,
  TmdbSeasonDetails,
  TmdbSeasonSummary,
} from "types/tmdb";

interface TvEpisodesSectionProps {
  tmdbId: number;
  showTitle: string;
  seasons?: TmdbSeasonSummary[];
  numberOfSeasons?: number;
  selectedSeason?: number;
  activeEpisode?: number;
  isPlaying?: boolean;
  onSeasonChange?: (season: number) => void;
  onPlayEpisode?: (season: number, episode: number, episodeTitle?: string) => void;
  onEpisodesLoaded?: (season: number, episodes: TmdbEpisode[]) => void;
}

const TvEpisodesSection: React.FC<TvEpisodesSectionProps> = ({
  tmdbId,
  showTitle,
  seasons = [],
  numberOfSeasons = 1,
  selectedSeason: controlledSeason,
  activeEpisode: controlledEpisode,
  isPlaying = false,
  onSeasonChange,
  onPlayEpisode,
  onEpisodesLoaded,
}) => {
  const { toast } = useToast();

  const regularSeasons = seasons.filter((s) => s.season_number > 0);
  const seasonOptions: TmdbSeasonSummary[] =
    regularSeasons.length > 0
      ? regularSeasons
      : Array.from({ length: Math.max(1, numberOfSeasons) }, (_, idx) => ({
          id: idx + 1,
          name: `Season ${idx + 1}`,
          season_number: idx + 1,
          episode_count: 0,
        }));

  const [internalSeason, setInternalSeason] = useState<number>(
    seasonOptions[0]?.season_number ?? 1
  );
  const [internalEpisode, setInternalEpisode] = useState<number>(1);

  const selectedSeason = controlledSeason ?? internalSeason;
  const activeEpisode = controlledEpisode ?? internalEpisode;

  const { data, loading, error } = useApiData<TmdbSeasonDetails>(
    tmdbId ? `/api/tmdb/tv/${tmdbId}/season/${selectedSeason}` : null
  );

  const episodes = useMemo(() => data?.episodes ?? [], [data?.episodes]);

  useEffect(() => {
    if (!loading && episodes.length > 0) {
      onEpisodesLoaded?.(selectedSeason, episodes);
    }
  }, [episodes, loading, onEpisodesLoaded, selectedSeason]);

  const handleEpisodeSelect = (episodeNumber: number, episodeTitle?: string) => {
    setInternalEpisode(episodeNumber);
    onPlayEpisode?.(selectedSeason, episodeNumber, episodeTitle);
  };

  const handleSeasonSelect = (seasonNumber: number) => {
    setInternalSeason(seasonNumber);
    setInternalEpisode(1);
    onSeasonChange?.(seasonNumber);
  };

  const handleEpisodeDownload = (
    e: React.MouseEvent,
    episodeNumber: number,
    episodeTitle?: string
  ) => {
    e.stopPropagation();
    const { ok } = openStreamripDownload({
      mediaType: "tv",
      tmdbId,
      season: selectedSeason,
      episode: episodeNumber,
    });

    if (ok) {
      toast({
        variant: "info",
        title: "Opening download page",
        description: `${showTitle} • S${selectedSeason} E${episodeNumber}${
          episodeTitle ? ` — ${episodeTitle}` : ""
        }`,
      });
    } else {
      toast({
        variant: "error",
        title: "Download unavailable",
        description: "Missing valid TMDB ID for this episode.",
      });
    }
  };

  return (
    <section id="episodes" className="scroll-mt-20 py-8">
      <div className="my-container">
        {/* Header Row */}
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Episodes
          </h2>

          <select
            aria-label="Select season"
            value={selectedSeason}
            onChange={(e) => handleSeasonSelect(Number(e.target.value))}
            className="min-h-[44px] rounded-full liquid-glass-input px-4 py-2 text-base sm:text-sm font-medium text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none focus:ring-2 focus:ring-teal-400/50 cursor-pointer"
          >
            {seasonOptions.map((season) => (
              <option key={season.season_number} value={season.season_number}>
                {season.name || `Season ${season.season_number}`}
              </option>
            ))}
          </select>
        </div>

        {/* Episodes List Container */}
        <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
          {loading ? (
            Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 sm:p-5"
              >
                <Skeleton className="w-full sm:w-48 aspect-video shrink-0" rounded="xl" />
                <div className="flex-1 w-full flex flex-col gap-2">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-4 w-full max-w-2xl" />
                </div>
              </div>
            ))
          ) : error ? (
            <div className="p-8 text-center text-sm text-[var(--text-muted)]">
              Unable to load episodes for Season {selectedSeason}.
            </div>
          ) : episodes.length === 0 ? (
            <div className="p-8 text-center text-sm text-[var(--text-muted)]">
              No episodes available for this season yet.
            </div>
          ) : (
            episodes.map((ep, index) => {
              const isHighlighted =
                ep.episode_number === activeEpisode ||
                (index === 0 && !activeEpisode);

              return (
                <div
                  key={ep.id || ep.episode_number}
                  onClick={() => handleEpisodeSelect(ep.episode_number, ep.name)}
                  className={`group flex flex-col sm:flex-row items-start sm:items-center gap-3.5 sm:gap-4 p-3.5 sm:p-5 transition-colors cursor-pointer ${
                    isHighlighted
                      ? "bg-[var(--bg-surface-elevated)]/80"
                      : "hover:bg-[var(--bg-surface-elevated)]/50"
                  }`}
                >
                  {/* 16:9 Still Thumbnail */}
                  <div className="relative w-full sm:w-48 md:w-52 aspect-video shrink-0 overflow-hidden rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)]">
                    {ep.still_path ? (
                      <Image
                        src={`https://image.tmdb.org/t/p/w500${ep.still_path}`}
                        alt={ep.name || `Episode ${ep.episode_number}`}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 100vw, 208px"
                        loading="lazy"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[var(--text-muted)]">
                        <MovieCreation fontSize="medium" />
                      </div>
                    )}

                    {/* Play hover overlay */}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent-primary)] text-white shadow-lg">
                        <PlayArrow />
                      </span>
                    </div>

                    {isHighlighted && (
                      <span
                        className={`absolute top-2 left-2 rounded-md px-2 py-0.5 text-[11px] font-bold shadow-sm ${
                          isPlaying
                            ? "bg-[var(--accent-primary)] text-white"
                            : "bg-white text-slate-900"
                        }`}
                      >
                        {isPlaying ? "Playing" : "Up next"}
                      </span>
                    )}
                  </div>

                  {/* Episode Info */}
                  <div className="min-w-0 flex-1 flex flex-col gap-1">
                    <h3 className="text-sm sm:text-base font-bold text-[var(--text-primary)] truncate">
                      {ep.name || `Episode ${ep.episode_number}`}
                    </h3>
                    <p className="text-xs font-medium text-[var(--text-muted)]">
                      E{ep.episode_number}
                      {ep.runtime ? ` • ${ep.runtime} min` : ""}
                    </p>
                    {ep.overview && (
                      <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)] line-clamp-2 sm:line-clamp-3 leading-relaxed">
                        {ep.overview}
                      </p>
                    )}
                  </div>

                  {/* Right Action Buttons */}
                  <div className="self-end sm:self-center shrink-0 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEpisodeSelect(ep.episode_number, ep.name);
                      }}
                      aria-label={`Play Season ${selectedSeason} Episode ${ep.episode_number}`}
                      title={`Play S${selectedSeason} E${ep.episode_number}`}
                      className={`inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full transition-all cursor-pointer ${
                        isHighlighted && isPlaying
                          ? "bg-[var(--accent-primary)] text-white shadow-md shadow-teal-500/25"
                          : "liquid-glass-control text-[var(--text-secondary)] hover:border-[var(--accent-primary)]/60 hover:text-[var(--accent-primary)]"
                      }`}
                    >
                      <PlayArrow fontSize="small" />
                    </button>

                    <button
                      type="button"
                      onClick={(e) =>
                        handleEpisodeDownload(e, ep.episode_number, ep.name)
                      }
                      aria-label={`Download Season ${selectedSeason} Episode ${ep.episode_number}`}
                      title={`Download S${selectedSeason} E${ep.episode_number}`}
                      className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full liquid-glass-control text-[var(--text-secondary)] hover:border-[var(--accent-primary)]/60 hover:text-[var(--accent-primary)] transition-all cursor-pointer"
                    >
                      <Download fontSize="small" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};

export default TvEpisodesSection;
