import Layouts from "layouts";
import { ContentContainer, FilterExplorer, Hero } from "components/common";
import { CarouselSkeleton, HeroSkeleton } from "components/ui";
import { useApiData } from "hooks";
import type { TmdbPaginatedResponse } from "types/tmdb";

const NEW_POPULAR_SECTIONS = [
  {
    path: "/api/tmdb/trending?mediaType=all&timeWindow=day&page=1",
    title: "Trending Movies & TV Shows",
  },
  {
    path: "/api/tmdb/discover?type=movie&category=discover&page=1",
    title: "Explore Movies",
  },
  {
    path: "/api/tmdb/discover?type=movie&category=discover&page=2",
    title: "Discover More Movies",
  },
  {
    path: "/api/tmdb/discover?type=tv&category=discover&page=1",
    title: "Explore TV Shows",
  },
  {
    path: "/api/tmdb/discover?type=tv&category=discover&page=2",
    title: "Discover More TV Shows",
  },
];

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
          <FilterExplorer />
          {NEW_POPULAR_SECTIONS.map((section) => (
            <ContentContainer
              key={section.title}
              path={section.path}
              title={section.title}
            />
          ))}
        </>
      )}
    </Layouts>
  );
};

export default NewPopular;
