import Layouts from "layouts";
import { ContentContainer, FilterExplorer, Hero } from "components/common";
import { CarouselSkeleton, HeroSkeleton } from "components/ui";
import { useApiData } from "hooks";
import type { TmdbPaginatedResponse } from "types/tmdb";

const NewPopular = () => {
  const heroPage = useApiData<TmdbPaginatedResponse>(
    "/api/tmdb/trending?mediaType=all&timeWindow=day&page=1"
  );

  return (
    <Layouts title="New & Popular | MovieHub">
      {heroPage.loading ? (
        <>
          <HeroSkeleton />
          <CarouselSkeleton />
          <CarouselSkeleton />
        </>
      ) : (
        <>
          <Hero data={heroPage.data?.results} />
          <ContentContainer
            path="/api/tmdb/trending?mediaType=all&timeWindow=day&page=1"
            title="Top 10 Trending today"
            variant="top10"
          />
          <FilterExplorer />
        </>
      )}
    </Layouts>
  );
};

export default NewPopular;
