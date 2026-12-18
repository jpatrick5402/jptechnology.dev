"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Color, type Group, type MeshStandardMaterial } from "three";

function SystemModel({ selectedModule }: { selectedModule: number }) {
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
			<Module position={[0.9, 0.9, 0.9]} selected={selectedModule === 0} />
			<Module
				position={[0.9, -0.9, -0.9]}
				selected={selectedModule === 1}
			/>
			<Module
				position={[-0.9, 0.9, -0.9]}
				selected={selectedModule === 2}
			/>
			<Module position={[-0.9, -0.9, 0.9]} selected={selectedModule === 3} />
		</group>
	);
}

function Module({
	position,
	selected,
}: {
	position: [number, number, number];
	selected: boolean;
}) {
	const bodyMaterialRef = useRef<MeshStandardMaterial>(null);
	const moduleRef = useRef<Group>(null);
	const bodyTargetColor = useRef(new Color("#385344"));

	useFrame((_, delta) => {
		const blend = 1 - Math.exp(-delta * 8);
		bodyTargetColor.current.set(selected ? "#ff765f" : "#385344");

		bodyMaterialRef.current?.color.lerp(bodyTargetColor.current, blend);
		if (bodyMaterialRef.current) {
			bodyMaterialRef.current.emissiveIntensity +=
				((selected ? 0.45 : 0) - bodyMaterialRef.current.emissiveIntensity) *
				blend;
		}
		if (moduleRef.current) {
			const targetScale = selected ? 1.3 : 1;
			moduleRef.current.scale.x +=
				(targetScale - moduleRef.current.scale.x) * blend;
			moduleRef.current.scale.y +=
				(targetScale - moduleRef.current.scale.y) * blend;
			moduleRef.current.scale.z +=
				(targetScale - moduleRef.current.scale.z) * blend;
		}
	});

	return (
		<group ref={moduleRef} position={position}>
			<mesh>
				<icosahedronGeometry args={[0.26, 1]} />
				<meshStandardMaterial
					ref={bodyMaterialRef}
					color="#385344"
					emissive="#7d241a"
					emissiveIntensity={0}
					roughness={0.45}
					metalness={0.12}
					flatShading
				/>
			</mesh>
		</group>
	);
}

export function ProductsConceptVisual() {
	const [selectedModule, setSelectedModule] = useState(0);
	const reduceMotion = useReducedMotion();

	useEffect(() => {
		if (reduceMotion) return;
		const highlightTimer = window.setInterval(() => {
			setSelectedModule((currentModule) => (currentModule + 1) % 4);
		}, 2400);
		return () => window.clearInterval(highlightTimer);
	}, [reduceMotion]);

	return (
		<div
			className="products-heading-visual initiatives-orb-model"
			aria-label="Conceptual model of people, problems, and useful tools"
			role="img"
		>
			<Canvas camera={{ position: [0, 0, 6], fov: 38 }} dpr={[1, 1.5]}>
				<ambientLight intensity={1.3} />
				<hemisphereLight
					args={["#f4f0e8", "#385344", 0.55]}
				/>
				<directionalLight
					position={[3, 4, 5]}
					intensity={1.9}
					color="#f4f0e8"
				/>
				{/* Fill from the opposite side so orb faces turned away
				    from the key light keep their shape instead of going
				    flat black, especially on the light theme. */}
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
				<SystemModel selectedModule={selectedModule} />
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
