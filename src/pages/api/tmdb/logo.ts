import type { NextApiRequest, NextApiResponse } from "next";
import { CACHE_TTL, withReadThroughCache } from "lib/cache/tmdbCache";
import {
  getSingleParam,
  handleApiError,
  rejectNonGet,
} from "lib/tmdb/apiHandler";
import { fetchFromTmdb } from "lib/tmdb/client";
import type { TmdbImageItem } from "types/tmdb";

interface TmdbImagesResponse {
  logos?: TmdbImageItem[];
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

  const cacheKey = `tmdb:logo:${type}:${id}`;

  try {
    const result = await withReadThroughCache<TmdbImagesResponse>({
      cacheKey,
      resourceType: "details",
      redisTtlSeconds: CACHE_TTL.details.redis,
      mongoTtlSeconds: CACHE_TTL.details.mongo,
      fetcher: () =>
        fetchFromTmdb<TmdbImagesResponse>(`/${type}/${id}/images`, {
          include_image_language: "en,null",
        }),
    });

    res.setHeader("X-Cache", result.source);
    return res.status(200).json({ logos: result.data?.logos ?? [] });
  } catch (error) {
    return handleApiError(res, error);
  }
}
