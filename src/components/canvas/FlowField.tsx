"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, Color } from "three";
import type * as THREE from "three";
import { usePulseStore } from "@/stores/pulseStore";
import { useGlobeStore } from "@/stores/globeStore";

export default function FlowField() {
	const pointsRef = useRef<THREE.Points>(null);
	const quality = useGlobeStore((s) => s.quality);
	const pulse = usePulseStore((s) => s.pulse);
	const currentColor = useRef(new Color("#06B6D4"));

	const count = quality === "high" ? 15000 : quality === "medium" ? 5000 : 2000;

	const { positions, velocities, lifetimes } = useMemo(() => {
		const pos = new Float32Array(count * 3);
		const vel = new Float32Array(count * 3);
		const life = new Float32Array(count);

		for (let i = 0; i < count; i++) {
			// Start particles on sphere surface
			const theta = Math.random() * Math.PI * 2;
			const phi = Math.acos(2 * Math.random() - 1);
			const r = 1.05 + Math.random() * 0.3;

			pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
			pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
			pos[i * 3 + 2] = r * Math.cos(phi);

			vel[i * 3] = (Math.random() - 0.5) * 0.01;
			vel[i * 3 + 1] = (Math.random() - 0.5) * 0.01;
			vel[i * 3 + 2] = (Math.random() - 0.5) * 0.01;

			life[i] = Math.random();
		}
		return { positions: pos, velocities: vel, lifetimes: life };
	}, [count]);

	useFrame(({ clock }, delta) => {
		if (!pointsRef.current) return;
		const posAttr = pointsRef.current.geometry.getAttribute("position");
		if (!posAttr) return;

		const score = pulse?.score ?? 0;
		const speed = 0.2 + (score / 100) * 0.8;
		const t = clock.getElapsedTime();

		if (pulse?.color) {
			const target = new Color(pulse.color);
			currentColor.current.lerp(target, delta * 2);
			const mat = pointsRef.current.material as THREE.PointsMaterial;
			mat.color.copy(currentColor.current);
			mat.opacity = 0.15 + (score / 100) * 0.35;
		}

		const arr = posAttr.array as Float32Array;
		for (let i = 0; i < count; i++) {
			lifetimes[i] -= delta * speed * 0.5;

			if (lifetimes[i] <= 0) {
				// Respawn on sphere surface
				const theta = Math.random() * Math.PI * 2;
				const phi = Math.acos(2 * Math.random() - 1);
				const r = 1.05 + Math.random() * 0.15;
				arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
				arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
				arr[i * 3 + 2] = r * Math.cos(phi);
				lifetimes[i] = 0.5 + Math.random() * 0.5;
				continue;
			}

			// Simple noise-like drift
			const noiseX = Math.sin(t * 0.3 + arr[i * 3] * 5) * 0.002 * speed;
			const noiseY = Math.cos(t * 0.4 + arr[i * 3 + 1] * 5) * 0.002 * speed;
			const noiseZ = Math.sin(t * 0.35 + arr[i * 3 + 2] * 5) * 0.002 * speed;

			arr[i * 3] += (velocities[i * 3] + noiseX) * speed;
			arr[i * 3 + 1] += (velocities[i * 3 + 1] + noiseY) * speed;
			arr[i * 3 + 2] += (velocities[i * 3 + 2] + noiseZ) * speed;
		}
		posAttr.needsUpdate = true;
	});

	return (
		<points ref={pointsRef}>
			<bufferGeometry>
				<bufferAttribute attach="attributes-position" args={[positions, 3]} />
			</bufferGeometry>
			<pointsMaterial
				size={0.003}
				sizeAttenuation
				color="#06B6D4"
				transparent
				opacity={0.2}
				blending={AdditiveBlending}
				depthWrite={false}
			/>
		</points>
	);
}
