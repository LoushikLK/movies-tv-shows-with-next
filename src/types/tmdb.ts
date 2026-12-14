export type MediaType = "movie" | "tv";

export interface TmdbGenre {
  id: number;
  name: string;
}

export interface TmdbMediaSummary {
  id: number;
  media_type?: MediaType | "person";
  title?: string;
  original_title?: string;
  name?: string;
  original_name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  profile_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  vote_count?: number;
  genre_ids?: number[];
  popularity?: number;
}

export interface TmdbPaginatedResponse<T = TmdbMediaSummary> {
  page: number;
  results: T[];
  total_pages?: number;
  total_results?: number;
}

export interface TmdbGenreListResponse {
  genres: TmdbGenre[];
}

export interface TmdbVideoItem {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official?: boolean;
}

export interface TmdbCastMember {
  id: number;
  name: string;
  original_name?: string;
  character?: string;
  roles?: Array<{ character?: string }>;
  profile_path?: string | null;
}

export interface TmdbWatchProvider {
  provider_id: number;
  provider_name: string;
  logo_path?: string | null;
}

export interface TmdbEpisode {
  id: number;
  name: string;
  overview?: string;
  episode_number: number;
  season_number: number;
  runtime?: number | null;
  still_path?: string | null;
  air_date?: string;
}

export interface TmdbSeasonDetails {
  id: number;
  name: string;
  season_number: number;
  episodes: TmdbEpisode[];
}

export interface TmdbSeasonSummary {
  id: number;
  name: string;
  season_number: number;
  episode_count: number;
  air_date?: string;
}

export interface TmdbImageItem {
  file_path: string;
  iso_639_1?: string | null;
  aspect_ratio?: number;
  width?: number;
  height?: number;
  vote_average?: number;
}

export interface TmdbMediaDetails extends TmdbMediaSummary {
  genres?: TmdbGenre[];
  tagline?: string;
  runtime?: number;
  episode_run_time?: number[];
  number_of_seasons?: number;
  number_of_episodes?: number;
  seasons?: TmdbSeasonSummary[];
  status?: string;
  homepage?: string;
  spoken_languages?: Array<{ english_name: string; iso_639_1: string }>;
  videos?: { results?: TmdbVideoItem[] };
  images?: { logos?: TmdbImageItem[] };
  credits?: { cast?: TmdbCastMember[] };
  aggregate_credits?: { cast?: TmdbCastMember[] };
  similar?: { results?: TmdbMediaSummary[] };
  recommendations?: { results?: TmdbMediaSummary[] };
  "watch/providers"?: {
    results?: Record<
      string,
      {
        link?: string;
        flatrate?: TmdbWatchProvider[];
        rent?: TmdbWatchProvider[];
        buy?: TmdbWatchProvider[];
      }
    >;
  };
}

export interface YoutubeSearchResponse {
  items?: Array<{
    id?: { videoId?: string };
    snippet?: { title?: string };
  }>;
}
