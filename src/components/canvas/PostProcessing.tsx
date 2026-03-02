"use client";

import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { usePulseStore } from "@/stores/pulseStore";

export default function PostProcessing() {
	const score = usePulseStore((s) => s.pulse?.score ?? 0);

	// Bloom intensity scales with tension
	const bloomIntensity = 0.3 + (score / 100) * 0.7;

	return (
		<EffectComposer>
			<Bloom
				intensity={bloomIntensity}
				luminanceThreshold={0.2}
				luminanceSmoothing={0.9}
				mipmapBlur
			/>
			<Vignette eskil={false} offset={0.1} darkness={0.8} />
		</EffectComposer>
	);
}
