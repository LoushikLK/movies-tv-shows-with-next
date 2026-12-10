import type { NextApiRequest, NextApiResponse } from "next";
import { CACHE_TTL, withReadThroughCache } from "lib/cache/tmdbCache";
import {
  getSingleParam,
  handleApiError,
  parsePositiveInt,
  rejectNonGet,
} from "lib/tmdb/apiHandler";
import { fetchFromTmdb } from "lib/tmdb/client";

const VALID_MEDIA_TYPES = new Set(["all", "movie", "tv"]);
const VALID_TIME_WINDOWS = new Set(["day", "week"]);

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (rejectNonGet(req, res)) return;

  const mediaType = getSingleParam(req.query.mediaType) ?? "all";
  const timeWindow = getSingleParam(req.query.timeWindow) ?? "day";
  const page = parsePositiveInt(req.query.page, 1);

  if (!VALID_MEDIA_TYPES.has(mediaType)) {
    return res
      .status(400)
      .json({ error: "Invalid mediaType. Expected all, movie, or tv." });
  }

  if (!VALID_TIME_WINDOWS.has(timeWindow)) {
    return res
      .status(400)
      .json({ error: "Invalid timeWindow. Expected day or week." });
  }

  if (page === null) {
    return res.status(400).json({ error: "Invalid page parameter." });
  }

  const cacheKey = `tmdb:trending:${mediaType}:${timeWindow}:page:${page}`;

  try {
    const result = await withReadThroughCache({
      cacheKey,
      resourceType: "trending",
      redisTtlSeconds: CACHE_TTL.trending.redis,
      mongoTtlSeconds: CACHE_TTL.trending.mongo,
      fetcher: () =>
        fetchFromTmdb(`/trending/${mediaType}/${timeWindow}`, {
          page,
          include_adult: false,
        }),
    });

    res.setHeader("X-Cache", result.source);
    return res.status(200).json(result.data);
  } catch (error) {
    return handleApiError(res, error);
  }
}
