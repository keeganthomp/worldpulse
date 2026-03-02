import type { PolymarketEvent, PolymarketMarket } from "@/types/market";

const GAMMA_API_BASE = "https://gamma-api.polymarket.com";

interface GammaMarketResponse {
	id: string;
	question: string;
	slug: string;
	outcomes: string;
	outcomePrices: string;
	volume: string;
	volume24hr: string;
	liquidity: string;
	endDate: string;
	active: boolean;
	closed: boolean;
	createdAt: string;
}

interface GammaEventResponse {
	id: string;
	title: string;
	slug: string;
	description: string;
	markets: GammaMarketResponse[];
	tags: unknown;
	volume: string;
	liquidity: string;
	startDate: string;
	endDate: string;
	active: boolean;
	closed: boolean;
	commentCount: number;
}

function parseMarket(raw: GammaMarketResponse): PolymarketMarket {
	let outcomes: string[];
	try {
		outcomes = JSON.parse(raw.outcomes);
	} catch {
		outcomes = [];
	}

	let outcomePrices: number[];
	try {
		outcomePrices = JSON.parse(raw.outcomePrices).map(Number);
	} catch {
		outcomePrices = [];
	}

	return {
		id: raw.id,
		question: raw.question,
		slug: raw.slug,
		outcomes,
		outcomePrices,
		volume: Number(raw.volume) || 0,
		volume24hr: Number(raw.volume24hr) || 0,
		liquidity: Number(raw.liquidity) || 0,
		endDate: raw.endDate,
		active: raw.active,
		closed: raw.closed,
		createdAt: raw.createdAt,
	};
}

function parseTags(raw: unknown): string[] {
	if (!raw) return [];
	if (Array.isArray(raw)) return raw.map((t) => String(t).toLowerCase().trim()).filter(Boolean);
	if (typeof raw !== "string") return [];
	try {
		const parsed = JSON.parse(raw);
		if (Array.isArray(parsed))
			return parsed.map((t: unknown) => String(t).toLowerCase().trim()).filter(Boolean);
		return [];
	} catch {
		return raw
			.split(",")
			.map((t) => t.trim().toLowerCase())
			.filter(Boolean);
	}
}

function parseEvent(raw: GammaEventResponse): PolymarketEvent {
	return {
		id: raw.id,
		title: raw.title,
		slug: raw.slug,
		description: raw.description ?? "",
		markets: Array.isArray(raw.markets) ? raw.markets.map(parseMarket) : [],
		tags: parseTags(raw.tags),
		volume: Number(raw.volume) || 0,
		liquidity: Number(raw.liquidity) || 0,
		startDate: raw.startDate,
		endDate: raw.endDate,
		active: raw.active,
		closed: raw.closed,
		commentCount: raw.commentCount ?? 0,
	};
}

export async function fetchActiveEvents(limit = 100): Promise<PolymarketEvent[]> {
	const url = new URL("/events", GAMMA_API_BASE);
	url.searchParams.set("active", "true");
	url.searchParams.set("closed", "false");
	url.searchParams.set("limit", String(limit));
	url.searchParams.set("order", "volume24hr");
	url.searchParams.set("ascending", "false");

	const res = await fetch(url.toString(), {
		headers: { Accept: "application/json" },
		cache: "no-store",
	});

	if (!res.ok) {
		throw new Error(`Gamma API error: ${res.status} ${res.statusText}`);
	}

	const data: GammaEventResponse[] = await res.json();
	return data.map(parseEvent);
}
