import type { NextApiRequest, NextApiResponse } from "next";
import { CACHE_TTL, withReadThroughCache } from "lib/cache/tmdbCache";
import {
  getSingleParam,
  handleApiError,
  rejectNonGet,
} from "lib/tmdb/apiHandler";
import { fetchFromTmdb } from "lib/tmdb/client";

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

  const cacheKey = `tmdb:${type}:${id}`;
  const appendToResponse =
    type === "movie"
      ? "videos,images,watch/providers,similar,recommendations,credits,reviews"
      : "videos,aggregate_credits,content_ratings,episode_groups,images,watch/providers,recommendations,reviews,similar";

  try {
    const result = await withReadThroughCache({
      cacheKey,
      resourceType: "details",
      redisTtlSeconds: CACHE_TTL.details.redis,
      mongoTtlSeconds: CACHE_TTL.details.mongo,
      fetcher: () =>
        fetchFromTmdb(`/${type}/${id}`, {
          append_to_response: appendToResponse,
          include_image_language: "en,null",
        }),
    });

    res.setHeader("X-Cache", result.source);
    return res.status(200).json(result.data);
  } catch (error) {
    return handleApiError(res, error);
  }
}
