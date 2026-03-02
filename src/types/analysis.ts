export interface AnalysisRequest {
	score: number;
	level: string;
	categories: { category: string; score: number; topMarket?: string }[];
	topMarkets: { question: string; probability: number; category: string }[];
	region?: { name: string; category: string };
}

export interface AnalysisResponse {
	text: string;
	timestamp: number;
	cached: boolean;
}
