"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CanvasTexture, SRGBColorSpace, type Group } from "three";

const CREAM = "#f4f0e8";
const INK = "#18231f";
const ACID = "#d9f95b";
const CORAL = "#ff765f";

/*
 * Abstract forge: a glowing faceted core (the heat/work at the centre)
 * wrapped in orbiting rings with circuit nodes, code glyphs in orbit,
 * and sparks drifting outward. No literal anvil/hammer — the idea of
 * forging, kept clean and premium. Floating: transparent canvas, no
 * panel, border, or shadow. Drag to rotate like the system model;
 * everything fits inside a ~2.3-unit bounding sphere so nothing clips
 * while spinning (camera half-height at the origin is ~2.9 units).
 */

function useGlyphTexture(glyph: string, color: string) {
	return useMemo(() => {
		const canvas = document.createElement("canvas");
		canvas.width = 256;
		canvas.height = 256;
		const ctx = canvas.getContext("2d");
		if (ctx) {
			ctx.clearRect(0, 0, 256, 256);
			ctx.fillStyle = color;
			ctx.font = "700 118px ui-monospace, SFMono-Regular, Menlo, monospace";
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.fillText(glyph, 128, 134);
		}
		const texture = new CanvasTexture(canvas);
		texture.colorSpace = SRGBColorSpace;
		return texture;
	}, [glyph, color]);
}

function Glyph({
	glyph,
	color,
	position,
	scale = 0.5,
}: {
	glyph: string;
	color: string;
	position: [number, number, number];
	scale?: number;
}) {
	const texture = useGlyphTexture(glyph, color);
	return (
		<sprite position={position} scale={[scale, scale, 1]}>
			<spriteMaterial map={texture} transparent depthWrite={false} />
		</sprite>
	);
}

/** Deterministic spark shards on a spherical shell around the core. */
const SPARKS = Array.from({ length: 42 }, (_, i) => {
	const golden = Math.PI * (3 - Math.sqrt(5));
	const y = 1 - (i / 41) * 2;
	const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
	const theta = golden * i;
	const shell = 1.45 + ((i * 37) % 10) / 10 * 0.75;
	return {
		position: [
			Math.cos(theta) * radiusAtY * shell,
			y * shell * 0.92,
			Math.sin(theta) * radiusAtY * shell,
		] as [number, number, number],
		rotation: [i * 0.7, i * 1.1, i * 0.4] as [number, number, number],
		scale: 0.035 + ((i * 13) % 5) * 0.014,
		color: i % 3 === 0 ? CORAL : i % 3 === 1 ? ACID : CREAM,
	};
});

const GLYPHS: { glyph: string; angle: number; y: number; color: string; scale: number }[] = [
	{ glyph: "</>", angle: 0.3, y: 0.55, color: CORAL, scale: 0.62 },
	{ glyph: "{;}", angle: 1.5, y: -0.35, color: CREAM, scale: 0.55 },
	{ glyph: "1", angle: 2.6, y: 0.85, color: ACID, scale: 0.44 },
	{ glyph: "0", angle: 3.7, y: -0.7, color: CORAL, scale: 0.44 },
	{ glyph: "1", angle: 4.8, y: 0.25, color: CREAM, scale: 0.4 },
	{ glyph: "0", angle: 5.7, y: -0.15, color: ACID, scale: 0.42 },
];

function Ring({
	radius,
	tube,
	color,
	rotation,
	nodes,
	arcColor,
}: {
	radius: number;
	tube: number;
	color: string;
	rotation: [number, number, number];
	nodes: { angle: number; color: string }[];
	arcColor: string;
}) {
	return (
		<group rotation={rotation}>
			<mesh>
				<torusGeometry args={[radius, tube, 10, 96]} />
				<meshStandardMaterial color={color} flatShading roughness={0.35} metalness={0.25} />
			</mesh>
			<mesh rotation={[0, 0, 0.6]}>
				<torusGeometry args={[radius, tube * 1.35, 8, 48, 1.15]} />
				<meshStandardMaterial
					color={arcColor}
					emissive={arcColor}
					emissiveIntensity={0.55}
					flatShading
					roughness={0.4}
				/>
			</mesh>
			{nodes.map((node, i) => (
				<mesh
					key={i}
					position={[Math.cos(node.angle) * radius, Math.sin(node.angle) * radius, 0]}
				>
					<sphereGeometry args={[tube * 2.1, 12, 12]} />
					<meshStandardMaterial
						color={node.color}
						emissive={node.color}
						emissiveIntensity={0.7}
						roughness={0.35}
					/>
				</mesh>
			))}
		</group>
	);
}

