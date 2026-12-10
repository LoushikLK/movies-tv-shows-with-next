import type { MediaType } from "types/tmdb";
import {
  setLocalBookmark,
  toggleLocalBookmark,
} from "./localBookmarks";

const STREAMRIP_BASE_URL = "https://streamrip.fun";

export interface StreamripDownloadParams {
  mediaType: MediaType;
  tmdbId: string | number;
  season?: number;
  episode?: number;
}

export function getStreamripDownloadUrl({
  mediaType,
  tmdbId,
  season = 1,
  episode = 1,
}: StreamripDownloadParams): string | null {
  const normalizedId = String(tmdbId ?? "").trim();
  if (!/^\d+$/.test(normalizedId)) {
    return null;
  }

  if (mediaType === "tv") {
    const safeSeason = Number.isInteger(season) && season > 0 ? season : 1;
    const safeEpisode = Number.isInteger(episode) && episode > 0 ? episode : 1;
    return `${STREAMRIP_BASE_URL}/tv/${normalizedId}/${safeSeason}/${safeEpisode}`;
  }

  return `${STREAMRIP_BASE_URL}/movie/${normalizedId}`;
}

export function openStreamripDownload(
  params: StreamripDownloadParams
): { ok: boolean; url: string | null } {
  const url = getStreamripDownloadUrl(params);
  if (!url) {
    return { ok: false, url: null };
  }

  const link = document.createElement("a");
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  document.body.appendChild(link);
  link.click();
  link.remove();

  return { ok: true, url };
}

export async function toggleFavoriteItem(params: {
  userId?: string;
  mediaType: MediaType;
  showId: string | number;
}): Promise<{ ok: boolean; added?: boolean; message: string; source?: "remote" | "local" }> {
  const showId = String(params.showId ?? "").trim();
  if (!showId) {
    return { ok: false, message: "Invalid title ID" };
  }

  // If user is not signed in, persist directly in localStorage
  if (!params.userId) {
    const added = toggleLocalBookmark(params.mediaType, showId);
    return {
      ok: true,
      added,
      source: "local",
      message: added ? "Saved to bookmarks" : "Removed from bookmarks",
    };
  }

  try {
    const response = await fetch(
      `/api/user/${params.userId}/favorites/create-update`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: params.mediaType === "tv" ? "TV" : "MOVIE",
          showId,
        }),
      }
    );

    const json = await response.json().catch(() => ({}));
    if (response.ok) {
      const added =
        typeof json?.data?.added === "boolean" ? json.data.added : undefined;
      if (typeof added === "boolean") {
        setLocalBookmark(params.mediaType, showId, added);
      }
      return {
        ok: true,
        added,
        source: "remote",
        message: json?.message || "Updated favorites",
      };
    }
  } catch {
    // Fall back to localStorage if network/MongoDB/Redis fails
  }

  const added = toggleLocalBookmark(params.mediaType, showId);
  return {
    ok: true,
    added,
    source: "local",
    message: added ? "Saved locally to bookmarks" : "Removed from local bookmarks",
  };
}
