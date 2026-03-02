"use client";

import { useEffect, useRef } from "react";
import { usePulseStore } from "@/stores/pulseStore";

export function PulseScore() {
	const pulse = usePulseStore((s) => s.pulse);
	const simulating = usePulseStore((s) => s.simulating);
	const realPulse = usePulseStore((s) => s.realPulse);
	const displayRef = useRef<HTMLSpanElement>(null);
	const currentRef = useRef(0);

	const scoreDelta = simulating && realPulse ? pulse!.score - realPulse.score : 0;

	useEffect(() => {
		if (!pulse || !displayRef.current) return;
		const target = pulse.score;
		const start = currentRef.current;
		const startTime = performance.now();
		const duration = simulating ? 150 : 800;

		function animate(now: number) {
			const elapsed = now - startTime;
			const progress = Math.min(elapsed / duration, 1);
			const eased = 1 - (1 - progress) ** 3;
			const value = start + (target - start) * eased;
			currentRef.current = value;
			if (displayRef.current) {
				displayRef.current.textContent = Math.round(value).toString();
			}
			if (progress < 1) requestAnimationFrame(animate);
		}
		requestAnimationFrame(animate);
	}, [pulse?.score]);

	if (!pulse) {
		return (
			<div className="flex flex-col items-center gap-2">
				<div className="h-24 w-32 animate-pulse rounded bg-white/5" />
			</div>
		);
	}

	return (
		<div className="flex flex-col items-center gap-1">
			{simulating && (
				<span className="font-mono text-[9px] tracking-[0.3em] uppercase text-accent-cyan animate-pulse">
					Simulation
				</span>
			)}
			<span
				ref={displayRef}
				className="font-sans text-[4.5rem] font-bold leading-none tracking-tighter tabular-nums lg:text-[7rem]"
				style={{
					color: pulse.color,
					textShadow: simulating
						? `0 0 60px ${pulse.color}40, 0 0 120px ${pulse.color}20, 0 0 2px rgba(6,182,212,0.3)`
						: `0 0 60px ${pulse.color}40, 0 0 120px ${pulse.color}20`,
				}}
			>
				{Math.round(pulse.score)}
			</span>
			<div className="flex items-center gap-2">
				<span
					className="font-mono text-[10px] tracking-[0.3em] uppercase lg:text-xs"
					style={{ color: pulse.color }}
				>
					{pulse.level.replace("_", " ")}
				</span>
				{simulating && scoreDelta !== 0 && (
					<span
						className="font-mono text-[10px] tabular-nums lg:text-xs"
						style={{
							color: scoreDelta > 0 ? "#EF4444" : "#10B981",
						}}
					>
						{scoreDelta > 0 ? "+" : ""}
						{Math.round(scoreDelta)}
					</span>
				)}
			</div>
			<span className="font-mono text-[8px] text-text-muted lg:text-[10px]">
				GLOBAL TENSION INDEX
			</span>
		</div>
	);
}
