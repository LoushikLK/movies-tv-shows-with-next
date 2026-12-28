import React from "react";
import { useApiData, useDetails } from "hooks";
import {
  Carousel,
  CarouselSkeleton,
  MediaCard,
  TopTenCard,
} from "components/ui";
import type { TmdbMediaSummary, TmdbPaginatedResponse } from "types/tmdb";

type Props = {
  path: string;
  title: string;
  subtitle?: string;
  variant?: "default" | "top10";
};

const ContentContainer = ({
  path,
  title,
  subtitle,
  variant = "default",
}: Props) => {
  const apiData = useApiData<TmdbPaginatedResponse<TmdbMediaSummary>>(path);
  const tvGenre = useDetails.useGenres("tv");
  const movieGenre = useDetails.useGenres("movie");

  if (apiData.loading) {
    return <CarouselSkeleton />;
  }

  if (apiData.error) {
    return (
      <section className="py-5">
        <div className="my-container">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              {title}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Unable to load this section right now.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const results = apiData?.data?.results ?? [];
  if (results.length === 0) {
    return null;
  }

  if (variant === "top10") {
    return (
      <Carousel
        title={title}
        subtitle={subtitle}
        contentClassName="gap-5 sm:gap-8 py-3 pl-1"
      >
        {results.slice(0, 10).map((item, idx) => (
          <TopTenCard
            key={`${item.media_type ?? "m"}-${item.id}`}
            item={item}
            rank={idx + 1}
          />
        ))}
      </Carousel>
    );
  }

  return (
    <Carousel title={title} subtitle={subtitle}>
      {results.map((item) => {
        const isTv = Boolean(
          item?.media_type === "tv" ||
            item?.first_air_date ||
            (!item?.title && item?.name)
        );
        const genres = isTv
          ? tvGenre?.data?.genres ?? []
          : movieGenre?.data?.genres ?? [];

        return (
          <MediaCard
            key={`${isTv ? "tv" : "movie"}-${item.id}`}
            item={item}
            genres={genres}
          />
        );
      })}
    </Carousel>
  );
};

export default ContentContainer;
