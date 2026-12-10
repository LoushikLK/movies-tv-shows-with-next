import React from "react";
import { MediaCard } from "components/ui";
import type { TmdbGenreListResponse, TmdbMediaSummary } from "types/tmdb";

type Props = {
  moviesDetails: TmdbMediaSummary;
  genres?: { data?: TmdbGenreListResponse };
};

const MovieCard = ({ moviesDetails, genres }: Props) => {
  return (
    <MediaCard
      item={moviesDetails}
      genres={genres?.data?.genres ?? []}
    />
  );
};

export default MovieCard;
