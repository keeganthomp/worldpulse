"use client";

import { useMarketStore } from "@/stores/marketStore";
import { useWhatIfEngine } from "@/lib/hooks/useWhatIfEngine";

const CATEGORY_COLORS: Record<string, string> = {
	geopolitical: "#EF4444",
	economic: "#F59E0B",
	tech: "#3B82F6",
	crypto: "#8B5CF6",
};

export function MarketFeed() {
	const topMarkets = useMarketStore((s) => s.topMarkets);
	const loading = useMarketStore((s) => s.loading);
	const whatIfActive = useMarketStore((s) => s.whatIfActive);
	const whatIfOverrides = useMarketStore((s) => s.whatIfOverrides);
	const setWhatIfActive = useMarketStore((s) => s.setWhatIfActive);
	const setWhatIfOverride = useMarketStore((s) => s.setWhatIfOverride);

	useWhatIfEngine();

	if (loading) return null;

	return (
		<div className="flex flex-col w-full lg:w-64 max-h-[50dvh] lg:max-h-[65vh]">
			<div className="flex items-center justify-between mb-3 shrink-0">
				<span className="font-mono text-[8px] text-text/20 tracking-[0.2em] uppercase">
					Signal Feed
				</span>
				<button
					type="button"
					onClick={() => setWhatIfActive(!whatIfActive)}
					className={`pointer-events-auto font-mono text-[10px] tracking-wider uppercase px-3 py-1 rounded-md border transition-all ${
						whatIfActive
							? "border-accent-cyan/60 text-accent-cyan bg-accent-cyan/15 shadow-[0_0_20px_rgba(6,182,212,0.2),inset_0_0_8px_rgba(6,182,212,0.1)]"
							: "border-white/15 text-text/50 hover:text-accent-cyan hover:border-accent-cyan/40 hover:bg-accent-cyan/5 hover:shadow-[0_0_12px_rgba(6,182,212,0.1)]"
					}`}
				>
					{whatIfActive ? "✕ Exit Sim" : "⚡ What If"}
				</button>
			</div>
			<div className="flex flex-col overflow-y-auto scrollbar-none">
				{topMarkets.map((market, i) => {
					const override = whatIfOverrides.get(market.id);
					const displayProb = override ?? market.probability;
					const hasOverride = override !== undefined;
					const delta = hasOverride ? (override - market.probability) * 100 : 0;

					return (
						<div
							key={market.id}
							className="group flex flex-col py-2"
							style={{
								borderTop: i === 0 ? "none" : "1px solid rgba(255,255,255,0.04)",
							}}
						>
							<div className="flex items-start gap-2.5">
								<div
									className="w-[3px] h-full min-h-[20px] rounded-full shrink-0 mt-0.5"
									style={{
										backgroundColor: CATEGORY_COLORS[market.category],
										opacity: whatIfActive && hasOverride ? 0.8 : 0.4,
									}}
								/>
								<div className="flex-1 min-w-0">
									<a
										href={`https://polymarket.com/event/${market.eventSlug}`}
										target="_blank"
										rel="noopener noreferrer"
										className="text-[11px] text-text/50 leading-snug line-clamp-2 group-hover:text-text/70 transition-colors cursor-pointer block"
									>
										{market.question}
									</a>
								</div>
								<div className="flex items-center gap-1.5 shrink-0 mt-[1px]">
									{whatIfActive && hasOverride ? (
										<>
											<span className="font-mono text-[9px] text-text/15 tabular-nums line-through">
												{(market.probability * 100).toFixed(0)}%
											</span>
											<span className="font-mono text-[10px] text-accent-cyan tabular-nums">
												{(displayProb * 100).toFixed(0)}%
											</span>
											<span
												className="font-mono text-[8px] tabular-nums"
												style={{
													color: delta > 0 ? "#10B981" : "#EF4444",
												}}
											>
												{delta > 0 ? "+" : ""}
												{delta.toFixed(0)}
											</span>
										</>
									) : (
										<span className="font-mono text-[10px] text-text/25 tabular-nums">
											{(displayProb * 100).toFixed(0)}%
										</span>
									)}
								</div>
							</div>
							{whatIfActive && (
								<div className="mt-1.5 ml-[15px]">
									<input
										type="range"
										min={0}
										max={100}
										value={Math.round(displayProb * 100)}
										onChange={(e) => setWhatIfOverride(market.id, Number(e.target.value) / 100)}
										className="w-full h-1 appearance-none rounded-full cursor-pointer
											[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent-cyan [&::-webkit-slider-thumb]:shadow-[0_0_6px_rgba(6,182,212,0.4)]
											[&::-moz-range-thumb]:w-2.5 [&::-moz-range-thumb]:h-2.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-accent-cyan [&::-moz-range-thumb]:border-0"
										style={{
											background: `linear-gradient(to right, rgba(6,182,212,0.4) ${displayProb * 100}%, rgba(255,255,255,0.06) ${displayProb * 100}%)`,
										}}
									/>
								</div>
							)}
						</div>
					);
				})}
			</div>
		</div>
	);
}
