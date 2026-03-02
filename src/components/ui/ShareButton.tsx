"use client";

import { useUIStore } from "@/stores/uiStore";

export function ShareButton() {
	const setShowShareModal = useUIStore((s) => s.setShowShareModal);

	return (
		<button
			type="button"
			onClick={() => setShowShareModal(true)}
			className="rounded-md border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-[10px] tracking-widest text-text-muted uppercase hover:bg-white/10 hover:text-text transition-colors"
		>
			Share
		</button>
	);
}
