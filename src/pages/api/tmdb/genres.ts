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

  const type = getSingleParam(req.query.type) ?? "movie";

  if (type !== "movie" && type !== "tv") {
    return res
      .status(400)
      .json({ error: "Invalid type. Expected movie or tv." });
  }

  const cacheKey = `tmdb:genres:${type}`;

  try {
    const result = await withReadThroughCache({
      cacheKey,
      resourceType: "genre",
      redisTtlSeconds: CACHE_TTL.genre.redis,
      mongoTtlSeconds: CACHE_TTL.genre.mongo,
      fetcher: () => fetchFromTmdb(`/genre/${type}/list`),
    });

    res.setHeader("X-Cache", result.source);
    return res.status(200).json(result.data);
  } catch (error) {
    return handleApiError(res, error);
  }
}
