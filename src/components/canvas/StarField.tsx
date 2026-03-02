"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";

const STAR_COUNT = 1500;
const SPHERE_RADIUS = 50;

export default function StarField() {
	const pointsRef = useRef<THREE.Points>(null);

	const { positions, sizes } = useMemo(() => {
		const pos = new Float32Array(STAR_COUNT * 3);
		const sz = new Float32Array(STAR_COUNT);

		for (let i = 0; i < STAR_COUNT; i++) {
			// Random point on sphere surface
			const theta = Math.random() * Math.PI * 2;
			const phi = Math.acos(2 * Math.random() - 1);

			const x = SPHERE_RADIUS * Math.sin(phi) * Math.cos(theta);
			const y = SPHERE_RADIUS * Math.sin(phi) * Math.sin(theta);
			const z = SPHERE_RADIUS * Math.cos(phi);

			pos[i * 3] = x;
			pos[i * 3 + 1] = y;
			pos[i * 3 + 2] = z;

			// Random base size for variation
			sz[i] = 0.3 + Math.random() * 0.7;
		}

		return { positions: pos, sizes: sz };
	}, []);

	// Store base sizes and phase offsets for twinkle animation
	const baseSizes = useMemo(() => sizes.slice(), [sizes]);
	const phases = useMemo(() => {
		const p = new Float32Array(STAR_COUNT);
		for (let i = 0; i < STAR_COUNT; i++) {
			p[i] = Math.random() * Math.PI * 2;
		}
		return p;
	}, []);

	useFrame(({ clock }) => {
		if (!pointsRef.current) return;

		const geometry = pointsRef.current.geometry;
		const sizeAttr = geometry.getAttribute("size");
		if (!sizeAttr) return;

		const t = clock.getElapsedTime();

		for (let i = 0; i < STAR_COUNT; i++) {
			// Subtle twinkle: modulate size with sin wave
			const twinkle = 0.7 + 0.3 * Math.sin(t * (0.5 + phases[i] * 0.3) + phases[i]);
			(sizeAttr.array as Float32Array)[i] = baseSizes[i] * twinkle;
		}

		sizeAttr.needsUpdate = true;
	});

	return (
		<points ref={pointsRef}>
			<bufferGeometry>
				<bufferAttribute attach="attributes-position" args={[positions, 3]} />
				<bufferAttribute attach="attributes-size" args={[sizes, 1]} />
			</bufferGeometry>
			<pointsMaterial
				size={0.15}
				sizeAttenuation
				color="#ffffff"
				transparent
				opacity={0.8}
				depthWrite={false}
			/>
		</points>
	);
}
