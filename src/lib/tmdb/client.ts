const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const YOUTUBE_SEARCH_URL = "https://youtube.googleapis.com/youtube/v3/search";

export class UpstreamApiError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 502) {
    super(message);
    this.name = "UpstreamApiError";
    this.statusCode = statusCode;
  }
}

function getTmdbApiKey(): string {
  const raw = process.env.TMDB_API_KEY;
  if (!raw) {
    throw new UpstreamApiError("TMDB API key is not configured", 500);
  }
  return raw.replace(/^api_key=/, "").trim();
}

function getYoutubeApiKey(): string {
  const raw = process.env.YOUTUBE_API_KEY;
  if (!raw) {
    throw new UpstreamApiError("YouTube API key is not configured", 500);
  }
  return raw.trim();
}

async function fetchWithRetry(
  url: string,
  retries = 1
): Promise<Response> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fetch(url, {
        headers: { Accept: "application/json" },
      });
    } catch (err) {
      lastError = err;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 350));
      }
    }
  }

  throw new UpstreamApiError(
    lastError instanceof Error
      ? `Upstream request failed: ${lastError.message}`
      : "Upstream request failed",
    502
  );
}

export async function fetchFromTmdb<T = unknown>(
  endpoint: string,
  params: Record<string, string | number | boolean | undefined> = {}
): Promise<T> {
  const apiKey = getTmdbApiKey();
  const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
  url.searchParams.set("api_key", apiKey);

  if (!url.searchParams.has("language") && !params.language) {
    url.searchParams.set("language", "en-US");
  }

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }

  const response = await fetchWithRetry(url.toString(), 1);

  if (response.status === 404) {
    throw new UpstreamApiError("Requested media resource was not found", 404);
  }

  if (!response.ok) {
    throw new UpstreamApiError(
      `Upstream TMDB request failed with status ${response.status}`,
      502
    );
  }

  return (await response.json()) as T;
}

export async function fetchYoutubeTrailer<T = unknown>(
  query: string
): Promise<T> {
  const apiKey = getYoutubeApiKey();
  const url = new URL(YOUTUBE_SEARCH_URL);
  url.searchParams.set("part", "snippet");
  url.searchParams.set("maxResults", "5");
  url.searchParams.set("type", "video");
  url.searchParams.set("q", `${query} official trailer`);
  url.searchParams.set("key", apiKey);

  const response = await fetchWithRetry(url.toString(), 1);

  if (!response.ok) {
    throw new UpstreamApiError(
      `Upstream YouTube request failed with status ${response.status}`,
      502
    );
  }

  return (await response.json()) as T;
}
