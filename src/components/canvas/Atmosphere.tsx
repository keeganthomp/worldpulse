"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, BackSide, Color } from "three";
import type * as THREE from "three";
import { usePulseStore } from "@/stores/pulseStore";

export default function Atmosphere() {
	const innerRef = useRef<THREE.MeshBasicMaterial>(null);
	const outerRef = useRef<THREE.MeshBasicMaterial>(null);
	const currentColor = useRef(new Color("#06B6D4"));

	const pulse = usePulseStore((s) => s.pulse);

	useFrame((_state, delta) => {
		if (!pulse) return;
		const target = new Color(pulse.color);
		currentColor.current.lerp(target, delta * 2);

		if (innerRef.current) {
			innerRef.current.color.copy(currentColor.current);
		}
		if (outerRef.current) {
			outerRef.current.color.copy(currentColor.current);
		}
	});

	return (
		<group>
			<mesh scale={1.15}>
				<sphereGeometry args={[1, 64, 64]} />
				<meshBasicMaterial
					ref={innerRef}
					color="#06B6D4"
					side={BackSide}
					transparent
					opacity={0.08}
					blending={AdditiveBlending}
					depthWrite={false}
				/>
			</mesh>
			<mesh scale={1.25}>
				<sphereGeometry args={[1, 64, 64]} />
				<meshBasicMaterial
					ref={outerRef}
					color="#06B6D4"
					side={BackSide}
					transparent
					opacity={0.03}
					blending={AdditiveBlending}
					depthWrite={false}
				/>
			</mesh>
		</group>
	);
}
