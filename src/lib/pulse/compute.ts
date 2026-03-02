import type { CategorizedMarket, MarketCategory } from "@/types/market";
import type { PulseScore, CategoryScore, PulseLevel } from "@/types/pulse";
import { getLevel, getScoreColor, CATEGORY_COLORS } from "./levels";

/**
 * Category weights determine how much each category contributes
 * to the overall tension index.
 */
const CATEGORY_WEIGHTS: Record<MarketCategory, number> = {
	geopolitical: 3.0,
	economic: 1.5,
	tech: 1.0,
	crypto: 0.8,
	culture: 0.5,
};

const ALL_CATEGORIES: MarketCategory[] = ["geopolitical", "economic", "tech", "crypto", "culture"];

/**
 * Filters out effectively settled markets. The Polymarket API marks
 * markets as active/not-closed even when the outcome is essentially
 * known (~67% of "active" markets sit at ≥97% probability). Including
 * these inflates the score with stale signal instead of current tension.
 */
function filterSettled(markets: CategorizedMarket[]): CategorizedMarket[] {
	return markets.filter((m) => m.probability >= 0.05 && m.probability <= 0.95);
}

/**
 * Volume-weighted average deviation from 0.5. Markets with more
 * 24hr volume (where money is actively flowing) drive the score
 * more than dormant markets.
 */
function volumeWeightedDeviation(markets: CategorizedMarket[]): number {
	if (markets.length === 0) return 0;

	let weightedSum = 0;
	let totalWeight = 0;

	for (const m of markets) {
		const w = Math.max(m.volume24hr, 1);
		weightedSum += Math.abs(m.probability - 0.5) * w;
		totalWeight += w;
	}

	return weightedSum / totalWeight;
}

/**
 * Volume velocity bonus: if recent 24hr volume is high relative to
 * total volume across all markets, add up to +15 points.
 */
function volumeVelocityBonus(markets: CategorizedMarket[]): number {
	if (markets.length === 0) return 0;

	const totalVolume = markets.reduce((sum, m) => sum + m.volume, 0);
	const totalVolume24hr = markets.reduce((sum, m) => sum + m.volume24hr, 0);

	if (totalVolume === 0) return 0;

	const velocityRatio = totalVolume24hr / totalVolume;
	return Math.min(10, velocityRatio * 100);
}

/**
 * Probability divergence: markets with strong probabilities (>0.85 or <0.15)
 * indicate high conviction / tension. Weight by category importance so
 * geopolitical extremes count more than culture extremes.
 */
function probabilityDivergenceBonus(markets: CategorizedMarket[]): number {
	if (markets.length === 0) return 0;

	let weightedExtreme = 0;
	let totalWeight = 0;

	for (const m of markets) {
		const w = CATEGORY_WEIGHTS[m.category];
		totalWeight += w;
		if (m.probability > 0.85 || m.probability < 0.15) {
			weightedExtreme += w;
		}
	}

	if (totalWeight === 0) return 0;
	const ratio = weightedExtreme / totalWeight;
	return Math.min(8, ratio * 20);
}

/**
 * Computes a per-category score (0-100) using volume-weighted deviation.
 */
function computeCategoryScore(
	category: MarketCategory,
	markets: CategorizedMarket[],
): CategoryScore {
	const categoryMarkets = markets.filter((m) => m.category === category);
	const deviation = volumeWeightedDeviation(categoryMarkets);

	// Category score: deviation (0-0.45) scaled to 0-100
	const rawScore = deviation * 220;
	const score = Math.min(100, Math.max(0, rawScore));

	// Find the top market by volume in this category
	const topMarket =
		categoryMarkets.length > 0
			? categoryMarkets.reduce((top, m) => (m.volume24hr > top.volume24hr ? m : top)).question
			: undefined;

	return {
		category,
		score: Math.round(score * 10) / 10,
		marketCount: categoryMarkets.length,
		topMarket,
		color: CATEGORY_COLORS[category],
	};
}

/**
 * Computes the Global Tension Index (0-100) from categorized prediction markets.
 *
 * Algorithm:
 * 1. Filter out settled markets (prob ≥ 0.95 or ≤ 0.05) — stale signal
 * 2. Start with a base score of 5
 * 3. For each category, compute volume-weighted probability deviation
 *    from 0.5, multiply by category weight, accumulate
 * 4. Add volume velocity bonus (up to +10)
 * 5. Add probability divergence bonus (up to +8)
 * 6. Clamp final score to 0-100
 *
 * Typical ranges:
 *   Calm period:  ~20–30 (STABLE/ELEVATED)
 *   Normal:       ~35–50 (ELEVATED/HIGH_TENSION)
 *   Tense:        ~55–70 (HIGH_TENSION/CRITICAL)
 *   Crisis:       ~75–90 (CRITICAL/SEVERE)
 */
export function computePulseScore(markets: CategorizedMarket[]): PulseScore {
	if (markets.length === 0) {
		return {
			score: 0,
			level: "STABLE" as PulseLevel,
			color: getScoreColor(0),
			categories: ALL_CATEGORIES.map((cat) => ({
				category: cat,
				score: 0,
				marketCount: 0,
				color: CATEGORY_COLORS[cat],
			})),
			trend: "stable",
			marketCount: 0,
			timestamp: Date.now(),
		};
	}

	// Filter out settled markets that inflate the score with stale data
	const active = filterSettled(markets);

	// If all markets are settled, use the full set with dampened score
	const working = active.length > 0 ? active : markets;

	// Compute per-category scores
	const categories = ALL_CATEGORIES.map((cat) => computeCategoryScore(cat, working));

	// Volume-weighted contribution from each category
	const totalWeight = ALL_CATEGORIES.reduce((sum, cat) => sum + CATEGORY_WEIGHTS[cat], 0);

	let weightedDeviation = 0;
	for (const cat of ALL_CATEGORIES) {
		const catMarkets = working.filter((m) => m.category === cat);
		const deviation = volumeWeightedDeviation(catMarkets);
		weightedDeviation += deviation * CATEGORY_WEIGHTS[cat];
	}

	// Normalize by total weight, then scale
	const normalizedDeviation = weightedDeviation / totalWeight;
	const deviationContribution = normalizedDeviation * 130;

	// Base score — low floor so STABLE is achievable
	const baseScore = 5;

	// Bonuses
	const velocityBonus = volumeVelocityBonus(working);
	const divergenceBonus = probabilityDivergenceBonus(working);

	// Final score, clamped to 0-100
	const rawScore = baseScore + deviationContribution + velocityBonus + divergenceBonus;
	const score = Math.round(Math.max(0, Math.min(100, rawScore)) * 10) / 10;

	const level = getLevel(score);
	const color = getScoreColor(score);

	return {
		score,
		level,
		color,
		categories,
		trend: "stable", // Trend requires historical data; default to stable
		marketCount: working.length,
		timestamp: Date.now(),
	};
}
