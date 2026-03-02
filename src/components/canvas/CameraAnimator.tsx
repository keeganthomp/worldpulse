"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3 } from "three";
import type { OrbitControls as OrbitControlsType } from "three-stdlib";
import { useGlobeStore } from "@/stores/globeStore";
import { latLonToVec3 } from "./Hotspots";

const DEFAULT_POSITION = new Vector3(0, 0, 3.5);
const DEFAULT_TARGET = new Vector3(0, 0, 0);
const LERP_SPEED = 0.03;

interface CameraAnimatorProps {
	controlsRef: React.RefObject<OrbitControlsType | null>;
	defaultZ: number;
}

export default function CameraAnimator({ controlsRef, defaultZ }: CameraAnimatorProps) {
	const focusedRegion = useGlobeStore((s) => s.focusedRegion);
	const { camera } = useThree();
	const targetPos = useRef(new Vector3(0, 0, defaultZ));
	const targetLookAt = useRef(new Vector3(0, 0, 0));
	const wasFocused = useRef(false);
	const returnFrames = useRef(0);

	useFrame(() => {
		if (!controlsRef.current) return;

		if (focusedRegion) {
			const surfacePoint = latLonToVec3(focusedRegion.lat, focusedRegion.lon, 1.0);
			const cameraTarget = latLonToVec3(focusedRegion.lat, focusedRegion.lon, 2.2);
			targetPos.current.copy(cameraTarget);
			targetLookAt.current.copy(surfacePoint);
			controlsRef.current.autoRotate = false;
			wasFocused.current = true;
			returnFrames.current = 0;

			camera.position.lerp(targetPos.current, LERP_SPEED);
			controlsRef.current.target.lerp(targetLookAt.current, LERP_SPEED);
			controlsRef.current.update();
		} else {
			controlsRef.current.autoRotate = true;

			// Only animate back to default after leaving a focused region
			if (wasFocused.current) {
				targetPos.current.set(0, 0, defaultZ);
				targetLookAt.current.copy(DEFAULT_TARGET);
				returnFrames.current++;

				camera.position.lerp(targetPos.current, LERP_SPEED);
				controlsRef.current.target.lerp(targetLookAt.current, LERP_SPEED);
				controlsRef.current.update();

				// Stop fighting OrbitControls once close enough (~60 frames)
				if (returnFrames.current > 60) {
					wasFocused.current = false;
				}
			}
		}
	});

	return null;
}
