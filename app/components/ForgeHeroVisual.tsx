"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useReducedMotion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import {
	CanvasTexture,
	EdgesGeometry,
	ExtrudeGeometry,
	SRGBColorSpace,
	Shape,
} from "three";

const CREAM = "#f4f0e8";
const CREAM_SHADE = "#e7dec9";
const HANDLE = "#d9c9a8";
const ACID = "#d9f95b";
const CORAL = "#ff765f";
const CIRCUIT = "#4c6355";

/*
 * Procedural low-poly forge: the anvil and hammer head are extruded
 * side profiles (flat-shaded, no bevel, hard edges) so the silhouette
 * matches the logo — one horn on the left, clawless hammer face flush
 * with the anvil top, handle rising to the upper right. Static strike
 * pose for now; the whole object drag-rotates / auto-rotates like the
 * system model further down the page.
 */
function useAnvilGeometry() {
	return useMemo(() => {
		const s = new Shape();
		// Classic anvil profile, straight hard edges only (no curves):
		// top face and horn top are one level horizontal line, then a
		// short taper to the horn point, straight underside back in.
		s.moveTo(1.45, 0.55); // heel top right
		s.lineTo(-1.0, 0.55); // level top face + horn top
		s.lineTo(-1.9, 0.3); // short taper to horn tip
		s.lineTo(-0.7, -0.05); // straight horn underside
		s.lineTo(-0.45, -0.4); // left waist
		s.lineTo(-0.48, -0.7);
		s.lineTo(-0.85, -1.05); // left foot flare
		s.lineTo(-0.95, -1.35);
		s.lineTo(0.95, -1.35); // flat base
		s.lineTo(0.85, -1.05); // right foot flare
		s.lineTo(0.48, -0.7);
		s.lineTo(0.45, -0.4); // right waist
		s.lineTo(0.95, -0.05); // under-heel diagonal
		s.lineTo(1.45, 0.18); // heel underside
		s.closePath(); // heel right edge up to top

		const geometry = new ExtrudeGeometry(s, {
			depth: 0.8,
			bevelEnabled: false,
		});
		geometry.translate(0, 0, -0.4);
		return geometry;
	}, []);
}

function useHammerHeadGeometry() {
	return useMemo(() => {
		// Tapered block, bottom face flat so it sits flush on the anvil.
		const s = new Shape();
		s.moveTo(-0.48, 0);
		s.lineTo(0.48, 0);
		s.lineTo(0.38, 0.62);
		s.lineTo(-0.38, 0.62);
		s.closePath();

		const geometry = new ExtrudeGeometry(s, {
			depth: 0.58,
			bevelEnabled: false,
		});
		geometry.translate(0, 0, -0.29);
		return geometry;
	}, []);
}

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
	scale = 0.55,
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

