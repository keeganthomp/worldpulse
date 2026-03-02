"use client";

import { usePulseQuery } from "@/lib/hooks/usePulseQuery";
import { useMarketsQuery } from "@/lib/hooks/useMarketsQuery";

export function DataInitializer() {
	usePulseQuery();
	useMarketsQuery();
	return null;
}
