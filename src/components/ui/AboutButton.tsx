"use client";

import { useUIStore } from "@/stores/uiStore";

export function AboutButton() {
	const setShowAboutModal = useUIStore((s) => s.setShowAboutModal);

	return (
		<button
			type="button"
			onClick={() => setShowAboutModal(true)}
			className="rounded-md border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-[10px] tracking-widest text-text-muted uppercase hover:bg-white/10 hover:text-text transition-colors"
		>
			Info
		</button>
	);
}
