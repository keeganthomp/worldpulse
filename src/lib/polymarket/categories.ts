import type { CategorizedMarket, MarketCategory, PolymarketEvent } from "@/types/market";

/* ── Tag-based categorization rules ──────────────────────────── */

const TAG_RULES: { category: MarketCategory; tags: string[] }[] = [
	{
		category: "geopolitical",
		tags: [
			"politics",
			"war",
			"conflict",
			"election",
			"government",
			"military",
			"diplomacy",
			"sanctions",
			"geopolitics",
			"nato",
			"un",
		],
	},
	{
		category: "economic",
		tags: [
			"economy",
			"fed",
			"inflation",
			"interest-rates",
			"gdp",
			"jobs",
			"trade",
			"recession",
			"markets",
			"stocks",
			"finance",
			"treasury",
		],
	},
	{
		category: "tech",
		tags: [
			"ai",
			"tech",
			"technology",
			"space",
			"science",
			"software",
			"hardware",
			"robotics",
			"biotech",
			"startup",
		],
	},
	{
		category: "crypto",
		tags: [
			"crypto",
			"bitcoin",
			"ethereum",
			"defi",
			"nft",
			"blockchain",
			"web3",
			"solana",
			"altcoin",
			"token",
		],
	},
	{
		category: "culture",
		tags: [
			"sports",
			"entertainment",
			"culture",
			"celebrity",
			"movies",
			"music",
			"tv",
			"awards",
			"social-media",
			"viral",
		],
	},
];

/* ── Keyword-based fallback rules ────────────────────────────── */

const KEYWORD_RULES: { category: MarketCategory; keywords: RegExp }[] = [
	{
		category: "geopolitical",
		keywords:
			/\b(war|invasion|president|election|congress|senate|vote|nato|sanctions|ceasefire|treaty|military|coup|regime|missile|nuclear|border|refugee)\b/i,
	},
	{
		category: "economic",
		keywords:
			/\b(fed|inflation|interest rate|gdp|recession|unemployment|cpi|tariff|stock market|s&p|dow|nasdaq|treasury|debt ceiling|default)\b/i,
	},
	{
		category: "tech",
		keywords:
			/\b(ai|artificial intelligence|gpt|openai|spacex|launch|robot|quantum|chip|semiconductor|apple|google|meta|microsoft|tesla)\b/i,
	},
	{
		category: "crypto",
		keywords:
			/\b(bitcoin|btc|ethereum|eth|crypto|token|blockchain|defi|nft|solana|sol|altcoin|binance|coinbase)\b/i,
	},
	{
		category: "culture",
		keywords:
			/\b(super bowl|nfl|nba|mlb|fifa|oscar|grammy|emmy|box office|streaming|tiktok|youtube|celebrity|award)\b/i,
	},
];

/* ── Weight mapping ──────────────────────────────────────────── */

const CATEGORY_WEIGHT: Record<MarketCategory, number> = {
	geopolitical: 3.0,
	economic: 1.5,
	tech: 1.0,
	crypto: 0.8,
	culture: 0.5,
};

/* ── Priority order: geo > econ > tech > crypto > culture ────── */

const PRIORITY: MarketCategory[] = ["geopolitical", "economic", "tech", "crypto", "culture"];

/* ── Sports matchup denylist ────────────────────────────────── */

const SPORTS_MATCHUP_RE =
	/\b(?:[A-Z][a-z]+(?:ers|ets|ics|ins|ors|awks|ears|ulls|uins|tics|ers|ons|ays|eds|ies|ips|ats|ocks|uns|ings|ers)\b\s+vs\.?\s+|(?:game|match|series)\s+\d|win\s+the\s+\d{4}(?:-\d{2,4})?\s+(?:la liga|serie a|premier league|bundesliga|ligue 1|champions league|world series|super bowl|nba|nfl|mlb|nhl|mls|stanley cup|playoffs?|championship))/i;

const SPORTS_VS_RE = /^[A-Z][\w\s.]+\bvs\.?\s+[A-Z][\w\s.]+$/;

function isSportsMatchup(question: string): boolean {
	return SPORTS_MATCHUP_RE.test(question) || SPORTS_VS_RE.test(question);
}

/* ── Categorization helpers ──────────────────────────────────── */

function categorizeByTags(tags: string[]): MarketCategory | null {
	const normalised = tags.map((t) => t.toLowerCase().trim());

	for (const priority of PRIORITY) {
		const rule = TAG_RULES.find((r) => r.category === priority);
		if (!rule) continue;
		for (const tag of normalised) {
			if (rule.tags.includes(tag)) {
				return priority;
			}
		}
	}
	return null;
}

function categorizeByKeywords(question: string): MarketCategory | null {
	for (const priority of PRIORITY) {
		const rule = KEYWORD_RULES.find((r) => r.category === priority);
		if (!rule) continue;
		if (rule.keywords.test(question)) {
			return priority;
		}
	}
	return null;
}

function categorize(tags: string[], question: string): MarketCategory {
	if (isSportsMatchup(question)) return "culture";
	return categorizeByTags(tags) ?? categorizeByKeywords(question) ?? "culture";
}

/* ── Public API ──────────────────────────────────────────────── */

export function categorizeMarkets(events: PolymarketEvent[]): CategorizedMarket[] {
	const results: CategorizedMarket[] = [];

	for (const event of events) {
		const category = categorize(event.tags, event.title);
		const weight = CATEGORY_WEIGHT[category];

		for (const market of event.markets) {
			if (market.closed || !market.active) continue;

			const probability = market.outcomePrices.length > 0 ? Math.max(...market.outcomePrices) : 0;

			results.push({
				id: market.id,
				question: market.question,
				slug: market.slug,
				eventSlug: event.slug,
				category,
				weight,
				probability,
				volume: market.volume,
				volume24hr: market.volume24hr,
				liquidity: market.liquidity,
				endDate: market.endDate,
				outcomes: market.outcomes,
				outcomePrices: market.outcomePrices,
				tags: event.tags,
				eventTitle: event.title,
			});
		}
	}

	return results.sort((a, b) => b.weight * b.volume24hr - a.weight * a.volume24hr);
}
