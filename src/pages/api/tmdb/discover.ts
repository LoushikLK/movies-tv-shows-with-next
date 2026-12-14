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

const ALLOWED_SORT_BY = new Set([
  "popularity.desc",
  "vote_average.desc",
  "primary_release_date.desc",
  "first_air_date.desc",
]);

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (rejectNonGet(req, res)) return;

  const type = getSingleParam(req.query.type) ?? "movie";
  const category = getSingleParam(req.query.category) ?? "popular";
  const genre = getSingleParam(req.query.genre)?.trim() ?? "";
  const minRatingRaw = getSingleParam(req.query.minRating)?.trim() ?? "";
  const yearRaw = getSingleParam(req.query.year)?.trim() ?? "";
  const country = getSingleParam(req.query.country)?.trim().toUpperCase() ?? "";
  const sortByRaw = getSingleParam(req.query.sortBy)?.trim() ?? "";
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

  let minRating: number | null = null;
  if (minRatingRaw) {
    const parsed = Number(minRatingRaw);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 10) {
      return res.status(400).json({ error: "Invalid minRating parameter." });
    }
    minRating = parsed;
  }

  let year: number | null = null;
  if (yearRaw) {
    const parsed = Number(yearRaw);
    if (!Number.isInteger(parsed) || parsed < 1900 || parsed > 2100) {
      return res.status(400).json({ error: "Invalid year parameter." });
    }
    year = parsed;
  }

  if (country && !/^[A-Z]{2}$/.test(country)) {
    return res.status(400).json({ error: "Invalid country parameter." });
  }

  let sortBy = "popularity.desc";
  if (sortByRaw) {
    if (!ALLOWED_SORT_BY.has(sortByRaw)) {
      return res.status(400).json({ error: "Invalid sortBy parameter." });
    }
    sortBy =
      type === "tv" && sortByRaw === "primary_release_date.desc"
        ? "first_air_date.desc"
        : type === "movie" && sortByRaw === "first_air_date.desc"
          ? "primary_release_date.desc"
          : sortByRaw;
  }

  const hasFilters = Boolean(
    genre || minRating !== null || year !== null || country || sortByRaw
  );

  const endpoint =
    category === "discover" || hasFilters
      ? `/discover/${type}`
      : `/${type}/${category}`;

  const cacheKey = [
    `tmdb:list:${type}:${category}:page:${page}`,
    `genre:${genre || "all"}`,
    `rating:${minRating ?? "any"}`,
    `year:${year ?? "any"}`,
    `country:${country || "all"}`,
    `sort:${sortBy}`,
  ].join(":");

  const params: Record<string, string | number | boolean | undefined> = {
    page,
    include_adult: false,
  };

  if (endpoint.startsWith("/discover/")) {
    params.sort_by = sortBy;
    if (genre) params.with_genres = genre;
    if (minRating !== null) {
      params["vote_average.gte"] = minRating;
      params["vote_count.gte"] = 50;
    } else if (sortBy === "vote_average.desc") {
      params["vote_count.gte"] = 100;
    }
    if (year !== null) {
      if (type === "movie") {
        params.primary_release_year = year;
      } else {
        params.first_air_date_year = year;
      }
    }
    if (country) {
      params.with_origin_country = country;
    }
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
