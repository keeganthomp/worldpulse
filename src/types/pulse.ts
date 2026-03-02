import type { MarketCategory } from "./market";

export type PulseLevel = "STABLE" | "ELEVATED" | "HIGH_TENSION" | "CRITICAL" | "SEVERE";

export interface CategoryScore {
	category: MarketCategory;
	score: number;
	marketCount: number;
	topMarket?: string;
	color: string;
}

export interface PulseScore {
	score: number;
	level: PulseLevel;
	color: string;
	categories: CategoryScore[];
	trend: "rising" | "falling" | "stable";
	marketCount: number;
	timestamp: number;
}
