import { ContentContainer, Hero } from "components/common";
import { CarouselSkeleton, HeroSkeleton } from "components/ui";
import { useApiData } from "hooks";
import Layouts from "layouts";
import type { TmdbPaginatedResponse } from "types/tmdb";

const HOME_GENRE_SECTIONS = [
  {
    path: "/api/tmdb/discover?type=movie&category=discover&genre=28&page=1",
    title: "Action Movies",
    subtitle: "High-octane blockbusters and adrenaline hits",
  },
  {
    path: "/api/tmdb/discover?type=movie&category=discover&genre=878&page=1",
    title: "Sci-Fi & Futuristic",
    subtitle: "Mind-bending worlds beyond imagination",
  },
  {
    path: "/api/tmdb/discover?type=movie&category=discover&genre=35&page=1",
    title: "Comedy",
    subtitle: "Feel-good laughs and crowd-pleasers",
  },
  {
    path: "/api/tmdb/discover?type=tv&category=discover&genre=80&page=1",
    title: "Crime & Mystery Series",
    subtitle: "Gripping detective stories and suspense TV",
  },
  {
    path: "/api/tmdb/discover?type=movie&category=discover&genre=27&page=1",
    title: "Horror",
    subtitle: "Chills, thrills, and late-night scares",
  },
  {
    path: "/api/tmdb/discover?type=movie&category=discover&genre=53&page=1",
    title: "Thrillers",
    subtitle: "Edge-of-your-seat tension and twists",
  },
  {
    path: "/api/tmdb/discover?type=movie&category=discover&genre=16&page=1",
    title: "Animation",
    subtitle: "Animated favorites for every mood",
  },
  {
    path: "/api/tmdb/discover?type=tv&category=discover&genre=10765&page=1",
    title: "Sci-Fi & Fantasy Series",
    subtitle: "Epic binge-worthy genre television",
  },
  {
    path: "/api/tmdb/discover?type=movie&category=discover&genre=18&page=1",
    title: "Drama",
    subtitle: "Acclaimed performances and compelling stories",
  },
  {
    path: "/api/tmdb/discover?type=movie&category=discover&genre=10749&page=1",
    title: "Romance",
    subtitle: "Heartfelt stories and timeless classics",
  },
];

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
