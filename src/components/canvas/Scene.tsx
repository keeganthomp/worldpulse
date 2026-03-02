"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsType } from "three-stdlib";
import Globe from "./Globe";
import Atmosphere from "./Atmosphere";
import StarField from "./StarField";
import FlowField from "./FlowField";
import DataArcs from "./DataArcs";
import Hotspots from "./Hotspots";
import CameraAnimator from "./CameraAnimator";
import PostProcessing from "./PostProcessing";
import { useGlobeStore } from "@/stores/globeStore";

function useIsMobile() {
	const [mobile, setMobile] = useState(false);
	useEffect(() => {
		const check = () => setMobile(window.innerWidth < 1024);
		check();
		window.addEventListener("resize", check);
		return () => window.removeEventListener("resize", check);
	}, []);
	return mobile;
}

export default function Scene() {
	const mobile = useIsMobile();
	const controlsRef = useRef<OrbitControlsType>(null);
	const setFocusedRegion = useGlobeStore((s) => s.setFocusedRegion);

	// Mobile: closer camera + wider FOV so globe fills the screen
	const cameraZ = mobile ? 2.6 : 3.5;
	const fov = mobile ? 55 : 45;

	return (
		<Canvas
			camera={{ position: [0, 0, cameraZ], fov }}
			style={{ background: "transparent" }}
			gl={{
				antialias: true,
				alpha: true,
				powerPreference: "high-performance",
			}}
			dpr={[1, mobile ? 1.5 : 2]}
			onPointerMissed={() => setFocusedRegion(null)}
		>
			<Suspense fallback={null}>
				<ambientLight intensity={0.1} />
				<StarField />
				<Atmosphere />
				<Globe />
				<FlowField />
				<DataArcs />
				<Hotspots />
				<OrbitControls
					ref={controlsRef}
					enableZoom={false}
					enablePan={false}
					autoRotate
					autoRotateSpeed={0.3}
				/>
				<CameraAnimator controlsRef={controlsRef} defaultZ={cameraZ} />
				<PostProcessing />
			</Suspense>
		</Canvas>
	);
}
