import type { NextApiRequest, NextApiResponse } from "next";
import { CACHE_TTL, withReadThroughCache } from "lib/cache/tmdbCache";
import {
  getSingleParam,
  handleApiError,
  parsePositiveInt,
  rejectNonGet,
} from "lib/tmdb/apiHandler";
import { fetchFromTmdb } from "lib/tmdb/client";
import type { TmdbMediaSummary, TmdbPaginatedResponse } from "types/tmdb";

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

// Map shared/movie genre IDs to equivalent TV genre IDs on TMDB
const MOVIE_TO_TV_GENRE_MAP: Record<string, string> = {
  "28": "10759", // Action -> Action & Adventure
  "12": "10759", // Adventure -> Action & Adventure
  "878": "10765", // Sci-Fi -> Sci-Fi & Fantasy
  "14": "10765", // Fantasy -> Sci-Fi & Fantasy
  "53": "9648", // Thriller -> Mystery
  "10752": "10768", // War -> War & Politics
};

function mapGenreForType(genre: string, targetType: "movie" | "tv"): string {
  if (!genre || targetType === "movie") return genre;
  return genre
    .split(",")
    .map((id) => MOVIE_TO_TV_GENRE_MAP[id] ?? id)
    .filter((id, idx, arr) => arr.indexOf(id) === idx)
    .join(",");
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (rejectNonGet(req, res)) return;

  const rawType = getSingleParam(req.query.type)?.trim();
  const isMixed = !rawType || rawType === "all";
  const category = getSingleParam(req.query.category) ?? "popular";
  const genre = getSingleParam(req.query.genre)?.trim() ?? "";
  const minRatingRaw = getSingleParam(req.query.minRating)?.trim() ?? "";
  const yearRaw = getSingleParam(req.query.year)?.trim() ?? "";
  const country = getSingleParam(req.query.country)?.trim().toUpperCase() ?? "";
  const watchProvider = getSingleParam(req.query.watchProvider)?.trim() ?? "";
  const watchRegion =
    getSingleParam(req.query.watchRegion)?.trim().toUpperCase() || "US";
  const sortByRaw = getSingleParam(req.query.sortBy)?.trim() ?? "";
  const page = parsePositiveInt(req.query.page, 1);

  if (!isMixed && rawType !== "movie" && rawType !== "tv") {
    return res
      .status(400)
      .json({ error: "Invalid type. Expected movie, tv, or all." });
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

  if (watchProvider && !/^\d+([,|]\d+)*$/.test(watchProvider)) {
    return res.status(400).json({ error: "Invalid watchProvider parameter." });
  }

  if (watchRegion && !/^[A-Z]{2}$/.test(watchRegion)) {
    return res.status(400).json({ error: "Invalid watchRegion parameter." });
  }

  let sortBy = "popularity.desc";
  if (sortByRaw) {
    if (!ALLOWED_SORT_BY.has(sortByRaw)) {
      return res.status(400).json({ error: "Invalid sortBy parameter." });
    }
    sortBy = sortByRaw;
  }

  const hasFilters = Boolean(
    genre ||
      minRating !== null ||
      year !== null ||
      country ||
      watchProvider ||
      sortByRaw
  );

  const buildRequest = (targetType: "movie" | "tv") => {
    const validCategories =
      targetType === "movie" ? MOVIE_CATEGORIES : TV_CATEGORIES;
    const safeCategory = validCategories.has(category) ? category : "popular";

    const resolvedSort =
      targetType === "tv" && sortBy === "primary_release_date.desc"
        ? "first_air_date.desc"
        : targetType === "movie" && sortBy === "first_air_date.desc"
          ? "primary_release_date.desc"
          : sortBy;

    const endpoint =
      safeCategory === "discover" || hasFilters
        ? `/discover/${targetType}`
        : `/${targetType}/${safeCategory}`;

    const params: Record<string, string | number | boolean | undefined> = {
      page,
      include_adult: false,
    };

    if (endpoint.startsWith("/discover/")) {
      params.sort_by = resolvedSort;
      const mappedGenre = mapGenreForType(genre, targetType);
      if (mappedGenre) params.with_genres = mappedGenre;
      if (minRating !== null) {
        params["vote_average.gte"] = minRating;
        params["vote_count.gte"] = 50;
      } else if (resolvedSort === "vote_average.desc") {
        params["vote_count.gte"] = 100;
      }
      if (year !== null) {
        if (targetType === "movie") {
          params.primary_release_year = year;
        } else {
          params.first_air_date_year = year;
        }
      }
      if (country) {
        params.with_origin_country = country;
      }
      if (watchProvider) {
        params.with_watch_providers = watchProvider;
        params.watch_region = watchRegion;
        params.with_watch_monetization_types = "flatrate";
      }
      if (targetType === "tv") {
        params.include_null_first_air_dates = false;
      }
    }

    return { endpoint, params, resolvedSort, safeCategory };
  };

  if (isMixed) {
    const movieReq = buildRequest("movie");
    const tvReq = buildRequest("tv");
    const cacheKey = [
      `tmdb:list:all:${category}:page:${page}`,
      `genre:${genre || "all"}`,
      `rating:${minRating ?? "any"}`,
      `year:${year ?? "any"}`,
      `country:${country || "all"}`,
      `provider:${watchProvider || "all"}:${watchRegion}`,
      `sort:${sortBy}`,
    ].join(":");

    try {
      const result = await withReadThroughCache<
        TmdbPaginatedResponse<TmdbMediaSummary>
      >({
        cacheKey,
        resourceType: "list",
        redisTtlSeconds: CACHE_TTL.list.redis,
        mongoTtlSeconds: CACHE_TTL.list.mongo,
        fetcher: async () => {
          const [movieData, tvData] = await Promise.all([
            fetchFromTmdb<TmdbPaginatedResponse<TmdbMediaSummary>>(
              movieReq.endpoint,
              movieReq.params
            ),
            fetchFromTmdb<TmdbPaginatedResponse<TmdbMediaSummary>>(
              tvReq.endpoint,
              tvReq.params
            ),
          ]);

          const movies = (movieData?.results ?? []).map((item) => ({
            ...item,
            media_type: "movie" as const,
          }));
          const shows = (tvData?.results ?? []).map((item) => ({
            ...item,
            media_type: "tv" as const,
          }));

          const combined = [...movies, ...shows].sort((a, b) => {
            if (sortBy === "vote_average.desc") {
              return (b.vote_average ?? 0) - (a.vote_average ?? 0);
            }
            const popA = (a as { popularity?: number }).popularity ?? 0;
            const popB = (b as { popularity?: number }).popularity ?? 0;
            return popB - popA;
          });

          return {
            page,
            results: combined,
            total_pages: Math.max(
              movieData?.total_pages ?? 1,
              tvData?.total_pages ?? 1
            ),
            total_results:
              (movieData?.total_results ?? 0) + (tvData?.total_results ?? 0),
          };
        },
      });

      res.setHeader("X-Cache", result.source);
      return res.status(200).json(result.data);
    } catch (error) {
      return handleApiError(res, error);
    }
  }

  const targetType = rawType as "movie" | "tv";
  const validCategories =
    targetType === "movie" ? MOVIE_CATEGORIES : TV_CATEGORIES;
  if (!validCategories.has(category)) {
    return res.status(400).json({
      error: `Invalid category "${category}" for type "${targetType}".`,
    });
  }

  const { endpoint, params, resolvedSort } = buildRequest(targetType);
  const cacheKey = [
    `tmdb:list:${targetType}:${category}:page:${page}`,
    `genre:${genre || "all"}`,
    `rating:${minRating ?? "any"}`,
    `year:${year ?? "any"}`,
    `country:${country || "all"}`,
    `provider:${watchProvider || "all"}:${watchRegion}`,
    `sort:${resolvedSort}`,
  ].join(":");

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
