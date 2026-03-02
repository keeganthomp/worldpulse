"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Color } from "three";
import type * as THREE from "three";
import { usePulseStore } from "@/stores/pulseStore";

const DOT_COUNT = 4000;
const GLOBE_RADIUS = 1;

function fibonacciSphere(count: number, radius: number): Float32Array {
	const positions = new Float32Array(count * 3);
	const goldenRatio = (1 + Math.sqrt(5)) / 2;

	for (let i = 0; i < count; i++) {
		const theta = (2 * Math.PI * i) / goldenRatio;
		const phi = Math.acos(1 - (2 * (i + 0.5)) / count);

		positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
		positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
		positions[i * 3 + 2] = radius * Math.cos(phi);
	}

	return positions;
}

export default function Globe() {
	const groupRef = useRef<THREE.Group>(null);
	const wireRef = useRef<THREE.MeshBasicMaterial>(null);
	const dotRef = useRef<THREE.PointsMaterial>(null);
	const currentColor = useRef(new Color("#06B6D4"));
	const currentScore = useRef(0);

	const dotPositions = useMemo(() => fibonacciSphere(DOT_COUNT, GLOBE_RADIUS * 1.005), []);

	const pulse = usePulseStore((s) => s.pulse);

	useFrame((_state, delta) => {
		if (!groupRef.current) return;
		groupRef.current.rotation.y += delta * 0.05;

		if (pulse) {
			// Smooth score lerp
			currentScore.current += (pulse.score - currentScore.current) * delta * 2;
			// Smooth color lerp
			const target = new Color(pulse.color);
			currentColor.current.lerp(target, delta * 2);

			// Update wireframe and dot colors
			if (wireRef.current) {
				wireRef.current.color.copy(currentColor.current);
				wireRef.current.opacity = 0.04 + (currentScore.current / 100) * 0.08;
			}
			if (dotRef.current) {
				dotRef.current.color.copy(currentColor.current);
				dotRef.current.opacity = 0.3 + (currentScore.current / 100) * 0.5;
				dotRef.current.size = 0.006 + (currentScore.current / 100) * 0.006;
			}
		}
	});

	return (
		<group ref={groupRef}>
			{/* Inner solid dark sphere */}
			<mesh>
				<sphereGeometry args={[0.98, 64, 64]} />
				<meshBasicMaterial color="#050510" transparent opacity={0.95} />
			</mesh>

			{/* Wireframe shell */}
			<mesh>
				<icosahedronGeometry args={[GLOBE_RADIUS, 2]} />
				<meshBasicMaterial ref={wireRef} color="#06B6D4" wireframe transparent opacity={0.06} />
			</mesh>

			{/* Surface dots */}
			<points>
				<bufferGeometry>
					<bufferAttribute attach="attributes-position" args={[dotPositions, 3]} />
				</bufferGeometry>
				<pointsMaterial
					ref={dotRef}
					size={0.008}
					sizeAttenuation
					color="#06B6D4"
					transparent
					opacity={0.5}
					depthWrite={false}
				/>
			</points>
		</group>
	);
}
