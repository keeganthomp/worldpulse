import type { Redis } from "@upstash/redis";

/* ── In-memory fallback cache ────────────────────────────────── */

interface CacheEntry<T> {
	value: T;
	expiresAt: number;
}

const memoryCache = new Map<string, CacheEntry<unknown>>();

function getFromMemory<T>(key: string): T | null {
	const entry = memoryCache.get(key) as CacheEntry<T> | undefined;
	if (!entry) return null;
	if (Date.now() > entry.expiresAt) {
		memoryCache.delete(key);
		return null;
	}
	return entry.value;
}

function setInMemory<T>(key: string, value: T, ttlSeconds: number): void {
	memoryCache.set(key, {
		value,
		expiresAt: Date.now() + ttlSeconds * 1000,
	});
}

/* ── Redis-backed cache (lazy-loaded) ────────────────────────── */

let redis: Redis | null = null;

async function getRedis(): Promise<Redis | null> {
	if (redis) return redis;

	const url = process.env.UPSTASH_REDIS_REST_URL;
	const token = process.env.UPSTASH_REDIS_REST_TOKEN;

	if (!url || !token) return null;

	try {
		const { Redis: UpstashRedis } = await import("@upstash/redis");
		redis = new UpstashRedis({ url, token });
		return redis;
	} catch {
		return null;
	}
}

/* ── Public API ──────────────────────────────────────────────── */

export async function getCached<T>(
	key: string,
	ttlSeconds: number,
	fetcher: () => Promise<T>,
): Promise<T> {
	const redisClient = await getRedis();

	if (redisClient) {
		try {
			const cached = await redisClient.get<T>(key);
			if (cached !== null && cached !== undefined) {
				return cached;
			}
		} catch {
			// Fall through to fetcher on Redis read failure
		}

		const fresh = await fetcher();

		try {
			await redisClient.set(key, JSON.stringify(fresh), {
				ex: ttlSeconds,
			});
		} catch {
			// Non-fatal: data is still returned even if cache write fails
		}

		return fresh;
	}

	// In-memory fallback (dev / no Redis)
	const cached = getFromMemory<T>(key);
	if (cached !== null) {
		return cached;
	}

	const fresh = await fetcher();
	setInMemory(key, fresh, ttlSeconds);
	return fresh;
}
