import { fetchActiveEvents } from "@/lib/polymarket/client";
import { categorizeMarkets } from "@/lib/polymarket/categories";
import { computePulseScore } from "@/lib/pulse/compute";
import { getCached } from "@/lib/utils/cache";
import type { PulseScore } from "@/types/pulse";

export const runtime = "edge";

export async function GET(): Promise<Response> {
	try {
		const pulse = await getCached<PulseScore>("worldpulse:pulse", 30, async () => {
			const events = await fetchActiveEvents(100);
			const categorized = categorizeMarkets(events);
			return computePulseScore(categorized);
		});

		return new Response(JSON.stringify(pulse), {
			status: 200,
			headers: {
				"Content-Type": "application/json",
				"Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
			},
		});
	} catch (error) {
		const message = error instanceof Error ? error.message : "Unknown error";
		console.error("[api/pulse] Error:", message);

		return new Response(
			JSON.stringify({ error: "Failed to compute pulse score", detail: message }),
			{
				status: 500,
				headers: {
					"Content-Type": "application/json",
					"Cache-Control": "no-store",
				},
			},
		);
	}
}
