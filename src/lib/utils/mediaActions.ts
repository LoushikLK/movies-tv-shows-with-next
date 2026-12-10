import type { MediaType } from "types/tmdb";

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
  userId: string;
  mediaType: MediaType;
  showId: string | number;
}): Promise<{ ok: boolean; added?: boolean; message: string }> {
  const response = await fetch(
    `/api/user/${params.userId}/favorites/create-update`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: params.mediaType === "tv" ? "TV" : "MOVIE",
        showId: String(params.showId),
      }),
    }
  );

  const json = await response.json();
  if (!response.ok) {
    return {
      ok: false,
      message: json?.message || "Could not update bookmark",
    };
  }

  return {
    ok: true,
    added: typeof json?.data?.added === "boolean" ? json.data.added : undefined,
    message: json?.message || "Updated favorites",
  };
}
