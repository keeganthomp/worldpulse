import { ImageResponse } from "next/og";

export const runtime = "edge";

export async function GET(request: Request) {
	const { searchParams } = new URL(request.url);
	const score = Number(searchParams.get("score") ?? "42");
	const level = searchParams.get("level") ?? "ELEVATED";

	// Score-based color
	const hue = 200 - score * 2; // 200 (cyan) → 0 (red)
	const color = `hsl(${Math.max(hue, 0)}, 85%, 55%)`;

	return new ImageResponse(
		<div
			style={{
				width: "100%",
				height: "100%",
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				justifyContent: "center",
				background: "linear-gradient(135deg, #030305 0%, #0a0a15 50%, #030305 100%)",
				fontFamily: "sans-serif",
			}}
		>
			{/* Glow circle */}
			<div
				style={{
					position: "absolute",
					width: 400,
					height: 400,
					borderRadius: "50%",
					background: `radial-gradient(circle, ${color}20 0%, transparent 70%)`,
					display: "flex",
				}}
			/>

			{/* Score */}
			<div
				style={{
					fontSize: 180,
					fontWeight: 900,
					color: color,
					lineHeight: 1,
					display: "flex",
					letterSpacing: "-8px",
				}}
			>
				{score}
			</div>

			{/* Level */}
			<div
				style={{
					fontSize: 24,
					fontWeight: 600,
					color: color,
					letterSpacing: "8px",
					marginTop: 8,
					display: "flex",
					textTransform: "uppercase" as const,
				}}
			>
				{level.replace("_", " ")}
			</div>

			{/* Label */}
			<div
				style={{
					fontSize: 14,
					color: "#737373",
					letterSpacing: "4px",
					marginTop: 16,
					display: "flex",
					textTransform: "uppercase" as const,
				}}
			>
				Global Tension Index
			</div>

			{/* Branding */}
			<div
				style={{
					position: "absolute",
					bottom: 40,
					fontSize: 28,
					fontWeight: 800,
					color: "#E5E5E5",
					letterSpacing: "6px",
					display: "flex",
				}}
			>
				WORLDPULSE
			</div>
		</div>,
		{ width: 1200, height: 630 },
	);
}
