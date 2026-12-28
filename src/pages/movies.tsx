import Layouts from "layouts";
import { ContentContainer, Hero, OttProviderSection } from "components/common";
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
  {
    path: "/api/tmdb/discover?type=movie&category=discover&genre=28&page=1",
    title: "Action Movies",
  },
  {
    path: "/api/tmdb/discover?type=movie&category=discover&genre=878&page=1",
    title: "Sci-Fi Movies",
  },
  {
    path: "/api/tmdb/discover?type=movie&category=discover&genre=35&page=1",
    title: "Comedy Movies",
  },
  {
    path: "/api/tmdb/discover?type=movie&category=discover&genre=53&page=1",
    title: "Thriller Movies",
  },
  {
    path: "/api/tmdb/discover?type=movie&category=discover&genre=27&page=1",
    title: "Horror Movies",
  },
  {
    path: "/api/tmdb/discover?type=movie&category=discover&genre=80&page=1",
    title: "Crime Movies",
  },
  {
    path: "/api/tmdb/discover?type=movie&category=discover&genre=16&page=1",
    title: "Animation Movies",
  },
  {
    path: "/api/tmdb/discover?type=movie&category=discover&genre=18&page=1",
    title: "Drama Movies",
  },
  {
    path: "/api/tmdb/discover?type=movie&category=discover&genre=10749&page=1",
    title: "Romance Movies",
  },
  {
    path: "/api/tmdb/discover?type=movie&category=discover&genre=99&page=1",
    title: "Documentaries",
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
          <ContentContainer
            path="/api/tmdb/trending?mediaType=movie&timeWindow=day&page=1"
            title="Top 10 Movies today"
            variant="top10"
          />
          {MOVIE_SECTIONS.slice(0, 4).map((section) => (
            <ContentContainer
              key={section.title}
              path={section.path}
              title={section.title}
            />
          ))}
          <OttProviderSection mediaType="movie" />
          {MOVIE_SECTIONS.slice(4).map((section) => (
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
