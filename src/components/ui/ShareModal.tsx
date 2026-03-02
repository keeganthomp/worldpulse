"use client";

import { useCallback, useState } from "react";
import { useUIStore } from "@/stores/uiStore";
import { usePulseStore } from "@/stores/pulseStore";
import { captureCanvas, captureAndDownload } from "@/lib/utils/screenshot";

export function ShareModal() {
	const show = useUIStore((s) => s.showShareModal);
	const setShow = useUIStore((s) => s.setShowShareModal);
	const pulse = usePulseStore((s) => s.pulse);
	const [copied, setCopied] = useState(false);

	const shareUrl =
		typeof window !== "undefined"
			? `${window.location.origin}?score=${Math.round(pulse?.score ?? 0)}`
			: "";

	const handleCopyLink = useCallback(async () => {
		await navigator.clipboard.writeText(shareUrl);
		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
	}, [shareUrl]);

	const handleShareX = useCallback(() => {
		const text = `Global Tension Index: ${Math.round(pulse?.score ?? 0)}/100 — ${pulse?.level?.replace("_", " ") ?? ""}`;
		const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`;
		window.open(url, "_blank");
	}, [pulse, shareUrl]);

	const handleDownload = useCallback(() => {
		captureAndDownload();
	}, []);

	if (!show) return null;

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center">
			<div
				className="absolute inset-0 bg-black/60 backdrop-blur-sm"
				onClick={() => setShow(false)}
				onKeyDown={(e) => e.key === "Escape" && setShow(false)}
			/>
			<div className="relative z-10 w-80 rounded-lg bg-bg border border-white/10 p-6">
				<h2 className="font-sans text-lg font-bold text-text mb-4">Share</h2>

				<div className="flex flex-col gap-3">
					<button
						type="button"
						onClick={handleCopyLink}
						className="w-full rounded-md bg-white/5 px-4 py-2.5 font-mono text-xs text-text hover:bg-white/10 transition-colors"
					>
						{copied ? "Copied!" : "Copy Link"}
					</button>
					<button
						type="button"
						onClick={handleShareX}
						className="w-full rounded-md bg-white/5 px-4 py-2.5 font-mono text-xs text-text hover:bg-white/10 transition-colors"
					>
						Share to X
					</button>
					<button
						type="button"
						onClick={handleDownload}
						className="w-full rounded-md bg-white/5 px-4 py-2.5 font-mono text-xs text-text hover:bg-white/10 transition-colors"
					>
						Download PNG
					</button>
				</div>

				<button
					type="button"
					onClick={() => setShow(false)}
					className="mt-4 w-full font-mono text-[10px] text-text-muted hover:text-text transition-colors"
				>
					Close
				</button>
			</div>
		</div>
	);
}
