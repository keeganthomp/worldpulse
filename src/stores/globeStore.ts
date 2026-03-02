import { create } from "zustand";

export type QualityLevel = "high" | "medium" | "low";

export interface FocusedRegion {
	name: string;
	category: string;
	lat: number;
	lon: number;
}

interface GlobeState {
	quality: QualityLevel;
	hoveredHotspot: string | null;
	autoRotate: boolean;
	cameraDistance: number;
	focusedRegion: FocusedRegion | null;
	setQuality: (quality: QualityLevel) => void;
	setHoveredHotspot: (id: string | null) => void;
	setAutoRotate: (autoRotate: boolean) => void;
	setCameraDistance: (distance: number) => void;
	setFocusedRegion: (region: FocusedRegion | null) => void;
}

export const useGlobeStore = create<GlobeState>((set) => ({
	quality: "high",
	hoveredHotspot: null,
	autoRotate: true,
	cameraDistance: 3.5,
	focusedRegion: null,
	setQuality: (quality) => set({ quality }),
	setHoveredHotspot: (hoveredHotspot) => set({ hoveredHotspot }),
	setAutoRotate: (autoRotate) => set({ autoRotate }),
	setCameraDistance: (cameraDistance) => set({ cameraDistance }),
	setFocusedRegion: (focusedRegion) => set({ focusedRegion }),
}));
