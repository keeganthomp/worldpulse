"use client";

import { useRef, useMemo, useState, useCallback } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, Color, Vector3 } from "three";
import type * as THREE from "three";
import { usePulseStore } from "@/stores/pulseStore";
import { useGlobeStore } from "@/stores/globeStore";

interface HotspotData {
	name: string;
	position: Vector3;
	normal: Vector3;
	color: string;
	category: string;
	lat: number;
	lon: number;
}

export const HOTSPOT_LOCATIONS: {
	name: string;
	lat: number;
	lon: number;
	category: string;
}[] = [
	{ name: "Paris", lat: 48.8, lon: 2.3, category: "geopolitical" },
	{ name: "Washington DC", lat: 38.9, lon: -77.0, category: "geopolitical" },
	{ name: "Moscow", lat: 55.7, lon: 37.6, category: "geopolitical" },
	{ name: "Shanghai", lat: 31.2, lon: 121.4, category: "economic" },
	{ name: "Tokyo", lat: 35.6, lon: 139.6, category: "economic" },
	{ name: "Silicon Valley", lat: 37.5, lon: -122.0, category: "tech" },
	{ name: "Singapore", lat: 1.3, lon: 103.8, category: "crypto" },
	{ name: "London", lat: 51.5, lon: -0.1, category: "economic" },
];

const CATEGORY_COLORS: Record<string, string> = {
	geopolitical: "#EF4444",
	economic: "#F59E0B",
	tech: "#3B82F6",
	crypto: "#8B5CF6",
	culture: "#10B981",
};

export function latLonToVec3(lat: number, lon: number, r: number): Vector3 {
	const phi = (90 - lat) * (Math.PI / 180);
	const theta = (lon + 180) * (Math.PI / 180);
	return new Vector3(
		-r * Math.sin(phi) * Math.cos(theta),
		r * Math.cos(phi),
		r * Math.sin(phi) * Math.sin(theta),
	);
}

export default function Hotspots() {
	const groupRef = useRef<THREE.Group>(null);
	const pulse = usePulseStore((s) => s.pulse);
	const focusedRegion = useGlobeStore((s) => s.focusedRegion);

	const hotspots: HotspotData[] = useMemo(
		() =>
			HOTSPOT_LOCATIONS.map((loc) => {
				const pos = latLonToVec3(loc.lat, loc.lon, 1.01);
				return {
					name: loc.name,
					position: pos,
					normal: pos.clone().normalize(),
					color: CATEGORY_COLORS[loc.category] ?? "#06B6D4",
					category: loc.category,
					lat: loc.lat,
					lon: loc.lon,
				};
			}),
		[],
	);

	if (!pulse || pulse.score < 20) return null;

	return (
		<group ref={groupRef}>
			{hotspots.map((spot, i) => (
				<HotspotPing
					key={spot.name}
					hotspot={spot}
					score={pulse.score}
					index={i}
					focused={focusedRegion?.name === spot.name}
					dimmed={focusedRegion !== null && focusedRegion.name !== spot.name}
				/>
			))}
		</group>
	);
}

function HotspotPing({
	hotspot,
	score,
	index,
	focused,
	dimmed,
}: {
	hotspot: HotspotData;
	score: number;
	index: number;
	focused: boolean;
	dimmed: boolean;
}) {
	const coreRef = useRef<THREE.Mesh>(null);
	const ring1Ref = useRef<THREE.Mesh>(null);
	const ring2Ref = useRef<THREE.Mesh>(null);
	const groupRef = useRef<THREE.Group>(null);
	const setFocusedRegion = useGlobeStore((s) => s.setFocusedRegion);
	const [hovered, setHovered] = useState(false);
	const intensity = score / 100;
	const color = useMemo(() => new Color(hotspot.color), [hotspot.color]);

	const handleClick = useCallback(() => {
		setFocusedRegion({
			name: hotspot.name,
			category: hotspot.category,
			lat: hotspot.lat,
			lon: hotspot.lon,
		});
	}, [hotspot, setFocusedRegion]);

	useFrame(({ clock }) => {
		const t = clock.getElapsedTime();
		const offset = index * 1.7;
		const focusScale = focused ? 1.8 : hovered ? 1.3 : 1;
		const dimFactor = dimmed ? 0.3 : 1;

		/* core: gentle brightness pulse */
		if (coreRef.current) {
			const mat = coreRef.current.material as THREE.MeshBasicMaterial;
			const breathe = 0.5 + Math.sin(t * 1.5 + offset) * 0.3;
			mat.opacity = breathe * intensity * dimFactor;
			const s = (0.006 + Math.sin(t * 1.5 + offset) * 0.002 * intensity) * focusScale;
			coreRef.current.scale.setScalar(s);
		}

		/* rings: expanding radar ping, staggered */
		const animateRing = (ref: THREE.Mesh | null, phase: number) => {
			if (!ref) return;
			const cycle = ((t * 0.6 + offset + phase) % 3) / 3;
			const scale = (0.01 + cycle * 0.04 * intensity) * focusScale;
			ref.scale.setScalar(scale);
			const mat = ref.material as THREE.MeshBasicMaterial;
			mat.opacity = (1 - cycle) * 0.35 * intensity * dimFactor;
		};

		animateRing(ring1Ref.current, 0);
		animateRing(ring2Ref.current, 1.5);

		/* orient group to face outward from globe */
		if (groupRef.current) {
			groupRef.current.lookAt(hotspot.normal.clone().multiplyScalar(3));
		}
	});

	return (
		<group ref={groupRef} position={hotspot.position}>
			{/* Core point */}
			<mesh ref={coreRef}>
				<sphereGeometry args={[1, 32, 32]} />
				<meshBasicMaterial
					color={color}
					transparent
					opacity={0.5}
					blending={AdditiveBlending}
					depthWrite={false}
				/>
			</mesh>

			{/* Ring pulse 1 */}
			<mesh ref={ring1Ref} rotation={[0, 0, 0]}>
				<ringGeometry args={[0.8, 1, 64]} />
				<meshBasicMaterial
					color={color}
					transparent
					opacity={0.3}
					blending={AdditiveBlending}
					depthWrite={false}
					side={2}
				/>
			</mesh>

			{/* Ring pulse 2 (staggered) */}
			<mesh ref={ring2Ref} rotation={[0, 0, 0]}>
				<ringGeometry args={[0.8, 1, 64]} />
				<meshBasicMaterial
					color={color}
					transparent
					opacity={0.2}
					blending={AdditiveBlending}
					depthWrite={false}
					side={2}
				/>
			</mesh>

			{/* Invisible hit area for easier clicking */}
			<mesh
				onClick={handleClick}
				onPointerOver={() => {
					setHovered(true);
					document.body.style.cursor = "pointer";
				}}
				onPointerOut={() => {
					setHovered(false);
					document.body.style.cursor = "auto";
				}}
			>
				<sphereGeometry args={[0.06, 8, 8]} />
				<meshBasicMaterial transparent opacity={0} depthWrite={false} />
			</mesh>
		</group>
	);
}
