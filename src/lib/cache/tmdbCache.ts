import { connectToDatabase } from "lib/db/connect";
import { CacheResourceType, TmdbCacheModel } from "models/tmdbCache";
import { getRedisJson, setRedisJson } from "./redis";

export type CacheSource = "HIT-REDIS" | "HIT-MONGO" | "MISS-TMDB";

export interface CacheResult<T> {
  data: T;
  source: CacheSource;
}

export interface ReadThroughOptions<T> {
  cacheKey: string;
  resourceType: CacheResourceType;
  redisTtlSeconds: number;
  mongoTtlSeconds: number;
  fetcher: () => Promise<T>;
}

export const CACHE_TTL = {
  details: { redis: 30 * 60, mongo: 7 * 24 * 60 * 60 },
  genre: { redis: 60 * 60, mongo: 7 * 24 * 60 * 60 },
  list: { redis: 15 * 60, mongo: 3 * 60 * 60 },
  trending: { redis: 15 * 60, mongo: 60 * 60 },
  search: { redis: 15 * 60, mongo: 2 * 60 * 60 },
  youtube: { redis: 60 * 60, mongo: 7 * 24 * 60 * 60 },
} as const;

// In-memory promise coalescing to prevent cache stampedes on cold keys
const inFlightRequests = new Map<string, Promise<CacheResult<unknown>>>();

async function executeReadThrough<T>({
  cacheKey,
  resourceType,
  redisTtlSeconds,
  mongoTtlSeconds,
  fetcher,
}: ReadThroughOptions<T>): Promise<CacheResult<T>> {
  // 1. Check Redis first
  const redisHit = await getRedisJson<T>(cacheKey);
  if (redisHit !== null) {
    return { data: redisHit, source: "HIT-REDIS" };
  }

  // 2. Check MongoDB second
  let dbConnected = false;
  try {
    await connectToDatabase();
    dbConnected = true;

    const now = new Date();
    const mongoDoc = await TmdbCacheModel.findOne({
      cacheKey,
      expiresAt: { $gt: now },
    })
      .select("payload expiresAt")
      .lean();

    if (mongoDoc && mongoDoc.payload !== undefined) {
      const remainingSeconds = Math.max(
        60,
        Math.min(
          redisTtlSeconds,
          Math.floor((new Date(mongoDoc.expiresAt).getTime() - Date.now()) / 1000)
        )
      );
      void setRedisJson(cacheKey, mongoDoc.payload, remainingSeconds);
      return { data: mongoDoc.payload as T, source: "HIT-MONGO" };
    }
  } catch (err) {
    console.warn("MongoDB cache read skipped:", (err as Error).message);
  }

  // 3. Cache miss -> fetch from upstream TMDB/YouTube
  const freshData = await fetcher();

  // Persist to MongoDB and Redis
  if (dbConnected) {
    const expiresAt = new Date(Date.now() + mongoTtlSeconds * 1000);
    try {
      await TmdbCacheModel.findOneAndUpdate(
        { cacheKey },
        {
          $set: {
            cacheKey,
            resourceType,
            payload: freshData,
            expiresAt,
          },
        },
        { upsert: true, new: true }
      );
    } catch (err) {
      console.warn("MongoDB cache write failed:", (err as Error).message);
    }
  }

  void setRedisJson(cacheKey, freshData, redisTtlSeconds);

  return { data: freshData, source: "MISS-TMDB" };
}

export async function withReadThroughCache<T>(
  options: ReadThroughOptions<T>
): Promise<CacheResult<T>> {
  const existing = inFlightRequests.get(options.cacheKey);
  if (existing) {
    return existing as Promise<CacheResult<T>>;
  }

  const promise = executeReadThrough(options).finally(() => {
    inFlightRequests.delete(options.cacheKey);
  });

  inFlightRequests.set(options.cacheKey, promise as Promise<CacheResult<unknown>>);
  return promise;
}
