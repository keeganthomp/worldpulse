"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { usePulseStore } from "@/stores/pulseStore";
import { useMarketStore } from "@/stores/marketStore";

export function AIAnalysis() {
	const pulse = usePulseStore((s) => s.pulse);
	const topMarkets = useMarketStore((s) => s.topMarkets);
	const [text, setText] = useState("");
	const [streaming, setStreaming] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const abortRef = useRef<AbortController | null>(null);
	const hasAutoFetched = useRef(false);

	const fetchAnalysis = useCallback(async () => {
		if (!pulse || streaming) return;

		abortRef.current?.abort();
		const controller = new AbortController();
		abortRef.current = controller;

		setStreaming(true);
		setError(null);
		setText("");

		try {
			const res = await fetch("/api/analysis", {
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
					topMarkets: topMarkets.slice(0, 6).map((m) => ({
						question: m.question,
						probability: m.probability,
						category: m.category,
					})),
				}),
				signal: controller.signal,
			});

			if (!res.ok) throw new Error("Analysis failed");

			const reader = res.body?.getReader();
			if (!reader) throw new Error("No stream");

			const decoder = new TextDecoder();
			let buffer = "";

			while (true) {
				const { done, value } = await reader.read();
				if (done) break;
				buffer += decoder.decode(value, { stream: true });
				setText(buffer);
			}
		} catch (err) {
			if (err instanceof Error && err.name !== "AbortError") {
				setError(err.message);
			}
		} finally {
			setStreaming(false);
		}
	}, [pulse, topMarkets, streaming]);

	useEffect(() => {
		if (pulse && !hasAutoFetched.current) {
			hasAutoFetched.current = true;
			fetchAnalysis();
		}
	}, [pulse, fetchAnalysis]);

	return (
		<div className="w-80 rounded-lg bg-bg/80 backdrop-blur-sm px-4 py-3 ring-1 ring-white/[0.06]">
			<div className="flex items-center justify-between mb-2">
				<span className="font-mono text-[9px] text-text-muted/60 tracking-[0.2em] uppercase">
					Intelligence Brief
				</span>
				<button
					type="button"
					onClick={fetchAnalysis}
					disabled={streaming || !pulse}
					className="pointer-events-auto font-mono text-[9px] text-text-muted/40 hover:text-text-muted transition-colors disabled:opacity-30"
				>
					{streaming ? "Analyzing..." : "Refresh"}
				</button>
			</div>
			<div className="max-h-28 overflow-y-auto scrollbar-none">
				{error ? (
					<p className="font-mono text-[11px] text-geo/70">{error}</p>
				) : text ? (
					<p className="font-mono text-[11px] text-text/70 leading-[1.7]">
						{text}
						{streaming && (
							<span className="inline-block w-[3px] h-3 bg-accent-cyan/50 animate-pulse ml-0.5 align-middle rounded-full" />
						)}
					</p>
				) : (
					<p className="font-mono text-[11px] text-text-muted/40 animate-pulse">Awaiting data...</p>
				)}
			</div>
		</div>
	);
}
