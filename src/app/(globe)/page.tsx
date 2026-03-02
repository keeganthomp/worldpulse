import type { Metadata } from "next";
import SceneLoader from "@/components/canvas/SceneLoader";
import { DataInitializer } from "@/components/ui/DataInitializer";
import { PulseScore } from "@/components/ui/PulseScore";
import { MarketFeed } from "@/components/ui/MarketFeed";
import { LiveIndicator } from "@/components/ui/LiveIndicator";
import { AIAnalysis } from "@/components/ui/AIAnalysis";
import { ShareModal } from "@/components/ui/ShareModal";
import { ShareButton } from "@/components/ui/ShareButton";
import { AboutModal } from "@/components/ui/AboutModal";
import { AboutButton } from "@/components/ui/AboutButton";
import { MobileDrawer } from "@/components/ui/MobileDrawer";
import { RegionPanel } from "@/components/ui/RegionPanel";

export async function generateMetadata(): Promise<Metadata> {
	const baseUrl = process.env.NEXT_PUBLIC_URL || "http://localhost:3000";
	return {
		openGraph: {
			images: [`${baseUrl}/api/og?score=42&level=ELEVATED`],
		},
		twitter: {
			card: "summary_large_image",
			images: [`${baseUrl}/api/og?score=42&level=ELEVATED`],
		},
	};
}

export default function GlobePage() {
	return (
		<main className="relative h-[100dvh] w-screen overflow-hidden bg-bg">
			<DataInitializer />

			{/* 3D Globe Scene */}
			<div className="absolute inset-0 z-0">
				<SceneLoader />
			</div>

			{/* Top Left — Live indicator + Intelligence Brief */}
			<div className="pointer-events-none absolute left-4 top-3 z-10 hidden flex-col gap-3 lg:left-6 lg:top-6 lg:flex">
				<LiveIndicator />
				<div className="pointer-events-auto">
					<AIAnalysis />
				</div>
			</div>
			<div className="pointer-events-none absolute left-4 top-3 z-10 lg:left-6 lg:top-6 lg:hidden">
				<LiveIndicator />
			</div>

			{/* Top Right — Info + Share buttons */}
			<div className="absolute right-4 top-3 z-10 flex gap-2 lg:right-6 lg:top-6">
				<AboutButton />
				<ShareButton />
			</div>

			{/* Center — Pulse Score */}
			<div className="pointer-events-none absolute inset-x-0 top-12 z-10 flex justify-center lg:inset-0 lg:top-0 lg:items-center">
				<PulseScore />
			</div>

			{/* ===== Desktop-only panels (lg+) ===== */}

			{/* Left Panel — Region Panel */}
			<div className="pointer-events-none absolute bottom-6 left-6 z-10 hidden lg:block">
				<div className="pointer-events-auto">
					<RegionPanel />
				</div>
			</div>

			{/* Right Panel — Market Feed */}
			<div className="pointer-events-auto absolute bottom-16 right-6 top-16 z-10 hidden items-center lg:flex">
				<MarketFeed />
			</div>

			{/* ===== Mobile bottom sheet (<lg) ===== */}
			<MobileDrawer />

			<ShareModal />
			<AboutModal />
		</main>
	);
}
