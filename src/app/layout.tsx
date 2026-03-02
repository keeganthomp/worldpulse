import type { Metadata } from "next";
import { Syne, JetBrains_Mono } from "next/font/google";
import { Providers } from "@/components/shared/Providers";
import "./globals.css";

const syne = Syne({
	subsets: ["latin"],
	variable: "--font-sans",
	display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
	subsets: ["latin"],
	variable: "--font-mono",
	display: "swap",
});

export const metadata: Metadata = {
	title: "WORLDPULSE — Global Tension Index",
	description:
		"Real-time geopolitical intelligence. Prediction markets visualized as a living globe.",
	metadataBase: new URL(process.env.NEXT_PUBLIC_URL || "http://localhost:3000"),
};

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html lang="en" className={`dark ${syne.variable} ${jetbrainsMono.variable}`}>
			<body className="bg-bg text-text antialiased">
				<Providers>{children}</Providers>
			</body>
		</html>
	);
}
