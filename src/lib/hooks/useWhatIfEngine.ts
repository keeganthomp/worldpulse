"use client";

import { useEffect, useRef } from "react";
import { useMarketStore } from "@/stores/marketStore";
import { usePulseStore } from "@/stores/pulseStore";
import { computePulseScore } from "@/lib/pulse/compute";
import { getLevel, getScoreColor } from "@/lib/pulse/levels";
import type { PulseScore } from "@/types/pulse";

/**
 * Delta-based What-If engine.
 *
 * Instead of recomputing the score from all 500+ markets (where one
 * slider change is invisible), we compute the score from just the
 * visible top markets twice — before and after overrides — then apply
 * the delta to the real score. This makes each slider dramatically
 * move the needle while keeping the absolute score grounded in reality.
 */
export function useWhatIfEngine() {
	const whatIfActive = useMarketStore((s) => s.whatIfActive);
	const whatIfOverrides = useMarketStore((s) => s.whatIfOverrides);
	const setSimulatedPulse = usePulseStore((s) => s.setSimulatedPulse);
	const restoreRealPulse = usePulseStore((s) => s.restoreRealPulse);
	const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		if (!whatIfActive) {
			restoreRealPulse();
			return;
		}

		if (timerRef.current) clearTimeout(timerRef.current);

		timerRef.current = setTimeout(() => {
			const { topMarkets } = useMarketStore.getState();
			const realPulse =
				usePulseStore.getState().realPulse ?? usePulseStore.getState().pulse;
			if (!realPulse || topMarkets.length === 0) return;

			const visible = topMarkets;

			// Baseline: score from the visible markets with original probabilities
			const baseline = computePulseScore(visible);

			// Modified: score from visible markets with overrides applied
			const modified = visible.map((m) => {
				const override = whatIfOverrides.get(m.id);
				return override !== undefined ? { ...m, probability: override } : m;
			});
			const modifiedResult = computePulseScore(modified);

			// Apply the delta to the real score
			const scoreDelta = modifiedResult.score - baseline.score;
			const newScore = Math.round(
				Math.max(0, Math.min(100, realPulse.score + scoreDelta)) * 10,
			) / 10;

			// Build category deltas
			const categories = realPulse.categories.map((cat) => {
				const baseCat = baseline.categories.find(
					(c) => c.category === cat.category,
				);
				const modCat = modifiedResult.categories.find(
					(c) => c.category === cat.category,
				);
				const catDelta = (modCat?.score ?? 0) - (baseCat?.score ?? 0);
				return {
					...cat,
					score: Math.max(0, Math.min(100, cat.score + catDelta)),
				};
			});

			const simulated: PulseScore = {
				score: newScore,
				level: getLevel(newScore),
				color: getScoreColor(newScore),
				categories,
				trend: realPulse.trend,
				marketCount: realPulse.marketCount,
				timestamp: Date.now(),
			};

			setSimulatedPulse(simulated);
		}, 30);

		return () => {
			if (timerRef.current) clearTimeout(timerRef.current);
		};
	}, [whatIfActive, whatIfOverrides, setSimulatedPulse, restoreRealPulse]);
}
