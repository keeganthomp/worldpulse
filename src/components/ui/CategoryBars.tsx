"use client";

import { usePulseStore } from "@/stores/pulseStore";

const LABELS: Record<string, string> = {
	geopolitical: "GEO",
	economic: "ECON",
	tech: "TECH",
	crypto: "CRYPTO",
	culture: "CULT",
};

const EMPTY: never[] = [];

export function CategoryBars() {
	const categories = usePulseStore((s) => s.pulse?.categories ?? EMPTY);

	if (categories.length === 0) return null;

	return (
		<div className="flex flex-col gap-3">
			{categories
				.sort((a, b) => b.score - a.score)
				.map((cat) => (
					<div key={cat.category} className="flex items-center gap-2.5">
						<div
							className="w-[3px] h-3 rounded-full"
							style={{ backgroundColor: cat.color, opacity: 0.6 }}
						/>
						<span className="font-mono text-[9px] text-text/30 w-8 tracking-wider">
							{LABELS[cat.category]}
						</span>
						<span
							className="font-mono text-xs tabular-nums font-medium"
							style={{ color: cat.color, opacity: 0.7 }}
						>
							{Math.round(cat.score)}
						</span>
					</div>
				))}
		</div>
	);
}
