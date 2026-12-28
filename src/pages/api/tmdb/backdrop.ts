import type { NextApiRequest, NextApiResponse } from "next";
import { CACHE_TTL, withReadThroughCache } from "lib/cache/tmdbCache";
import {
  getSingleParam,
  handleApiError,
  rejectNonGet,
} from "lib/tmdb/apiHandler";
import { fetchFromTmdb } from "lib/tmdb/client";
import type { TmdbImageItem } from "types/tmdb";

interface TmdbBackdropItem extends TmdbImageItem {
  vote_count?: number;
}

interface TmdbBackdropsResponse {
  backdrops?: TmdbBackdropItem[];
}

function pickBestTitledBackdrop(
  backdrops?: TmdbBackdropItem[]
): TmdbBackdropItem | null {
  if (!backdrops || backdrops.length === 0) return null;

  // Prefer official English backdrops that already contain the title artwork
  const english = backdrops.filter(
    (img) => Boolean(img?.file_path) && img.iso_639_1 === "en"
  );
  if (english.length === 0) return null;

  return (
    [...english].sort((a, b) => {
      const scoreA = (a.vote_average ?? 0) * 10 + (a.vote_count ?? 0) * 0.5;
      const scoreB = (b.vote_average ?? 0) * 10 + (b.vote_count ?? 0) * 0.5;
      return scoreB - scoreA;
    })[0] ?? null
  );
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (rejectNonGet(req, res)) return;

  const type = getSingleParam(req.query.type);
  const id = getSingleParam(req.query.id);

  if (type !== "movie" && type !== "tv") {
    return res
      .status(400)
      .json({ error: "Invalid media type. Expected movie or tv." });
  }

  if (!id || !/^\d+$/.test(id)) {
    return res.status(400).json({ error: "Invalid numeric media ID." });
  }

  const cacheKey = `tmdb:titled-backdrop:${type}:${id}`;

  try {
    const result = await withReadThroughCache<TmdbBackdropsResponse>({
      cacheKey,
      resourceType: "details",
      redisTtlSeconds: CACHE_TTL.details.redis,
      mongoTtlSeconds: CACHE_TTL.details.mongo,
      fetcher: () =>
        fetchFromTmdb<TmdbBackdropsResponse>(`/${type}/${id}/images`, {
          include_image_language: "en",
        }),
    });

    const backdrop = pickBestTitledBackdrop(result.data?.backdrops);
    res.setHeader("X-Cache", result.source);
    return res.status(200).json({ backdrop });
  } catch (error) {
    return handleApiError(res, error);
  }
}
