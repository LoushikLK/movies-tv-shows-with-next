import type { NextApiRequest, NextApiResponse } from "next";
import { CACHE_TTL, withReadThroughCache } from "lib/cache/tmdbCache";
import {
  getSingleParam,
  handleApiError,
  parsePositiveInt,
  rejectNonGet,
} from "lib/tmdb/apiHandler";
import { fetchFromTmdb } from "lib/tmdb/client";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (rejectNonGet(req, res)) return;

  const rawQuery = getSingleParam(req.query.query)?.trim() ?? "";
  const page = parsePositiveInt(req.query.page, 1);

  if (page === null) {
    return res.status(400).json({ error: "Invalid page parameter." });
  }

  if (!rawQuery) {
    return res.status(200).json({ page: 1, results: [], total_results: 0 });
  }

  if (rawQuery.length > 100) {
    return res.status(400).json({ error: "Search query is too long." });
  }

  const normalizedQuery = rawQuery.toLowerCase().replace(/\s+/g, " ");
  const cacheKey = `tmdb:search:${encodeURIComponent(normalizedQuery)}:page:${page}`;

  try {
    const result = await withReadThroughCache({
      cacheKey,
      resourceType: "search",
      redisTtlSeconds: CACHE_TTL.search.redis,
      mongoTtlSeconds: CACHE_TTL.search.mongo,
      fetcher: () =>
        fetchFromTmdb("/search/multi", {
          query: rawQuery,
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
