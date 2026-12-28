import { ContentContainer, Hero } from "components/common";
import { CarouselSkeleton, HeroSkeleton } from "components/ui";
import { useApiData } from "hooks";
import Layouts from "layouts";
import type { TmdbPaginatedResponse } from "types/tmdb";

const HOME_GENRE_SECTIONS = [
  {
    path: "/api/tmdb/discover?category=discover&genre=28&page=1",
    title: "Action & Adventure",
    subtitle: "High-octane movies and action-packed series",
  },
  {
    path: "/api/tmdb/discover?category=discover&genre=878&page=1",
    title: "Sci-Fi & Fantasy",
    subtitle: "Mind-bending films and epic genre television",
  },
  {
    path: "/api/tmdb/discover?category=discover&genre=35&page=1",
    title: "Comedy",
    subtitle: "Feel-good laughs across movies and shows",
  },
  {
    path: "/api/tmdb/discover?category=discover&genre=80&page=1",
    title: "Crime & Mystery",
    subtitle: "Gripping detective stories and suspense",
  },
  {
    path: "/api/tmdb/discover?category=discover&genre=53&page=1",
    title: "Thrillers & Suspense",
    subtitle: "Edge-of-your-seat tension and twists",
  },
  {
    path: "/api/tmdb/discover?category=discover&genre=16&page=1",
    title: "Animation",
    subtitle: "Animated movies and series for every mood",
  },
  {
    path: "/api/tmdb/discover?category=discover&genre=18&page=1",
    title: "Drama",
    subtitle: "Acclaimed performances and compelling stories",
  },
  {
    path: "/api/tmdb/discover?category=discover&genre=10751&page=1",
    title: "Family",
    subtitle: "Movies and shows everyone can enjoy together",
  },
  {
    path: "/api/tmdb/discover?category=discover&genre=99&page=1",
    title: "Documentaries",
    subtitle: "Real stories, history, and deep dives",
  },
];

const Home = () => {
  const heroPage = useApiData<TmdbPaginatedResponse>(
    "/api/tmdb/trending?mediaType=all&timeWindow=day&page=1"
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
            title="Top 10 on MovieHub today"
            variant="top10"
          />

          <ContentContainer
            path="/api/tmdb/discover?category=popular&page=1"
            title="Popular Now"
            subtitle="Most-watched movies and TV shows"
          />

          {HOME_GENRE_SECTIONS.map((section) => (
            <ContentContainer
              key={section.path}
              path={section.path}
              title={section.title}
              subtitle={section.subtitle}
            />
          ))}
        </>
      )}
    </Layouts>
  );
};

export default Home;
