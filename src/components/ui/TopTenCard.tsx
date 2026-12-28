import React from "react";
import Image from "next/image";
import Link from "next/link";
import { MovieCreation, PlayArrow } from "@mui/icons-material";
import type { TmdbMediaSummary } from "types/tmdb";

export interface TopTenCardProps {
  item: TmdbMediaSummary;
  rank: number;
}

function getNewBadgeLabel(item: TmdbMediaSummary, isTv: boolean): string | null {
  const dateStr = item.release_date || item.first_air_date;
  if (!dateStr) return null;

  const releasedAt = new Date(dateStr).getTime();
  if (Number.isNaN(releasedAt)) return null;

  const diffDays = (Date.now() - releasedAt) / (1000 * 60 * 60 * 24);
  const maxAgeDays = isTv ? 45 : 30;
  if (diffDays >= 0 && diffDays <= maxAgeDays) {
    return isTv ? "New series" : "New release";
  }

  return null;
}

export const TopTenCard: React.FC<TopTenCardProps> = ({ item, rank }) => {
  const isTv = Boolean(
    item.media_type === "tv" || item.first_air_date || (!item.title && item.name)
  );
  const href = isTv ? `/details/tv/${item.id}` : `/details/movie/${item.id}`;
  const title =
    item.title ||
    item.name ||
    item.original_title ||
    item.original_name ||
    "Untitled";

  const imagePath = item.poster_path || item.backdrop_path;
  const imageUrl = imagePath
    ? `https://image.tmdb.org/t/p/${item.poster_path ? "w500" : "w780"}${imagePath}`
    : null;

  const badgeLabel = getNewBadgeLabel(item, isTv);
  const isDoubleDigit = rank >= 10;

  return (
    <Link
      href={href}
      aria-label={`Rank ${rank}: ${title}`}
      className="group relative flex shrink-0 snap-start items-end focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-2xl"
    >
      {/* Large Outlined Rank Number */}
      <span
        aria-hidden="true"
        className={`top-ten-rank relative z-0 shrink-0 font-black leading-[0.78] tracking-tighter transition-all duration-300 group-hover:scale-[1.03] ${
          isDoubleDigit
            ? "text-[6.25rem] sm:text-[8.25rem] lg:text-[9.5rem] -mr-5 sm:-mr-7"
            : "text-[7rem] sm:text-[9.5rem] lg:text-[11rem] -mr-3 sm:-mr-5"
        }`}
      >
        {rank}
      </span>

      {/* Portrait Poster Card */}
      <div className="relative z-10 w-[9.5rem] sm:w-[12rem] lg:w-[13.5rem] aspect-[2/3] shrink-0 overflow-hidden rounded-xl sm:rounded-2xl border border-white/10 bg-[var(--bg-surface-elevated)] shadow-2xl transition-all duration-300 group-hover:-translate-y-1.5 group-hover:border-teal-400/50 group-hover:shadow-[0_20px_40px_-12px_rgba(0,0,0,0.75)]">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={title}
            fill
            unoptimized
            sizes="(max-width: 640px) 152px, (max-width: 1024px) 192px, 216px"
            loading="lazy"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-[var(--text-muted)]">
            <MovieCreation fontSize="large" />
            <span className="text-xs font-medium line-clamp-2">{title}</span>
          </div>
        )}

        {/* Optional "New release" / "New series" pill */}
        {badgeLabel && (
          <span className="absolute top-2.5 left-2.5 z-10 rounded-full bg-[#e50914] px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold text-white shadow-md">
            {badgeLabel}
          </span>
        )}

        {/* Subtle Hover Play Overlay */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-white/20 text-white backdrop-blur-md shadow-lg transition-transform duration-300 group-hover:scale-105">
            <PlayArrow />
          </span>
        </div>
      </div>
    </Link>
  );
};
