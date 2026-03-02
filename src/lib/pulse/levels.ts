import type { MarketCategory } from "@/types/market";
import type { PulseLevel } from "@/types/pulse";

/**
 * Maps a numeric score (0-100) to a PulseLevel.
 */
export function getLevel(score: number): PulseLevel {
	if (score <= 25) return "STABLE";
	if (score <= 45) return "ELEVATED";
	if (score <= 65) return "HIGH_TENSION";
	if (score <= 80) return "CRITICAL";
	return "SEVERE";
}

/**
 * Returns an HSL color string that smoothly interpolates from
 * cyan (score 0) through yellow (score ~50) to red (score 100).
 *
 * Hue:        180 (cyan) -> 60 (yellow) -> 0 (red)
 * Saturation: 80% throughout
 * Lightness:  55% at low scores, dipping to 45% at high scores
 */
export function getScoreColor(score: number): string {
	const clamped = Math.max(0, Math.min(100, score));

	// Map score 0-100 to hue 180-0 (cyan -> yellow -> red)
	const hue = 180 - (clamped / 100) * 180;

	// Saturation stays high, slight boost at extremes
	const saturation = 80 + (clamped / 100) * 15;

	// Lightness decreases slightly as tension rises
	const lightness = 55 - (clamped / 100) * 10;

	return `hsl(${Math.round(hue)}, ${Math.round(saturation)}%, ${Math.round(lightness)}%)`;
}

/**
 * Fixed color palette for each market category.
 */
export const CATEGORY_COLORS: Record<MarketCategory, string> = {
	geopolitical: "#EF4444",
	economic: "#F59E0B",
	tech: "#3B82F6",
	crypto: "#8B5CF6",
	culture: "#10B981",
};
