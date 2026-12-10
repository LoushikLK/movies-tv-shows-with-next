import useApiData from "./useApiData";
import type {
  MediaType,
  TmdbGenreListResponse,
  YoutubeSearchResponse,
} from "types/tmdb";

const useGenres = (type: MediaType) => {
  return useApiData<TmdbGenreListResponse>(`/api/tmdb/genres?type=${type}`);
};

const useYoutubeData = (title?: string | null) => {
  const trimmed = title?.trim();
  const url = trimmed
    ? `/api/youtube/trailer?q=${encodeURIComponent(trimmed)}`
    : null;
  return useApiData<YoutubeSearchResponse>(url);
};

const useDetails = {
  useGenres,
  useYoutubeData,
};

export default useDetails;
