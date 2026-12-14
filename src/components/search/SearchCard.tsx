import Image from "next/image";
import Link from "next/link";
import React from "react";
import { MovieCreation, Star } from "@mui/icons-material";
import { Badge } from "components/ui";
import type { TmdbMediaSummary } from "types/tmdb";

interface SearchCardProps {
  result: TmdbMediaSummary;
  onSelect?: () => void;
}

const SearchCard = ({ result, onSelect }: SearchCardProps) => {
  const isTv = Boolean(
    result?.media_type === "tv" ||
      result?.first_air_date ||
      (!result?.title && result?.name)
  );
  const href = isTv ? `/details/tv/${result.id}` : `/details/movie/${result.id}`;
  const title =
    result?.title ||
    result?.name ||
    result?.original_title ||
    result?.original_name ||
    "Untitled";
  const dateStr = result?.release_date || result?.first_air_date;
  const year = dateStr ? new Date(dateStr).getFullYear() : null;

  return (
    <Link
      href={href}
      onClick={onSelect}
      className="flex items-center gap-3.5 rounded-xl p-2 transition-colors hover:bg-[var(--bg-surface-elevated)]"
    >
      <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-[var(--bg-surface-elevated)]">
        {result?.poster_path ? (
          <Image
            src={`https://image.tmdb.org/t/p/w200${result.poster_path}`}
            alt={title}
            fill
            unoptimized
            sizes="48px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[var(--text-muted)]">
            <MovieCreation fontSize="small" />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h4 className="truncate text-sm font-semibold text-[var(--text-primary)]">
          {title}
        </h4>
        <div className="mt-1 flex items-center gap-2 text-xs text-[var(--text-muted)]">
          <Badge variant="accent" className="text-[10px] uppercase">
            {isTv ? "TV" : "Movie"}
          </Badge>
          {year && !Number.isNaN(year) && <span>{year}</span>}
          {typeof result?.vote_average === "number" &&
            result.vote_average > 0 && (
              <span className="inline-flex items-center gap-0.5 text-amber-500 font-medium">
                <Star sx={{ fontSize: 13 }} />
                {result.vote_average.toFixed(1)}
              </span>
            )}
        </div>
      </div>
    </Link>
  );
};

export default SearchCard;
