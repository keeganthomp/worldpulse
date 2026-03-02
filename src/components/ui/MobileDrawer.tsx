"use client";

import { useState } from "react";
import { CategoryBars } from "./CategoryBars";
import { AIAnalysis } from "./AIAnalysis";
import { MarketFeed } from "./MarketFeed";

type Tab = "brief" | "markets";

export function MobileDrawer() {
	const [tab, setTab] = useState<Tab>("brief");
	const [expanded, setExpanded] = useState(false);

	return (
		<div
			className="fixed inset-x-0 z-20 flex flex-col rounded-t-2xl border-t border-white/10 bg-bg/95 backdrop-blur-xl transition-[bottom] duration-300 ease-out lg:hidden"
			style={{
				height: "70dvh",
				bottom: expanded ? "0" : "-38dvh",
			}}
		>
			{/* Drag handle — tappable area */}
			<button
				type="button"
				onClick={() => setExpanded((e) => !e)}
				className="flex w-full flex-col items-center gap-1 pb-2 pt-3"
			>
				<div className="h-1 w-10 rounded-full bg-white/25" />
				<span className="font-mono text-[8px] tracking-widest text-text-muted uppercase">
					{expanded ? "Collapse" : "Expand"}
				</span>
			</button>

			{/* Category bars — always visible in collapsed peek */}
			<div className="shrink-0 px-4 pb-2">
				<CategoryBars />
			</div>

			{/* Tab switcher */}
			<div className="flex shrink-0 border-b border-white/5 px-4">
				<button
					type="button"
					onClick={() => setTab("brief")}
					className={`px-3 py-1.5 font-mono text-[10px] tracking-widest uppercase transition-colors ${
						tab === "brief" ? "border-b border-accent-cyan text-accent-cyan" : "text-text-muted"
					}`}
				>
					Brief
				</button>
				<button
					type="button"
					onClick={() => setTab("markets")}
					className={`px-3 py-1.5 font-mono text-[10px] tracking-widest uppercase transition-colors ${
						tab === "markets" ? "border-b border-accent-cyan text-accent-cyan" : "text-text-muted"
					}`}
				>
					Markets
				</button>
			</div>

			{/* Tab content — scrollable */}
			<div className="flex-1 overflow-y-auto overscroll-contain p-4">
				{tab === "brief" ? <AIAnalysis /> : <MarketFeed />}
			</div>
		</div>
	);
}
