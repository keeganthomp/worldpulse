import { create } from "zustand";
import type { PulseScore } from "@/types/pulse";

interface PulseState {
	pulse: PulseScore | null;
	previousScore: number;
	realPulse: PulseScore | null;
	simulating: boolean;
	loading: boolean;
	error: string | null;
	setPulse: (pulse: PulseScore) => void;
	setSimulatedPulse: (pulse: PulseScore) => void;
	restoreRealPulse: () => void;
	setLoading: (loading: boolean) => void;
	setError: (error: string | null) => void;
}

export const usePulseStore = create<PulseState>((set, get) => ({
	pulse: null,
	previousScore: 0,
	realPulse: null,
	simulating: false,
	loading: true,
	error: null,
	setPulse: (pulse) =>
		set({
			pulse,
			previousScore: get().pulse?.score ?? pulse.score,
			loading: false,
			error: null,
		}),
	setSimulatedPulse: (pulse) => {
		const state = get();
		const realPulse = state.realPulse ?? state.pulse;
		set({
			pulse,
			realPulse,
			simulating: true,
			previousScore: state.pulse?.score ?? pulse.score,
			loading: false,
		});
	},
	restoreRealPulse: () => {
		const { realPulse } = get();
		if (realPulse) {
			set({
				pulse: realPulse,
				realPulse: null,
				simulating: false,
				previousScore: realPulse.score,
			});
		} else {
			set({ simulating: false });
		}
	},
	setLoading: (loading) => set({ loading }),
	setError: (error) => set({ error, loading: false }),
}));
