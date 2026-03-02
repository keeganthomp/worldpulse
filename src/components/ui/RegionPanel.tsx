"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useGlobeStore } from "@/stores/globeStore";
import { usePulseStore } from "@/stores/pulseStore";
import { useMarketStore } from "@/stores/marketStore";

const CATEGORY_COLORS: Record<string, string> = {
	geopolitical: "#EF4444",
	economic: "#F59E0B",
	tech: "#3B82F6",
	crypto: "#8B5CF6",
	culture: "#10B981",
};

const CATEGORY_LABELS: Record<string, string> = {
	geopolitical: "GEO",
	economic: "ECON",
	tech: "TECH",
	crypto: "CRYPTO",
	culture: "CULT",
};

export function RegionPanel() {
	const focusedRegion = useGlobeStore((s) => s.focusedRegion);
	const setFocusedRegion = useGlobeStore((s) => s.setFocusedRegion);
	const pulse = usePulseStore((s) => s.pulse);
	const topMarkets = useMarketStore((s) => s.topMarkets);
	const markets = useMarketStore((s) => s.markets);
	const [briefText, setBriefText] = useState("");
	const [streaming, setStreaming] = useState(false);
	const abortRef = useRef<AbortController | null>(null);
	const prevRegionRef = useRef<string | null>(null);

	const close = useCallback(() => setFocusedRegion(null), [setFocusedRegion]);

	// Escape key to close
	useEffect(() => {
		function onKeyDown(e: KeyboardEvent) {
			if (e.key === "Escape") close();
		}
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [close]);

	// Fetch regional micro-brief when region changes
	useEffect(() => {
		if (!focusedRegion || !pulse) {
			setBriefText("");
			return;
		}

		if (prevRegionRef.current === focusedRegion.name) return;
		prevRegionRef.current = focusedRegion.name;

		abortRef.current?.abort();
		const controller = new AbortController();
		abortRef.current = controller;

		setStreaming(true);
		setBriefText("");

		const regionMarkets = markets
			.filter((m) => m.category === focusedRegion.category)
			.slice(0, 6);

		fetch("/api/analysis", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				score: pulse.score,
				level: pulse.level,
				categories: pulse.categories.map((c) => ({
					category: c.category,
					score: c.score,
					topMarket: c.topMarket,
				})),
				topMarkets: regionMarkets.map((m) => ({
					question: m.question,
					probability: m.probability,
					category: m.category,
				})),
				region: {
					name: focusedRegion.name,
					category: focusedRegion.category,
				},
			}),
			signal: controller.signal,
		})
			.then(async (res) => {
				if (!res.ok) throw new Error("Analysis failed");
				const reader = res.body?.getReader();
				if (!reader) throw new Error("No stream");
				const decoder = new TextDecoder();
				let buffer = "";
				while (true) {
					const { done, value } = await reader.read();
					if (done) break;
					buffer += decoder.decode(value, { stream: true });
					setBriefText(buffer);
				}
			})
			.catch((err) => {
				if (err instanceof Error && err.name !== "AbortError") {
					setBriefText("Unable to load regional brief.");
				}
			})
			.finally(() => setStreaming(false));

		return () => controller.abort();
	}, [focusedRegion, pulse, markets]);

	// Reset prev region ref when region clears
	useEffect(() => {
		if (!focusedRegion) prevRegionRef.current = null;
	}, [focusedRegion]);

	if (!focusedRegion) return null;

	const regionMarkets = markets
		.filter((m) => m.category === focusedRegion.category)
		.sort((a, b) => b.weight * b.volume24hr - a.weight * a.volume24hr)
		.slice(0, 5);

	const catColor = CATEGORY_COLORS[focusedRegion.category] ?? "#06B6D4";
	const catLabel = CATEGORY_LABELS[focusedRegion.category] ?? focusedRegion.category;

	return (
		<div className="pointer-events-auto flex flex-col gap-3 w-72 max-h-[60vh] rounded-lg border border-white/8 bg-bg/90 backdrop-blur-xl p-4 overflow-y-auto scrollbar-none">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-2">
					<div
						className="w-2 h-2 rounded-full"
						style={{ backgroundColor: catColor }}
					/>
					<span className="font-sans text-sm font-semibold text-text/80">
						{focusedRegion.name}
					</span>
					<span
						className="font-mono text-[8px] tracking-widest uppercase px-1.5 py-0.5 rounded border"
						style={{
							color: catColor,
							borderColor: `${catColor}30`,
							backgroundColor: `${catColor}10`,
						}}
					>
						{catLabel}
					</span>
				</div>
				<button
					type="button"
					onClick={close}
					className="text-text/30 hover:text-text/60 transition-colors text-sm leading-none"
				>
					×
				</button>
			</div>

			{/* Regional markets */}
			<div className="flex flex-col">
				<span className="font-mono text-[8px] text-text/20 tracking-[0.2em] uppercase mb-2">
					Regional Signals
				</span>
				{regionMarkets.length === 0 ? (
					<p className="font-mono text-[10px] text-text/20">
						No active markets
					</p>
				) : (
					regionMarkets.map((market, i) => (
						<div
							key={market.id}
							className="flex items-start gap-2 py-1.5"
							style={{
								borderTop:
									i === 0
										? "none"
										: "1px solid rgba(255,255,255,0.04)",
							}}
						>
							<div className="flex-1 min-w-0">
								<p className="text-[10px] text-text/45 leading-snug line-clamp-2">
									{market.question}
								</p>
							</div>
							<span className="font-mono text-[9px] text-text/25 tabular-nums shrink-0">
								{(market.probability * 100).toFixed(0)}%
							</span>
						</div>
					))
				)}
			</div>

			{/* Streaming micro-brief */}
			<div className="flex flex-col">
				<span className="font-mono text-[8px] text-text/20 tracking-[0.2em] uppercase mb-2">
					Regional Brief
				</span>
				{briefText ? (
					<p className="font-mono text-[10px] text-text/40 leading-[1.6]">
						{briefText}
						{streaming && (
							<span className="inline-block w-[3px] h-3 bg-accent-cyan/40 animate-pulse ml-0.5 align-middle rounded-full" />
						)}
					</p>
				) : streaming ? (
					<p className="font-mono text-[10px] text-text/20 animate-pulse">
						Analyzing region...
					</p>
				) : null}
			</div>
		</div>
	);
}