function AbstractForge({ light, animate }: { light: boolean; animate: boolean }) {
	const core = useRef<Group>(null);
	const rings = useRef<Group>(null);
	const glyphOrbit = useRef<Group>(null);
	const sparks = useRef<Group>(null);

	useFrame((state, delta) => {
		if (!animate) return;
		const t = state.clock.elapsedTime;
		if (core.current) {
			core.current.rotation.y += delta * 0.18;
			core.current.rotation.x = Math.sin(t * 0.35) * 0.12;
			const pulse = 1 + Math.sin(t * 1.6) * 0.025;
			core.current.scale.setScalar(pulse);
		}
		if (rings.current) {
			rings.current.rotation.y -= delta * 0.1;
			rings.current.rotation.z = Math.sin(t * 0.22) * 0.08;
		}
		if (glyphOrbit.current) glyphOrbit.current.rotation.y += delta * 0.14;
		if (sparks.current) sparks.current.rotation.y -= delta * 0.05;
	});

	const ringMain = light ? INK : CREAM;
	const glyphCream = light ? INK : CREAM;

	return (
		<group>
			<group ref={core}>
				<mesh>
					<icosahedronGeometry args={[0.92, 1]} />
					<meshStandardMaterial
						color={light ? "#3a2a24" : "#241a16"}
						emissive={CORAL}
						emissiveIntensity={light ? 0.38 : 0.5}
						flatShading
						roughness={0.38}
						metalness={0.15}
					/>
				</mesh>
				<mesh scale={1.015}>
					<icosahedronGeometry args={[0.92, 1]} />
					<meshBasicMaterial color={light ? CORAL : "#ffb3a3"} wireframe transparent opacity={0.28} />
				</mesh>
				<mesh>
					<icosahedronGeometry args={[0.42, 0]} />
					<meshStandardMaterial
						color="#ffd9a8"
						emissive="#ff9a5c"
						emissiveIntensity={1.6}
						flatShading
						roughness={0.3}
					/>
				</mesh>
			</group>
			<pointLight position={[0, 0, 0.6]} intensity={5} distance={6} color={CORAL} />
			<pointLight position={[-2.2, 1.4, 1.6]} intensity={2.2} distance={7} color={ACID} />

			<group ref={rings}>
				<Ring
					radius={1.52}
					tube={0.038}
					color={ringMain}
					rotation={[Math.PI / 2.35, 0.25, 0]}
					arcColor={ACID}
					nodes={[
						{ angle: 0.7, color: ACID },
						{ angle: 3.4, color: CORAL },
					]}
				/>
				<Ring
					radius={1.78}
					tube={0.028}
					color={light ? "#4c6355" : "#9db8a8"}
					rotation={[Math.PI / 1.85, -0.5, 0.35]}
					arcColor={CORAL}
					nodes={[
						{ angle: 2.1, color: CORAL },
						{ angle: 5.2, color: ACID },
					]}
				/>
				<Ring
					radius={2.02}
					tube={0.02}
					color={ringMain}
					rotation={[Math.PI / 2.9, 0.9, -0.3]}
					arcColor={light ? INK : CREAM}
					nodes={[{ angle: 4.4, color: ACID }]}
				/>
			</group>

			<group ref={glyphOrbit}>
				{GLYPHS.map((g, i) => (
					<Glyph
						key={i}
						glyph={g.glyph}
						color={g.color === CREAM ? glyphCream : g.color}
						position={[Math.cos(g.angle) * 2.12, g.y, Math.sin(g.angle) * 2.12]}
						scale={g.scale}
					/>
				))}
			</group>

			<group ref={sparks}>
				{SPARKS.map((spark, i) => (
					<mesh key={i} position={spark.position} rotation={spark.rotation} scale={spark.scale}>
						<tetrahedronGeometry args={[1, 0]} />
						<meshStandardMaterial
							color={light && spark.color === CREAM ? INK : spark.color}
							emissive={light && spark.color === CREAM ? INK : spark.color}
							emissiveIntensity={0.45}
							flatShading
							roughness={0.4}
						/>
					</mesh>
				))}
			</group>
		</group>
	);
}

export function ForgeHeroVisual() {
	const reduceMotion = useReducedMotion();
	const [light, setLight] = useState(false);
	useEffect(() => {
		const root = document.documentElement;
		const update = () => setLight(root.dataset.theme === "light");
		update();
		const observer = new MutationObserver(update);
		observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
		return () => observer.disconnect();
	}, []);

	return (
		<div
			className="forge-hero-abstract"
			role="img"
			aria-label="Abstract 3D forge core with orbiting rings and code sparks. Drag to rotate."
			style={{
				aspectRatio: "1 / 1",
				background: "transparent",
				width: "100%",
			}}
		>
			<Canvas
				gl={{ alpha: true, antialias: true }}
				style={{ background: "transparent" }}
				camera={{ position: [0.9, 0.7, 8.4], fov: 38 }}
				dpr={[1, 1.5]}
				onCreated={({ gl }) => {
					gl.domElement.style.touchAction = "pan-y";
				}}
			>
				<ambientLight intensity={0.75} />
				<hemisphereLight args={["#f4f0e8", "#385344", 0.5]} />
				<directionalLight position={[3.5, 4.5, 5]} intensity={2.4} color="#fff6e0" />
				<directionalLight position={[-4.5, 1.5, -3]} intensity={1.0} color="#d9f95b" />
				<AbstractForge light={light} animate={!reduceMotion} />
				<OrbitControls
					target={[0, 0, 0]}
					enablePan={false}
					enableZoom={false}
					rotateSpeed={0.7}
					autoRotate={!reduceMotion}
					autoRotateSpeed={0.55}
					minPolarAngle={0.85}
					maxPolarAngle={1.95}
				/>
			</Canvas>
		</div>
	);
}
