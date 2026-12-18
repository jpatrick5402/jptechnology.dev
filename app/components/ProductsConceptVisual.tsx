"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useReducedMotion } from "motion/react";
import { useRef } from "react";
import type { Group } from "three";

function SystemModel() {
	const groupRef = useRef<Group>(null);
	const coreRef = useRef<Group>(null);
	const reduceMotion = useReducedMotion();

	useFrame((state, delta) => {
		if (!groupRef.current || reduceMotion) return;
		groupRef.current.rotation.y += delta * 0.16;
		groupRef.current.rotation.x =
			Math.sin(state.clock.elapsedTime * 0.35) * 0.04;
		if (coreRef.current) {
			const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.8) * 0.06;
			coreRef.current.scale.setScalar(pulse);
		}
	});

	return (
		<group ref={groupRef} rotation={[0.18, -0.35, 0]}>
			<group ref={coreRef}>
				<mesh>
					<icosahedronGeometry args={[0.68, 1]} />
					<meshStandardMaterial
						color="#d9f95b"
						emissive="#65751f"
						emissiveIntensity={0.35}
						flatShading
					/>
				</mesh>
				<mesh scale={1.35}>
					<icosahedronGeometry args={[0.68, 1]} />
					<meshBasicMaterial
						color="#d9f95b"
						transparent
						opacity={0.1}
						wireframe
					/>
				</mesh>
			</group>
		</group>
	);
}

export function ProductsConceptVisual() {
	return (
		<div
			className="products-heading-visual initiatives-core-only"
			aria-label="Conceptual model of people, problems, and useful tools"
			role="img"
		>
			<Canvas camera={{ position: [0, 0, 3.4], fov: 38 }} dpr={[1, 1.5]}>
				<ambientLight intensity={1.3} />
				<hemisphereLight args={["#f4f0e8", "#385344", 0.55]} />
				<directionalLight
					position={[3, 4, 5]}
					intensity={1.9}
					color="#f4f0e8"
				/>
				<directionalLight
					position={[-4, -1, 4]}
					intensity={0.7}
					color="#cfe8d8"
				/>
				<pointLight
					position={[-3, -2, 2]}
					intensity={6}
					distance={8}
					color="#ff765f"
				/>
				<SystemModel />
				<OrbitControls
					enablePan={false}
					enableZoom={false}
					rotateSpeed={0.7}
					autoRotate
					autoRotateSpeed={0.5}
				/>
			</Canvas>
		</div>
	);
}
