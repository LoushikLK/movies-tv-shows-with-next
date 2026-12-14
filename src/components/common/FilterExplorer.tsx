import React, { useMemo, useState } from "react";
import { RestartAlt, TuneRounded } from "@mui/icons-material";
import { useApiData, useDetails } from "hooks";
import { Button, MediaCard, Skeleton } from "components/ui";
import type {
  MediaType,
  TmdbMediaSummary,
  TmdbPaginatedResponse,
} from "types/tmdb";

const RATING_OPTIONS = [
  { label: "Any Rating", value: "" },
  { label: "6.0+ ★", value: "6" },
  { label: "7.0+ ★", value: "7" },
  { label: "8.0+ ★", value: "8" },
  { label: "8.5+ ★", value: "8.5" },
];

const COUNTRY_OPTIONS = [
  { label: "All Countries", value: "" },
  { label: "United States", value: "US" },
  { label: "United Kingdom", value: "GB" },
  { label: "India", value: "IN" },
  { label: "South Korea", value: "KR" },
  { label: "Japan", value: "JP" },
  { label: "France", value: "FR" },
  { label: "Germany", value: "DE" },
  { label: "Spain", value: "ES" },
  { label: "Canada", value: "CA" },
  { label: "Australia", value: "AU" },
];

const SORT_OPTIONS = [
  { label: "Most Popular", value: "popularity.desc" },
  { label: "Highest Rated", value: "vote_average.desc" },
  { label: "Newest Release", value: "primary_release_date.desc" },
];

const FilterExplorer: React.FC = () => {
  const [mediaType, setMediaType] = useState<MediaType>("movie");
  const [genre, setGenre] = useState("");
  const [minRating, setMinRating] = useState("");
  const [year, setYear] = useState("");
  const [country, setCountry] = useState("");
  const [sortBy, setSortBy] = useState("popularity.desc");
  const [page, setPage] = useState(1);

  const genreResponse = useDetails.useGenres(mediaType);
  const genres = genreResponse?.data?.genres ?? [];

  const yearOptions = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const list: number[] = [];
    for (let y = currentYear; y >= 1990; y -= 1) {
      list.push(y);
    }
    return list;
  }, []);

  const queryString = useMemo(() => {
    const params = new URLSearchParams({
      type: mediaType,
      category: "discover",
      page: String(page),
      sortBy,
    });
    if (genre) params.set("genre", genre);
    if (minRating) params.set("minRating", minRating);
    if (year) params.set("year", year);
    if (country) params.set("country", country);
    return `/api/tmdb/discover?${params.toString()}`;
  }, [mediaType, genre, minRating, year, country, sortBy, page]);

  const { data, loading, error } =
    useApiData<TmdbPaginatedResponse<TmdbMediaSummary>>(queryString);

  const results = data?.results ?? [];
  const totalPages = Math.min(data?.total_pages ?? 1, 500);
  const hasActiveFilters = Boolean(
    genre || minRating || year || country || sortBy !== "popularity.desc"
  );

  const handleReset = () => {
    setGenre("");
    setMinRating("");
    setYear("");
    setCountry("");
    setSortBy("popularity.desc");
    setPage(1);
  };

  const selectClassName =
    "min-h-[44px] w-full rounded-2xl liquid-glass-input px-3.5 py-2 text-base sm:text-sm font-medium text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none focus:ring-2 focus:ring-teal-400/50 cursor-pointer";

  return (
    <section id="discover-filters" className="py-6 sm:py-8">
      <div className="my-container flex flex-col gap-6">
        {/* Filter Bar Card */}
        <div className="rounded-3xl liquid-glass p-5 sm:p-7 flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] border border-teal-500/30">
                <TuneRounded fontSize="small" />
              </span>
              <div>
                <h2 className="text-lg sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                  Discover &amp; Filter
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                  Filter by genre, minimum rating, release year, country, and
                  sort order.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <div className="inline-flex rounded-full border border-[var(--liquid-glass-rim)] bg-white/5 p-1">
                {(["movie", "tv"] as const).map((typeOption) => {
                  const active = mediaType === typeOption;
                  return (
                    <button
                      key={typeOption}
                      type="button"
                      onClick={() => {
                        setMediaType(typeOption);
                        setGenre("");
                        setPage(1);
                      }}
                      className={`min-h-[36px] rounded-full px-4 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                        active
                          ? "bg-[var(--accent-primary)] text-white shadow-sm"
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {typeOption === "movie" ? "Movies" : "TV Shows"}
                    </button>
                  );
                })}
              </div>

              {hasActiveFilters && (
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<RestartAlt sx={{ fontSize: 16 }} />}
                  onClick={handleReset}
                  className="min-h-[40px]"
                >
                  Reset
                </Button>
              )}
            </div>
          </div>

          {/* Filter Dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="filter-genre"
                className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] px-1"
              >
                Genre
              </label>
              <select
                id="filter-genre"
                value={genre}
                onChange={(e) => {
                  setGenre(e.target.value);
                  setPage(1);
                }}
                className={selectClassName}
              >
                <option value="">All Genres</option>
                {genres.map((g) => (
                  <option key={g.id} value={String(g.id)}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="filter-rating"
                className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] px-1"
              >
                Rating
              </label>
              <select
                id="filter-rating"
                value={minRating}
                onChange={(e) => {
                  setMinRating(e.target.value);
                  setPage(1);
                }}
                className={selectClassName}
              >
                {RATING_OPTIONS.map((opt) => (
                  <option key={opt.value || "any"} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="filter-year"
                className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] px-1"
              >
                Release Year
              </label>
              <select
                id="filter-year"
                value={year}
                onChange={(e) => {
                  setYear(e.target.value);
                  setPage(1);
                }}
                className={selectClassName}
              >
                <option value="">Any Year</option>
                {yearOptions.map((y) => (
                  <option key={y} value={String(y)}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="filter-country"
                className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] px-1"
              >
                Country
              </label>
              <select
                id="filter-country"
                value={country}
                onChange={(e) => {
                  setCountry(e.target.value);
                  setPage(1);
                }}
                className={selectClassName}
              >
                {COUNTRY_OPTIONS.map((opt) => (
                  <option key={opt.value || "all"} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="filter-sort"
                className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] px-1"
              >
                Sort By
              </label>
              <select
                id="filter-sort"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                className={selectClassName}
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Filtered Results Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="flex flex-col gap-2">
                <Skeleton className="aspect-video w-full" rounded="xl" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-3xl liquid-glass p-8 text-center">
            <p className="text-sm text-[var(--accent-danger)]">{error}</p>
          </div>
        ) : results.length === 0 ? (
          <div className="rounded-3xl liquid-glass p-10 text-center">
            <p className="text-base font-semibold text-[var(--text-primary)]">
              No titles match these filters
            </p>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Try broadening the rating, year, or country filters.
            </p>
            {hasActiveFilters && (
              <Button
                variant="primary"
                size="md"
                onClick={handleReset}
                className="mt-4"
              >
                Reset Filters
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {results.map((item) => (
                <MediaCard
                  key={`${mediaType}-${item.id}`}
                  item={{ ...item, media_type: mediaType }}
                  genres={genres}
                  className="w-full"
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-2 flex items-center justify-center gap-3">
                <Button
                  variant="secondary"
                  size="md"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <span className="text-xs sm:text-sm font-medium text-[var(--text-secondary)] px-2">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="secondary"
                  size="md"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default FilterExplorer;
