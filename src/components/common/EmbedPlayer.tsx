import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Close,
  Fullscreen,
  FullscreenExit,
  OpenInNew,
  Refresh,
  SkipNext,
  SkipPrevious,
  Tv,
} from "@mui/icons-material";
import {
  DEFAULT_EMBED_PROVIDER_ID,
  EMBED_PROVIDERS,
  getEmbedProviderById,
  getEmbedUrl,
  getSavedEmbedProviderId,
  saveEmbedProviderId,
} from "lib/utils/embedProviders";
import type { MediaType } from "types/tmdb";

export interface EmbedPlayerProps {
  mediaType: MediaType;
  tmdbId: number | string;
  title: string;
  season?: number;
  episode?: number;
  episodeTitle?: string;
  hasPrevEpisode?: boolean;
  hasNextEpisode?: boolean;
  onPrevEpisode?: () => void;
  onNextEpisode?: () => void;
  onClose?: () => void;
  fullscreenOverlay?: boolean;
  bannerMode?: boolean;
}

const EmbedPlayer: React.FC<EmbedPlayerProps> = ({
  mediaType,
  tmdbId,
  title,
  season = 1,
  episode = 1,
  episodeTitle,
  hasPrevEpisode = false,
  hasNextEpisode = false,
  onPrevEpisode,
  onNextEpisode,
  onClose,
  fullscreenOverlay = false,
  bannerMode = false,
}) => {
  const [providerId, setProviderId] = useState<string>(
    DEFAULT_EMBED_PROVIDER_ID
  );
  const [reloadCount, setReloadCount] = useState(0);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Sync preferred server from localStorage after hydration
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const saved = getSavedEmbedProviderId();
      if (saved !== DEFAULT_EMBED_PROVIDER_ID) {
        setProviderId(saved);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Track native fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsNativeFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  // Lock body scroll & support Escape to close in fullscreen overlay mode
  useEffect(() => {
    if (!fullscreenOverlay) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.fullscreenElement) {
        onClose?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [fullscreenOverlay, onClose]);

  // Listen for VidRift exit postMessage event
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== "https://embed.vidrift.net") return;
      if (
        event.data &&
        typeof event.data === "object" &&
        (event.data as { type?: string }).type === "vidrift:exit"
      ) {
        onClose?.();
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [onClose]);

  const activeProvider = useMemo(
    () => getEmbedProviderById(providerId),
    [providerId]
  );

  const embedUrl = useMemo(
    () =>
      getEmbedUrl(providerId, {
        mediaType,
        tmdbId,
        title,
        season,
        episode,
      }),
    [providerId, mediaType, tmdbId, title, season, episode]
  );

  const iframeKey = `${providerId}-${mediaType}-${tmdbId}-${season}-${episode}-${reloadCount}`;
  const isLoading = Boolean(embedUrl) && loadedKey !== iframeKey;

  const handleSelectProvider = (id: string) => {
    setProviderId(id);
    saveEmbedProviderId(id);
  };

  const handleReload = () => {
    setReloadCount((prev) => prev + 1);
  };

  const handleToggleFullscreen = () => {
    const el = rootRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      void el.requestFullscreen().catch(() => {});
    }
  };

  const handleClose = () => {
    if (document.fullscreenElement) {
      void document
        .exitFullscreen()
        .catch(() => {})
        .finally(() => onClose?.());
      return;
    }
    onClose?.();
  };

  if (!embedUrl) {
    return (
      <div
        className={
          fullscreenOverlay
            ? "fixed inset-0 z-[120] flex items-center justify-center bg-black/95 p-6 text-white"
            : "rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center"
        }
      >
        <div className="text-center">
          <p className="text-sm font-medium text-slate-300">
            Playback is unavailable for this title.
          </p>
          {onClose && (
            <button
              type="button"
              onClick={handleClose}
              className="mt-4 rounded-full border border-white/25 bg-white/10 px-5 py-2 text-sm font-semibold text-white hover:bg-white/20 cursor-pointer"
            >
              Close
            </button>
          )}
        </div>
      </div>
    );
  }

  const isDarkChrome = fullscreenOverlay || bannerMode;

  return (
    <div
      ref={rootRef}
      role={fullscreenOverlay ? "dialog" : undefined}
      aria-modal={fullscreenOverlay ? "true" : undefined}
      aria-label={`Playing ${title}`}
      className={
        fullscreenOverlay
          ? "fixed inset-0 z-[120] flex h-dvh w-screen flex-col bg-black text-white"
          : bannerMode
            ? `flex flex-col bg-[#05080f] text-white ${
                isNativeFullscreen
                  ? "h-dvh w-screen"
                  : "w-full border-b border-white/10 pt-16 sm:pt-20"
              }`
            : "overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl"
      }
    >
      {/* Top Bar */}
      <div
        className={
          isDarkChrome
            ? "flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#070b14]/95 px-4 py-2.5 sm:px-6 backdrop-blur-xl"
            : "flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/70 px-4 py-3 sm:px-5"
        }
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-500/20 text-teal-400">
            <Tv fontSize="small" />
          </span>
          <div className="min-w-0">
            <h2
              className={`truncate text-sm sm:text-base font-bold ${
                isDarkChrome ? "text-white" : "text-[var(--text-primary)]"
              }`}
            >
              {title}
            </h2>
            <p
              className={`truncate text-xs ${
                isDarkChrome ? "text-slate-400" : "text-[var(--text-muted)]"
              }`}
            >
              {mediaType === "tv"
                ? `Season ${season} • Episode ${episode}${
                    episodeTitle ? ` — ${episodeTitle}` : ""
                  } • `
                : ""}
              {activeProvider.name}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {mediaType === "tv" && (onPrevEpisode || onNextEpisode) && (
            <div className="mr-0.5 flex items-center gap-1">
              <button
                type="button"
                onClick={onPrevEpisode}
                disabled={!hasPrevEpisode}
                title="Previous Episode"
                aria-label="Previous episode"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <SkipPrevious fontSize="small" />
              </button>
              <button
                type="button"
                onClick={onNextEpisode}
                disabled={!hasNextEpisode}
                title="Next Episode"
                aria-label="Next episode"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <SkipNext fontSize="small" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleReload}
            title="Reload player"
            aria-label="Reload player"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            <Refresh fontSize="small" />
          </button>

          <a
            href={embedUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Open player in new tab"
            aria-label="Open player in new tab"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20 transition-colors"
          >
            <OpenInNew sx={{ fontSize: 17 }} />
          </a>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            title={isNativeFullscreen ? "Exit fullscreen" : "Fullscreen"}
            aria-label={
              isNativeFullscreen ? "Exit fullscreen" : "Enter fullscreen"
            }
            className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            {isNativeFullscreen ? (
              <FullscreenExit fontSize="small" />
            ) : (
              <Fullscreen fontSize="small" />
            )}
          </button>

          {onClose && (
            <button
              type="button"
              onClick={handleClose}
              title="Close player (Esc)"
              aria-label="Close player"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-red-500/80 hover:border-red-400/60 transition-colors cursor-pointer"
            >
              <Close fontSize="small" />
            </button>
          )}
        </div>
      </div>

      {/* Iframe Area */}
      <div
        className={
          fullscreenOverlay || (bannerMode && isNativeFullscreen)
            ? "relative min-h-0 flex-1 w-full bg-black"
            : bannerMode
              ? "relative mx-auto w-full max-w-6xl bg-black"
              : "relative w-full bg-black"
        }
        style={
          fullscreenOverlay || (bannerMode && isNativeFullscreen)
            ? undefined
            : bannerMode
              ? { height: "min(70dvh, 56.25vw)" }
              : { paddingBottom: "56.25%", height: 0 }
        }
      >
        {isLoading && (
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#070b14]">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-teal-400" />
            <p className="text-xs font-medium text-slate-300">
              Loading {activeProvider.name}...
            </p>
          </div>
        )}

        <iframe
          key={iframeKey}
          src={embedUrl}
          title={`${title}${mediaType === "tv" ? ` S${season}E${episode}` : ""} — ${activeProvider.name}`}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            border: 0,
          }}
          allowFullScreen
          allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => setLoadedKey(iframeKey)}
        />
      </div>

      {/* Server Switcher Bar */}
      <div
        className={
          isDarkChrome
            ? "flex shrink-0 items-center gap-3 overflow-x-auto border-t border-white/10 bg-[#070b14]/95 px-4 py-2.5 sm:px-6 backdrop-blur-xl scrollbar-none"
            : "flex flex-col gap-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5 sm:px-5"
        }
      >
        <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Server
        </span>
        <div className="flex items-center gap-1.5 sm:gap-2">
          {EMBED_PROVIDERS.map((provider) => {
            const isActive = provider.id === activeProvider.id;
            return (
              <button
                key={provider.id}
                type="button"
                onClick={() => handleSelectProvider(provider.id)}
                title={provider.description}
                aria-pressed={isActive}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? "bg-teal-500 text-white shadow-md shadow-teal-500/25"
                    : "border border-white/15 bg-white/8 text-slate-300 hover:bg-white/15 hover:text-white"
                }`}
              >
                <span>{provider.name}</span>
                {provider.badge && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide ${
                      isActive
                        ? "bg-white/25 text-white"
                        : "bg-teal-500/20 text-teal-300"
                    }`}
                  >
                    {provider.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default EmbedPlayer;
