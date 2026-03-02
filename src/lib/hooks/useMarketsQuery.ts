"use client";

import { useQuery } from "@tanstack/react-query";
import type { CategorizedMarket } from "@/types/market";
import { useMarketStore } from "@/stores/marketStore";
import { useEffect } from "react";

async function fetchMarkets(): Promise<CategorizedMarket[]> {
	const res = await fetch("/api/markets");
	if (!res.ok) throw new Error("Failed to fetch markets");
	const data = await res.json();
	return data.markets;
}

export function useMarketsQuery() {
	const setMarkets = useMarketStore((s) => s.setMarkets);
	const setError = useMarketStore((s) => s.setError);

	const query = useQuery({
		queryKey: ["markets"],
		queryFn: fetchMarkets,
		refetchInterval: 60_000,
		staleTime: 30_000,
	});

	useEffect(() => {
		if (query.data) setMarkets(query.data);
		if (query.error) setError(query.error.message);
	}, [query.data, query.error, setMarkets, setError]);

	return query;
}
