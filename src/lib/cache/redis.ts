import Redis from "ioredis";

declare global {
  var __redisClient: Redis | null | undefined;
  var __redisUnavailableUntil: number | undefined;
}

const REDIS_RETRY_COOLDOWN_MS = 30_000;

function getRedisClient(): Redis | null {
  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) {
    return null;
  }

  const now = Date.now();
  if (
    globalThis.__redisUnavailableUntil &&
    now < globalThis.__redisUnavailableUntil
  ) {
    return null;
  }

  if (globalThis.__redisClient) {
    return globalThis.__redisClient;
  }

  try {
    const client = new Redis(redisUrl, {
      lazyConnect: true,
      connectTimeout: 1500,
      commandTimeout: 1500,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      retryStrategy: () => null, // Fail fast and fall back to MongoDB
    });

    client.on("error", () => {
      globalThis.__redisUnavailableUntil = Date.now() + REDIS_RETRY_COOLDOWN_MS;
    });

    globalThis.__redisClient = client;
    return client;
  } catch {
    globalThis.__redisUnavailableUntil = Date.now() + REDIS_RETRY_COOLDOWN_MS;
    return null;
  }
}

export async function getRedisJson<T>(key: string): Promise<T | null> {
  const client = getRedisClient();
  if (!client) return null;

  try {
    if (client.status === "wait") {
      await client.connect();
    }
    const raw = await client.get(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    globalThis.__redisUnavailableUntil = Date.now() + REDIS_RETRY_COOLDOWN_MS;
    return null;
  }
}

export async function setRedisJson(
  key: string,
  value: unknown,
  ttlSeconds: number
): Promise<boolean> {
  const client = getRedisClient();
  if (!client) return false;

  try {
    if (client.status === "wait") {
      await client.connect();
    }
    await client.set(key, JSON.stringify(value), "EX", ttlSeconds);
    return true;
  } catch {
    globalThis.__redisUnavailableUntil = Date.now() + REDIS_RETRY_COOLDOWN_MS;
    return false;
  }
}
