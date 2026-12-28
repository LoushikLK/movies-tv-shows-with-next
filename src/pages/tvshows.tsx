import Layouts from "layouts";
import { ContentContainer, Hero, OttProviderSection } from "components/common";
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
  {
    path: "/api/tmdb/discover?type=tv&category=discover&genre=10759&page=1",
    title: "Action & Adventure Series",
  },
  {
    path: "/api/tmdb/discover?type=tv&category=discover&genre=10765&page=1",
    title: "Sci-Fi & Fantasy Series",
  },
  {
    path: "/api/tmdb/discover?type=tv&category=discover&genre=35&page=1",
    title: "Comedy Series",
  },
  {
    path: "/api/tmdb/discover?type=tv&category=discover&genre=80&page=1",
    title: "Crime Series",
  },
  {
    path: "/api/tmdb/discover?type=tv&category=discover&genre=9648&page=1",
    title: "Mystery Series",
  },
  {
    path: "/api/tmdb/discover?type=tv&category=discover&genre=16&page=1",
    title: "Animation Series",
  },
  {
    path: "/api/tmdb/discover?type=tv&category=discover&genre=18&page=1",
    title: "Drama Series",
  },
  {
    path: "/api/tmdb/discover?type=tv&category=discover&genre=10751&page=1",
    title: "Family Series",
  },
  {
    path: "/api/tmdb/discover?type=tv&category=discover&genre=99&page=1",
    title: "Docuseries",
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
          <ContentContainer
            path="/api/tmdb/trending?mediaType=tv&timeWindow=day&page=1"
            title="Top 10 TV Series today"
            variant="top10"
          />
          {TV_SECTIONS.slice(0, 4).map((section) => (
            <ContentContainer
              key={section.title}
              path={section.path}
              title={section.title}
            />
          ))}
          <OttProviderSection mediaType="tv" />
          {TV_SECTIONS.slice(4).map((section) => (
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
