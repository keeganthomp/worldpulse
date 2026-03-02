import { NextResponse } from "next/server";
import { categorizeMarkets } from "@/lib/polymarket/categories";
import { fetchActiveEvents } from "@/lib/polymarket/client";
import { getCached } from "@/lib/utils/cache";
import type { CategorizedMarket } from "@/types/market";

export const runtime = "edge";

const CACHE_KEY = "worldpulse:markets";
const CACHE_TTL = 60; // seconds

export async function GET() {
	try {
		const markets = await getCached<CategorizedMarket[]>(CACHE_KEY, CACHE_TTL, async () => {
			const events = await fetchActiveEvents();
			return categorizeMarkets(events);
		});

		return NextResponse.json(
			{ markets, count: markets.length, timestamp: Date.now() },
			{
				headers: {
					"Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
				},
			},
		);
	} catch (error) {
		console.error("[/api/markets] Failed to fetch markets:", error);

		const message = error instanceof Error ? error.message : "Unknown error";

		return NextResponse.json(
			{ error: "Failed to fetch market data", detail: message },
			{ status: 500 },
		);
	}
}
