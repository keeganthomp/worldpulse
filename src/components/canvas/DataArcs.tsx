"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
	AdditiveBlending,
	Color,
	QuadraticBezierCurve3,
	Vector3,
	BufferGeometry,
	LineBasicMaterial,
	Line,
} from "three";
import type * as THREE from "three";
import { usePulseStore } from "@/stores/pulseStore";

const ARC_COUNT = 8;
const POINTS_PER_ARC = 50;

function latLonToVec3(lat: number, lon: number, r: number): Vector3 {
	const phi = (90 - lat) * (Math.PI / 180);
	const theta = (lon + 180) * (Math.PI / 180);
	return new Vector3(
		-r * Math.sin(phi) * Math.cos(theta),
		r * Math.cos(phi),
		r * Math.sin(phi) * Math.sin(theta),
	);
}

function randomLatLon(): [number, number] {
	return [(Math.random() - 0.5) * 140, Math.random() * 360 - 180];
}

interface ArcData {
	line: Line;
	material: LineBasicMaterial;
	speed: number;
}

export default function DataArcs() {
	const groupRef = useRef<THREE.Group>(null);
	const pulse = usePulseStore((s) => s.pulse);
	const progressRefs = useRef<number[]>(Array.from({ length: ARC_COUNT }, () => Math.random()));

	const arcs = useMemo<ArcData[]>(() => {
		return Array.from({ length: ARC_COUNT }, () => {
			const [lat1, lon1] = randomLatLon();
			const [lat2, lon2] = randomLatLon();
			const start = latLonToVec3(lat1, lon1, 1.01);
			const end = latLonToVec3(lat2, lon2, 1.01);
			const mid = start.clone().add(end).multiplyScalar(0.5);
			mid.normalize().multiplyScalar(1.5 + Math.random() * 0.5);

			const curve = new QuadraticBezierCurve3(start, mid, end);
			const points = curve.getPoints(POINTS_PER_ARC);
			const geometry = new BufferGeometry().setFromPoints(points);

			const material = new LineBasicMaterial({
				color: new Color("#06B6D4"),
				transparent: true,
				opacity: 0.2,
				blending: AdditiveBlending,
				depthWrite: false,
			});

			const line = new Line(geometry, material);

			return { line, material, speed: 0.3 + Math.random() * 0.4 };
		});
	}, []);

	useFrame((_state, delta) => {
		if (!pulse) return;
		const intensity = pulse.score / 100;
		const color = new Color(pulse.color);

		for (let i = 0; i < arcs.length; i++) {
			const arc = arcs[i];
			progressRefs.current[i] =
				(progressRefs.current[i] + delta * arc.speed * (0.5 + intensity)) % 1;
			arc.material.color.lerp(color, delta * 2);
			arc.material.opacity = 0.1 + intensity * 0.3;
		}
	});

	if (!pulse || pulse.score < 30) return null;

	return (
		<group ref={groupRef}>
			{arcs.map((arc, i) => (
				<primitive key={i} object={arc.line} />
			))}
		</group>
	);
}
