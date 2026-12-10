import Layouts from "layouts";
import { ContentContainer, Hero } from "components/common";
import { CarouselSkeleton, HeroSkeleton } from "components/ui";
import { useApiData } from "hooks";
import type { TmdbPaginatedResponse } from "types/tmdb";

const TV_SECTIONS = [
  {
    path: "/api/tmdb/discover?type=tv&category=on_the_air&page=1",
    title: "Currently On The Air",
  },
  {
    path: "/api/tmdb/discover?type=tv&category=airing_today&page=1",
    title: "Airing Today",
  },
  {
    path: "/api/tmdb/discover?type=tv&category=popular&page=1",
    title: "Popular TV Shows",
  },
  {
    path: "/api/tmdb/discover?type=tv&category=top_rated&page=1",
    title: "Top Rated TV Shows",
  },
];

const TvShows = () => {
  const heroPage = useApiData<TmdbPaginatedResponse>(
    "/api/tmdb/discover?type=tv&category=on_the_air&page=1"
  );

  return (
    <Layouts title="TV Shows | MovieHub">
      {heroPage.loading ? (
        <>
          <HeroSkeleton />
          <CarouselSkeleton />
          <CarouselSkeleton />
        </>
      ) : (
        <>
          <Hero data={heroPage.data?.results} />
          {TV_SECTIONS.map((section) => (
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

export default TvShows;
