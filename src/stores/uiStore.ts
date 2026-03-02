import { create } from "zustand";

interface UIState {
	showMarketPanel: boolean;
	showAnalysis: boolean;
	showShareModal: boolean;
	showAboutModal: boolean;
	reducedMotion: boolean;
	toggleMarketPanel: () => void;
	toggleAnalysis: () => void;
	setShowShareModal: (show: boolean) => void;
	setShowAboutModal: (show: boolean) => void;
	setReducedMotion: (reduced: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
	showMarketPanel: true,
	showAnalysis: true,
	showShareModal: false,
	showAboutModal: false,
	reducedMotion: false,
	toggleMarketPanel: () => set((s) => ({ showMarketPanel: !s.showMarketPanel })),
	toggleAnalysis: () => set((s) => ({ showAnalysis: !s.showAnalysis })),
	setShowShareModal: (showShareModal) => set({ showShareModal }),
	setShowAboutModal: (showAboutModal) => set({ showAboutModal }),
	setReducedMotion: (reducedMotion) => set({ reducedMotion }),
}));
