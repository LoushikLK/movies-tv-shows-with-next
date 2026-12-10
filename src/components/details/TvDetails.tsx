import React from "react";
import MediaDetailsView from "./MediaDetailsView";
import type { TmdbMediaDetails } from "types/tmdb";

interface TvDetailsProps {
  data?: TmdbMediaDetails;
  loading: boolean;
  error?: string | null;
}

const TvDetails = ({ data, loading, error }: TvDetailsProps) => {
  return (
    <MediaDetailsView
      mediaType="tv"
      data={data}
      loading={loading}
      error={error}
    />
  );
};

export default TvDetails;
