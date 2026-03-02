import { create } from "zustand";
import type { CategorizedMarket, MarketsByCategory } from "@/types/market";

interface MarketState {
	markets: CategorizedMarket[];
	byCategory: MarketsByCategory;
	topMarkets: CategorizedMarket[];
	loading: boolean;
	error: string | null;
	whatIfActive: boolean;
	whatIfOverrides: Map<string, number>;
	setMarkets: (markets: CategorizedMarket[]) => void;
	setLoading: (loading: boolean) => void;
	setError: (error: string | null) => void;
	setWhatIfActive: (active: boolean) => void;
	setWhatIfOverride: (id: string, probability: number) => void;
	clearWhatIf: () => void;
	getEffectiveMarkets: () => CategorizedMarket[];
}

export const useMarketStore = create<MarketState>((set, get) => ({
	markets: [],
	byCategory: {
		geopolitical: [],
		economic: [],
		tech: [],
		crypto: [],
		culture: [],
	},
	topMarkets: [],
	loading: true,
	error: null,
	whatIfActive: false,
	whatIfOverrides: new Map(),
	setMarkets: (markets) => {
		const byCategory: MarketsByCategory = {
			geopolitical: [],
			economic: [],
			tech: [],
			crypto: [],
			culture: [],
		};
		for (const m of markets) {
			byCategory[m.category].push(m);
		}
		const topMarkets = [...markets]
			.filter((m) => m.category !== "culture")
			.sort((a, b) => b.weight * b.volume24hr - a.weight * a.volume24hr)
			.slice(0, 10);
		set({ markets, byCategory, topMarkets, loading: false, error: null });
	},
	setLoading: (loading) => set({ loading }),
	setError: (error) => set({ error, loading: false }),
	setWhatIfActive: (active) => {
		if (!active) {
			set({ whatIfActive: false, whatIfOverrides: new Map() });
		} else {
			set({ whatIfActive: true });
		}
	},
	setWhatIfOverride: (id, probability) => {
		const overrides = new Map(get().whatIfOverrides);
		overrides.set(id, probability);
		set({ whatIfOverrides: overrides });
	},
	clearWhatIf: () => set({ whatIfActive: false, whatIfOverrides: new Map() }),
	getEffectiveMarkets: () => {
		const { markets, whatIfOverrides } = get();
		if (whatIfOverrides.size === 0) return markets;
		return markets.map((m) => {
			const override = whatIfOverrides.get(m.id);
			if (override === undefined) return m;
			return { ...m, probability: override };
		});
	},
}));
