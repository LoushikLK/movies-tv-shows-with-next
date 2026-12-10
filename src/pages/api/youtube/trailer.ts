import type { NextApiRequest, NextApiResponse } from "next";
import { CACHE_TTL, withReadThroughCache } from "lib/cache/tmdbCache";
import {
  getSingleParam,
  handleApiError,
  rejectNonGet,
} from "lib/tmdb/apiHandler";
import { fetchYoutubeTrailer } from "lib/tmdb/client";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (rejectNonGet(req, res)) return;

  const rawQuery = getSingleParam(req.query.q)?.trim() ?? "";

  if (!rawQuery) {
    return res.status(400).json({ error: "Missing query parameter 'q'." });
  }

  const normalizedQuery = rawQuery.toLowerCase().replace(/\s+/g, " ");
  const cacheKey = `youtube:trailer:${encodeURIComponent(normalizedQuery)}`;

  try {
    const result = await withReadThroughCache({
      cacheKey,
      resourceType: "youtube",
      redisTtlSeconds: CACHE_TTL.youtube.redis,
      mongoTtlSeconds: CACHE_TTL.youtube.mongo,
      fetcher: () => fetchYoutubeTrailer(rawQuery),
    });

    res.setHeader("X-Cache", result.source);
    return res.status(200).json(result.data);
  } catch (error) {
    return handleApiError(res, error);
  }
}