/* Thin bar between two points on the anvil's front face (circuit trace). */
function Trace({
	from,
	to,
}: {
	from: [number, number];
	to: [number, number];
}) {
	const dx = to[0] - from[0];
	const dy = to[1] - from[1];
	const length = Math.hypot(dx, dy);
	return (
		<mesh
			position={[(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, 0.42]}
			rotation={[0, 0, Math.atan2(dy, dx)]}
		>
			<boxGeometry args={[length, 0.035, 0.02]} />
			<meshBasicMaterial color={CIRCUIT} />
		</mesh>
	);
}

const SPARKS: {
	position: [number, number, number];
	rotation: [number, number, number];
	scale: number;
	color: string;
}[] = [
	{ position: [-0.35, 0.95, 0.25], rotation: [0.4, 0.2, 0.9], scale: 0.16, color: CORAL },
	{ position: [0.05, 1.25, -0.2], rotation: [0.1, 0.8, 0.3], scale: 0.13, color: ACID },
	{ position: [0.95, 1.05, 0.3], rotation: [0.7, 0.1, 1.2], scale: 0.15, color: CORAL },
	{ position: [1.25, 0.8, -0.15], rotation: [0.2, 0.5, 0.6], scale: 0.11, color: CREAM },
	{ position: [-0.7, 0.75, -0.1], rotation: [0.9, 0.3, 0.2], scale: 0.11, color: ACID },
	{ position: [0.55, 1.45, 0.15], rotation: [0.3, 0.9, 0.8], scale: 0.1, color: CREAM },
	{ position: [-0.1, 0.8, 0.45], rotation: [0.5, 0.4, 1.4], scale: 0.12, color: CORAL },
	{ position: [1.05, 1.4, -0.3], rotation: [0.2, 0.2, 0.4], scale: 0.1, color: ACID },
];

function ForgeModel({ light }: { light: boolean }) {
	const anvil = useAnvilGeometry();
	const anvilEdges = useMemo(() => new EdgesGeometry(anvil, 24), [anvil]);
	const hammerHead = useHammerHeadGeometry();
	const hammerEdges = useMemo(
		() => new EdgesGeometry(hammerHead, 24),
		[hammerHead],
	);

	return (
		<group position={[0, -0.35, 0]} rotation={[0, -0.32, 0]}>
			{/* Anvil */}
			<mesh geometry={anvil}>
				<meshStandardMaterial
					color={light ? "#2b3d34" : CREAM_SHADE}
					flatShading
					roughness={0.58}
					metalness={0.08}
				/>
			</mesh>
			<lineSegments geometry={anvilEdges}>
				<lineBasicMaterial color={light ? "#101813" : "#b7ae99"} transparent opacity={0.45} />
			</lineSegments>

			{/* Sparse circuit traces on the front face, one acid + one coral node */}
			<Trace from={[-0.35, 0.42]} to={[-0.35, 0.12]} />
			<Trace from={[-0.35, 0.12]} to={[0.05, -0.28]} />
			<Trace from={[0.05, -0.28]} to={[0.05, -0.78]} />
			<Trace from={[0.05, -0.78]} to={[-0.3, -1.05]} />
			<Trace from={[-0.3, -1.05]} to={[0.28, -1.05]} />
			<mesh position={[-0.35, 0.12, 0.45]}>
				<icosahedronGeometry args={[0.075, 0]} />
				<meshStandardMaterial
					color={ACID}
					emissive="#7d941f"
					emissiveIntensity={0.7}
					flatShading
				/>
			</mesh>
			<mesh position={[0.28, -1.05, 0.45]}>
				<icosahedronGeometry args={[0.075, 0]} />
				<meshStandardMaterial
					color={CORAL}
					emissive="#8a2c1e"
					emissiveIntensity={0.7}
					flatShading
				/>
			</mesh>

			{/* Hammer: head face flush on the anvil top (y = 0.55) */}
			<group position={[0.35, 0.55, 0]}>
				<mesh geometry={hammerHead}>
					<meshStandardMaterial
						color={light ? "#18231f" : CREAM}
						flatShading
						roughness={0.5}
						metalness={0.1}
					/>
				</mesh>
				<lineSegments geometry={hammerEdges}>
					<lineBasicMaterial color={light ? "#101813" : "#c4bba6"} transparent opacity={0.45} />
				</lineSegments>
				{/* Handle: six-sided, rising to the upper right, seated in the head */}
				<mesh
					position={[0.62, 0.95, 0]}
					rotation={[0, 0, -0.72]}
				>
					<cylinderGeometry args={[0.115, 0.14, 2.05, 6]} />
					<meshStandardMaterial
						color={HANDLE}
						flatShading
						roughness={0.7}
						metalness={0.02}
					/>
				</mesh>
			</group>

			{/* Impact glow at the strike point */}
			<pointLight
				position={[0.35, 0.85, 0.7]}
				intensity={3.2}
				distance={3.2}
				color={CORAL}
			/>

			{/* Code / binary sparks */}
			<Glyph glyph="</>" color={CORAL} position={[-0.85, 1.35, 0.1]} scale={0.72} />
			<Glyph glyph="{;}" color={light ? "#18231f" : CREAM} position={[0.05, 1.85, -0.15]} scale={0.62} />
			<Glyph glyph="1" color={ACID} position={[0.75, 2.05, 0]} scale={0.5} />
			<Glyph glyph="0" color={CORAL} position={[1.35, 1.75, -0.1]} scale={0.5} />
			<Glyph glyph="0" color={ACID} position={[-1.15, 0.95, 0.2]} scale={0.46} />
			<Glyph glyph="1" color={CORAL} position={[-1.3, 1.8, -0.1]} scale={0.46} />
			<Glyph glyph="1" color={light ? "#18231f" : CREAM} position={[1.65, 1.15, 0.15]} scale={0.42} />
			{SPARKS.map((spark, index) => (
				<mesh
					key={index}
					position={spark.position}
					rotation={spark.rotation}
					scale={spark.scale}
				>
					<tetrahedronGeometry args={[1, 0]} />
					<meshStandardMaterial
						color={light && spark.color === CREAM ? "#18231f" : spark.color}
						flatShading
						roughness={0.4}
						emissive={light && spark.color === CREAM ? "#18231f" : spark.color}
						emissiveIntensity={0.25}
					/>
				</mesh>
			))}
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
			className="forge-hero-3d-object forge-hero-floating"
			role="img"
			aria-label="Interactive 3D model of a hammer striking an anvil, with code sparks flying. Drag to rotate."
			style={{
				aspectRatio: "1 / 1",
				background: "transparent",
				width: "100%",
			}}
		>
			<Canvas
				gl={{ alpha: true, antialias: true }}
				style={{ background: "transparent" }}
				camera={{ position: [0.4, 0.55, 6.7], fov: 38 }}
				dpr={[1, 1.5]}
				onCreated={({ gl }) => {
					// Let vertical swipes scroll the page on mobile;
					// horizontal drags still rotate the model.
					gl.domElement.style.touchAction = "pan-y";
				}}
			>
				<ambientLight intensity={1.25} />
				<hemisphereLight args={["#f4f0e8", "#385344", 0.55]} />
				<directionalLight
					position={[3, 4, 5]}
					intensity={1.9}
					color="#f4f0e8"
				/>
				<directionalLight
					position={[-4, -1, 4]}
					intensity={0.65}
					color="#cfe8d8"
				/>
				<ForgeModel light={light} />
				<OrbitControls
					enablePan={false}
					enableZoom={false}
					rotateSpeed={0.7}
					autoRotate={!reduceMotion}
					autoRotateSpeed={0.7}
					minPolarAngle={0.85}
					maxPolarAngle={1.95}
				/>
			</Canvas>
		</div>
	);
}
