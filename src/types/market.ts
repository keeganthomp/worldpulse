export type MarketCategory = "geopolitical" | "economic" | "tech" | "crypto" | "culture";

export interface PolymarketMarket {
	id: string;
	question: string;
	slug: string;
	outcomes: string[];
	outcomePrices: number[];
	volume: number;
	volume24hr: number;
	liquidity: number;
	endDate: string;
	active: boolean;
	closed: boolean;
	createdAt: string;
}

export interface PolymarketEvent {
	id: string;
	title: string;
	slug: string;
	description: string;
	markets: PolymarketMarket[];
	tags: string[];
	volume: number;
	liquidity: number;
	startDate: string;
	endDate: string;
	active: boolean;
	closed: boolean;
	commentCount: number;
}

export interface CategorizedMarket {
	id: string;
	question: string;
	slug: string;
	eventSlug: string;
	category: MarketCategory;
	weight: number;
	probability: number;
	volume: number;
	volume24hr: number;
	liquidity: number;
	endDate: string;
	outcomes: string[];
	outcomePrices: number[];
	tags: string[];
	eventTitle?: string;
}

export interface MarketsByCategory {
	geopolitical: CategorizedMarket[];
	economic: CategorizedMarket[];
	tech: CategorizedMarket[];
	crypto: CategorizedMarket[];
	culture: CategorizedMarket[];
}
