import type { NextApiRequest, NextApiResponse } from "next";
import { CACHE_TTL, withReadThroughCache } from "lib/cache/tmdbCache";
import {
  getSingleParam,
  handleApiError,
  parsePositiveInt,
  rejectNonGet,
} from "lib/tmdb/apiHandler";
import { fetchFromTmdb } from "lib/tmdb/client";

const MOVIE_CATEGORIES = new Set([
  "popular",
  "top_rated",
  "upcoming",
  "now_playing",
  "discover",
]);
const TV_CATEGORIES = new Set([
  "popular",
  "top_rated",
  "on_the_air",
  "airing_today",
  "discover",
]);

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (rejectNonGet(req, res)) return;

  const type = getSingleParam(req.query.type) ?? "movie";
  const category = getSingleParam(req.query.category) ?? "popular";
  const genre = getSingleParam(req.query.genre)?.trim() ?? "";
  const page = parsePositiveInt(req.query.page, 1);

  if (type !== "movie" && type !== "tv") {
    return res
      .status(400)
      .json({ error: "Invalid type. Expected movie or tv." });
  }

  const validCategories = type === "movie" ? MOVIE_CATEGORIES : TV_CATEGORIES;
  if (!validCategories.has(category)) {
    return res.status(400).json({
      error: `Invalid category "${category}" for type "${type}".`,
    });
  }

  if (page === null) {
    return res.status(400).json({ error: "Invalid page parameter." });
  }

  if (genre && !/^\d+(,\d+)*$/.test(genre)) {
    return res.status(400).json({ error: "Invalid genre parameter." });
  }

  const normalizedGenre = genre || "all";
  const cacheKey = `tmdb:list:${type}:${category}:page:${page}:genre:${normalizedGenre}`;

  const endpoint =
    category === "discover" || genre
      ? `/discover/${type}`
      : `/${type}/${category}`;

  const params: Record<string, string | number | boolean | undefined> = {
    page,
    include_adult: false,
  };

  if (endpoint.startsWith("/discover/")) {
    params.sort_by = "popularity.desc";
    if (genre) params.with_genres = genre;
    if (type === "tv") {
      params.include_null_first_air_dates = false;
    }
  }

  try {
    const result = await withReadThroughCache({
      cacheKey,
      resourceType: "list",
      redisTtlSeconds: CACHE_TTL.list.redis,
      mongoTtlSeconds: CACHE_TTL.list.mongo,
      fetcher: () => fetchFromTmdb(endpoint, params),
    });

    res.setHeader("X-Cache", result.source);
    return res.status(200).json(result.data);
  } catch (error) {
    return handleApiError(res, error);
  }
}
