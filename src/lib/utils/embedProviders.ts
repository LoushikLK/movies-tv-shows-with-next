import type { MediaType } from "types/tmdb";

export interface EmbedUrlParams {
  mediaType: MediaType;
  tmdbId: string | number;
  title?: string;
  season?: number;
  episode?: number;
}

export interface EmbedProvider {
  id: string;
  name: string;
  badge?: string;
  description: string;
  buildUrl: (params: EmbedUrlParams) => string;
}

const PREFERRED_SERVER_KEY = "moviehub_preferred_embed_server";

function normalizePositiveInt(value: number | undefined, fallback = 1): number {
  return Number.isInteger(value) && (value as number) > 0
    ? (value as number)
    : fallback;
}

export const EMBED_PROVIDERS: EmbedProvider[] = [
  {
    id: "vidrift",
    name: "VidRift",
    badge: "Default",
    description: "Fast responsive player with progress sync & custom styling",
    buildUrl: ({ mediaType, tmdbId, title, season, episode }) => {
      const id = encodeURIComponent(String(tmdbId).trim());
      const base =
        mediaType === "tv"
          ? `https://embed.vidrift.net/embed/tv/${id}/${normalizePositiveInt(season)}/${normalizePositiveInt(episode)}`
          : `https://embed.vidrift.net/embed/movie/${id}`;

      const query = new URLSearchParams();
      if (title?.trim()) {
        query.set("title", title.trim());
      }
      query.set("accent", "14b8a6");
      query.set("autoplay", "1");

      return `${base}?${query.toString()}`;
    },
  },
  {
    id: "vidlink",
    name: "VidLink",
    badge: "HD",
    description: "Modern multi-source adaptive HLS player",
    buildUrl: ({ mediaType, tmdbId, season, episode }) => {
      const id = encodeURIComponent(String(tmdbId).trim());
      const base =
        mediaType === "tv"
          ? `https://vidlink.pro/tv/${id}/${normalizePositiveInt(season)}/${normalizePositiveInt(episode)}`
          : `https://vidlink.pro/movie/${id}`;

      const query = new URLSearchParams({
        primaryColor: "14b8a6",
        secondaryColor: "0f172a",
        autoplay: "true",
      });
      return `${base}?${query.toString()}`;
    },
  },
  {
    id: "vidfast",
    name: "VidFast",
    description: "High-speed alternate streaming server",
    buildUrl: ({ mediaType, tmdbId, season, episode }) => {
      const id = encodeURIComponent(String(tmdbId).trim());
      const base =
        mediaType === "tv"
          ? `https://vidfast.pro/tv/${id}/${normalizePositiveInt(season)}/${normalizePositiveInt(episode)}`
          : `https://vidfast.pro/movie/${id}`;

      const query = new URLSearchParams({
        autoPlay: "true",
        theme: "14b8a6",
      });
      return `${base}?${query.toString()}`;
    },
  },
  {
    id: "vidsrc",
    name: "VidSrc",
    description: "Classic reliable TMDB embed player",
    buildUrl: ({ mediaType, tmdbId, season, episode }) => {
      const id = encodeURIComponent(String(tmdbId).trim());
      if (mediaType === "tv") {
        return `https://vidsrc.to/embed/tv/${id}/${normalizePositiveInt(season)}/${normalizePositiveInt(episode)}`;
      }
      return `https://vidsrc.to/embed/movie/${id}`;
    },
  },
  {
    id: "autoembed",
    name: "AutoEmbed",
    description: "Backup multi-mirror embed server",
    buildUrl: ({ mediaType, tmdbId, season, episode }) => {
      const id = encodeURIComponent(String(tmdbId).trim());
      if (mediaType === "tv") {
        return `https://player.autoembed.cc/embed/tv/${id}/${normalizePositiveInt(season)}/${normalizePositiveInt(episode)}`;
      }
      return `https://player.autoembed.cc/embed/movie/${id}`;
    },
  },
  {
    id: "superembed",
    name: "SuperEmbed",
    description: "Multi-source aggregator with built-in server picker",
    buildUrl: ({ mediaType, tmdbId, season, episode }) => {
      const id = encodeURIComponent(String(tmdbId).trim());
      if (mediaType === "tv") {
        return `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${normalizePositiveInt(season)}&e=${normalizePositiveInt(episode)}`;
      }
      return `https://multiembed.mov/?video_id=${id}&tmdb=1`;
    },
  },
  {
    id: "twoembed",
    name: "2Embed",
    description: "Additional fallback embed source",
    buildUrl: ({ mediaType, tmdbId, season, episode }) => {
      const id = encodeURIComponent(String(tmdbId).trim());
      if (mediaType === "tv") {
        return `https://www.2embed.cc/embedtv/${id}&s=${normalizePositiveInt(season)}&e=${normalizePositiveInt(episode)}`;
      }
      return `https://www.2embed.cc/embed/${id}`;
    },
  },
];

export const DEFAULT_EMBED_PROVIDER_ID = EMBED_PROVIDERS[0].id;

export function getEmbedProviderById(id?: string | null): EmbedProvider {
  if (!id) return EMBED_PROVIDERS[0];
  return (
    EMBED_PROVIDERS.find((provider) => provider.id === id) ?? EMBED_PROVIDERS[0]
  );
}

export function getEmbedUrl(
  providerId: string | undefined | null,
  params: EmbedUrlParams
): string | null {
  const normalizedId = String(params.tmdbId ?? "").trim();
  if (!/^\d+$/.test(normalizedId)) {
    return null;
  }

  const provider = getEmbedProviderById(providerId);
  return provider.buildUrl({ ...params, tmdbId: normalizedId });
}

export function getSavedEmbedProviderId(): string {
  if (typeof window === "undefined") return DEFAULT_EMBED_PROVIDER_ID;
  try {
    const saved = window.localStorage.getItem(PREFERRED_SERVER_KEY);
    if (saved && EMBED_PROVIDERS.some((p) => p.id === saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return DEFAULT_EMBED_PROVIDER_ID;
}

export function saveEmbedProviderId(providerId: string): void {
  if (typeof window === "undefined") return;
  try {
    if (EMBED_PROVIDERS.some((p) => p.id === providerId)) {
      window.localStorage.setItem(PREFERRED_SERVER_KEY, providerId);
    }
  } catch {
    // Ignore storage access errors
  }
}
