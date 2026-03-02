"use client";

import { useMarketStore } from "@/stores/marketStore";

export function LiveIndicator() {
	const marketCount = useMarketStore((s) => s.markets.length);

	return (
		<div className="flex items-center gap-2">
			<span className="relative flex h-2 w-2">
				<span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
				<span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
			</span>
			<span className="font-mono text-[10px] tracking-widest text-text-muted uppercase">Live</span>
			{marketCount > 0 && (
				<span className="font-mono text-[10px] text-text-muted tabular-nums">
					{marketCount} markets
				</span>
			)}
		</div>
	);
}
