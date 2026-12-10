import React from "react";
import MediaDetailsView from "./MediaDetailsView";
import type { TmdbMediaDetails } from "types/tmdb";

interface MovieDetailsProps {
  data?: TmdbMediaDetails;
  loading: boolean;
  error?: string | null;
}

const MovieDetails = ({ data, loading, error }: MovieDetailsProps) => {
  return (
    <MediaDetailsView
      mediaType="movie"
      data={data}
      loading={loading}
      error={error}
    />
  );
};

export default MovieDetails;
