import { MovieDetails } from "components/details";
import { useApiData } from "hooks";
import Layouts from "layouts";
import { useRouter } from "next/router";
import React from "react";
import type { TmdbMediaDetails } from "types/tmdb";

const MovieDetailsPage = () => {
  const router = useRouter();
  const id = typeof router.query.id === "string" ? router.query.id : null;

  const apiData = useApiData<TmdbMediaDetails>(
    id ? `/api/tmdb/details/movie/${id}` : null
  );

  const pageTitle =
    apiData.data?.title || apiData.data?.original_title || "Movie Details";

  return (
    <Layouts title={`${pageTitle} | MovieHub`}>
      <MovieDetails
        loading={!id || apiData.loading}
        data={apiData.data}
        error={apiData.error}
      />
    </Layouts>
  );
};

export default MovieDetailsPage;
