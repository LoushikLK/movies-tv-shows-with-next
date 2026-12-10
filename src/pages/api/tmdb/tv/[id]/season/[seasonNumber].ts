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

  const id = getSingleParam(req.query.id);
  const seasonNumber = getSingleParam(req.query.seasonNumber);

  if (!id || !/^\d+$/.test(id)) {
    return res.status(400).json({ error: "Invalid numeric TV show ID." });
  }

  if (!seasonNumber || !/^\d+$/.test(seasonNumber)) {
    return res.status(400).json({ error: "Invalid season number." });
  }

  const cacheKey = `tmdb:tv:${id}:season:${seasonNumber}`;

  try {
    const result = await withReadThroughCache({
      cacheKey,
      resourceType: "details",
      redisTtlSeconds: CACHE_TTL.details.redis,
      mongoTtlSeconds: CACHE_TTL.details.mongo,
      fetcher: () => fetchFromTmdb(`/tv/${id}/season/${seasonNumber}`),
    });

    res.setHeader("X-Cache", result.source);
    return res.status(200).json(result.data);
  } catch (error) {
    return handleApiError(res, error);
  }
}
