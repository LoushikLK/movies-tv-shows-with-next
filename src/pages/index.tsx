import { ContentContainer, Hero } from "components/common";
import { CarouselSkeleton, HeroSkeleton } from "components/ui";
import { useApiData } from "hooks";
import Layouts from "layouts";
import type { TmdbPaginatedResponse } from "types/tmdb";

const Home = () => {
  const heroPage = useApiData<TmdbPaginatedResponse>(
    "/api/tmdb/discover?type=movie&category=now_playing&page=1"
  );

  return (
    <Layouts title="MovieHub — Discover Movies & TV Shows">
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
            title="Trending Today"
            subtitle="What everyone is watching right now"
          />
          <ContentContainer
            path="/api/tmdb/discover?type=movie&category=popular&page=1"
            title="Popular Movies"
          />
          <ContentContainer
            path="/api/tmdb/discover?type=tv&category=popular&page=1"
            title="Popular TV Shows"
          />
        </>
      )}
    </Layouts>
  );
};

export default Home;
