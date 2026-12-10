import React from "react";
import { useApiData } from "hooks";
import { CardSkeleton, MediaCard } from "components/ui";
import type { TmdbMediaDetails } from "types/tmdb";

interface FavoriteCardProps {
  type: string;
  id: string | number;
}

const FavoriteCard = ({ type, id }: FavoriteCardProps) => {
  const mediaType = String(type).toLowerCase() === "tv" ? "tv" : "movie";
  const { data, loading } = useApiData<TmdbMediaDetails>(
    id ? `/api/tmdb/details/${mediaType}/${id}` : null
  );

  if (loading) {
    return <CardSkeleton />;
  }

  if (!data?.id) {
    return null;
  }

  return (
    <MediaCard
      item={{ ...data, media_type: mediaType }}
      genres={data.genres ?? []}
      className="w-full"
    />
  );
};

export default FavoriteCard;
