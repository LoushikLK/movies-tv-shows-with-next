import React from "react";
import { Carousel, MediaCard } from "components/ui";
import type { TmdbMediaSummary } from "types/tmdb";

interface SimilarContentProps {
  data?: TmdbMediaSummary[];
}

const SimilarContent = ({ data = [] }: SimilarContentProps) => {
  if (!data || data.length === 0) return null;

  return (
    <Carousel>
      {data.map((item) => (
        <MediaCard key={item.id} item={item} />
      ))}
    </Carousel>
  );
};

export default SimilarContent;
