import Layouts from "layouts";
import { ContentContainer, Hero } from "components/common";
import { CarouselSkeleton, HeroSkeleton } from "components/ui";
import { useApiData } from "hooks";
import type { TmdbPaginatedResponse } from "types/tmdb";

const MOVIE_SECTIONS = [
  {
    path: "/api/tmdb/discover?type=movie&category=now_playing&page=1",
    title: "Now Playing",
  },
  {
    path: "/api/tmdb/discover?type=movie&category=popular&page=1",
    title: "Popular Movies",
  },
  {
    path: "/api/tmdb/discover?type=movie&category=top_rated&page=1",
    title: "Top Rated Movies",
  },
  {
    path: "/api/tmdb/discover?type=movie&category=upcoming&page=1",
    title: "Upcoming Movies",
  },
];

const Movies = () => {
  const heroPage = useApiData<TmdbPaginatedResponse>(
    "/api/tmdb/discover?type=movie&category=now_playing&page=1"
  );

  return (
    <Layouts title="Movies | MovieHub">
      {heroPage.loading ? (
        <>
          <HeroSkeleton />
          <CarouselSkeleton />
          <CarouselSkeleton />
        </>
      ) : (
        <>
          <Hero data={heroPage.data?.results} />
          {MOVIE_SECTIONS.map((section) => (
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

export default Movies;
