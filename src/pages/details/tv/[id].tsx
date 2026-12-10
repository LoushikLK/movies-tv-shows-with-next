import { TvDetails } from "components/details";
import { useApiData } from "hooks";
import Layouts from "layouts";
import { useRouter } from "next/router";
import React from "react";
import type { TmdbMediaDetails } from "types/tmdb";

const TvDetailsPage = () => {
  const router = useRouter();
  const id = typeof router.query.id === "string" ? router.query.id : null;

  const apiData = useApiData<TmdbMediaDetails>(
    id ? `/api/tmdb/details/tv/${id}` : null
  );

  const pageTitle =
    apiData.data?.name || apiData.data?.original_name || "TV Show Details";

  return (
    <Layouts title={`${pageTitle} | MovieHub`}>
      <TvDetails
        loading={!id || apiData.loading}
        data={apiData.data}
        error={apiData.error}
      />
    </Layouts>
  );
};

export default TvDetailsPage;
