"use client";

import { useQuery } from "@tanstack/react-query";
import type { PulseScore } from "@/types/pulse";
import { usePulseStore } from "@/stores/pulseStore";
import { useMarketStore } from "@/stores/marketStore";
import { useEffect } from "react";

async function fetchPulse(): Promise<PulseScore> {
	const res = await fetch("/api/pulse");
	if (!res.ok) throw new Error("Failed to fetch pulse");
	return res.json();
}

export function usePulseQuery() {
	const setPulse = usePulseStore((s) => s.setPulse);
	const setError = usePulseStore((s) => s.setError);
	const whatIfActive = useMarketStore((s) => s.whatIfActive);

	const query = useQuery({
		queryKey: ["pulse"],
		queryFn: fetchPulse,
		refetchInterval: 30_000,
		staleTime: 15_000,
	});

	useEffect(() => {
		if (whatIfActive) return;
		if (query.data) setPulse(query.data);
		if (query.error) setError(query.error.message);
	}, [query.data, query.error, setPulse, setError, whatIfActive]);

	return query;
}
