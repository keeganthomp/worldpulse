"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { usePulseStore } from "@/stores/pulseStore";
import { Color } from "three";

export function useGlobeUniforms() {
	const pulse = usePulseStore((s) => s.pulse);
	const scoreRef = useRef(0);
	const colorRef = useRef(new Color("#06B6D4"));

	useFrame((_state, delta) => {
		if (!pulse) return;
		// Smooth lerp toward target score
		scoreRef.current += (pulse.score - scoreRef.current) * delta * 2;
		// Smooth color transition
		const targetColor = new Color(pulse.color);
		colorRef.current.lerp(targetColor, delta * 2);
	});

	return {
		score: scoreRef,
		color: colorRef,
	};
}
