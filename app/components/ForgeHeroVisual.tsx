"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useReducedMotion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import {
	BufferGeometry,
	CanvasTexture,
	EdgesGeometry,
	Float32BufferAttribute,
	Quaternion,
	SRGBColorSpace,
	Vector3,
} from "three";

const CREAM = "#f4f0e8";
const HANDLE = "#c9a877";
const HANDLE_DARK = "#a37f4f";
const ACID = "#d9f95b";
const CORAL = "#ff765f";
const CIRCUIT = "#4c6355";

/*
 * Procedural low-poly forge with real depth: the anvil is built from
 * tapered blocks (face plate, heel, waist narrowing in both axes,
 * flared base and feet) plus a lofted octagonal horn whose top stays
 * level with the face. The hammer is a tapered head with face plate,
 * poll and eye, on an octagonal handle, caught mid-strike. Flat
 * shading and hard edges throughout; the object floats (transparent
 * canvas, no panel/shadow) and drag-rotates like the system model.
 */

type Vec3 = [number, number, number];

function geometryFromQuads(quads: Vec3[][]) {
	const positions: number[] = [];
	for (const [a, b, c, d] of quads) {
		positions.push(...a, ...b, ...c, ...a, ...c, ...d);
	}
	const geometry = new BufferGeometry();
	geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
	geometry.computeVertexNormals();
	return geometry;
}

/** Box that tapers between its bottom and top faces (both axes). */
function taperedBox(
	widthBottom: number,
	depthBottom: number,
	widthTop: number,
	depthTop: number,
	height: number,
) {
	const yb = -height / 2;
	const yt = height / 2;
	const b: Vec3[] = [
		[-widthBottom / 2, yb, -depthBottom / 2],
		[widthBottom / 2, yb, -depthBottom / 2],
		[widthBottom / 2, yb, depthBottom / 2],
		[-widthBottom / 2, yb, depthBottom / 2],
	];
	const t: Vec3[] = [
		[-widthTop / 2, yt, -depthTop / 2],
		[widthTop / 2, yt, -depthTop / 2],
		[widthTop / 2, yt, depthTop / 2],
		[-widthTop / 2, yt, depthTop / 2],
	];
	return geometryFromQuads([
		[t[3], t[2], t[1], t[0]], // top
		[b[0], b[1], b[2], b[3]], // bottom
		[b[3], b[2], t[2], t[3]], // front (+z)
		[b[1], b[0], t[0], t[1]], // back
		[b[2], b[1], t[1], t[2]], // right
		[b[0], b[3], t[3], t[0]], // left
	]);
}

/**
 * Lofted octagonal horn. Section centers rise as the radius shrinks
 * so the top of the horn stays level with the anvil face instead of
 * sloping down to the tip.
 */
function hornGeometry() {
	const sections = [
		// Root runs deep inside the face/body so the horn is one solid
		// with the middle, not butt-jointed against it.
		{ x: 0.3, cy: 0.25, ry: 0.3, rz: 0.3 },
		{ x: -0.4, cy: 0.27, ry: 0.285, rz: 0.335 },
		{ x: -0.9, cy: 0.34, ry: 0.21, rz: 0.27 },
		{ x: -1.4, cy: 0.43, ry: 0.12, rz: 0.16 },
		{ x: -1.82, cy: 0.5, ry: 0.05, rz: 0.06 },
	];
	const sides = 8;
	const rings = sections.map((section) =>
		Array.from({ length: sides }, (_, i) => {
			const angle = (i / sides) * Math.PI * 2 + Math.PI / sides;
			return [
				section.x,
				section.cy + Math.cos(angle) * section.ry,
				Math.sin(angle) * section.rz,
			] as Vec3;
		}),
	);
	const quads: Vec3[][] = [];
	for (let r = 0; r < rings.length - 1; r++) {
		for (let i = 0; i < sides; i++) {
			const next = (i + 1) % sides;
			quads.push([
				rings[r][i],
				rings[r + 1][i],
				rings[r + 1][next],
				rings[r][next],
			]);
		}
	}
	// Tip cap (fan around the last section center).
	const tip = sections[sections.length - 1];
	const last = rings[rings.length - 1];
	for (let i = 0; i < sides; i++) {
		const next = (i + 1) % sides;
		quads.push([
			last[i],
			[tip.x - 0.04, tip.cy, 0],
			[tip.x - 0.04, tip.cy, 0],
			last[next],
		]);
	}
	return geometryFromQuads(quads);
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

/*
 * Circuit trace bar between two 3D points that sit on the anvil's
 * front surface. The bar is centred a hair proud of the surface line
 * with enough depth to stay half-embedded, so it contacts the anvil
 * along its whole length instead of floating or sinking.
 */
function Trace({ from, to, color }: { from: Vec3; to: Vec3; color: string }) {
	const { position, quaternion, length } = useMemo(() => {
		const a = new Vector3(...from);
		const b = new Vector3(...to);
		const direction = b.clone().sub(a);
		const length = direction.length() + 0.045; // overlap joints/nodes
		const quaternion = new Quaternion().setFromUnitVectors(
			new Vector3(1, 0, 0),
			direction.clone().normalize(),
		);
		const position = a.add(b).multiplyScalar(0.5);
		position.z += Math.sign(position.z || 1) * 0.008;
		return { position, quaternion, length };
	}, [from, to]);
	return (
		<mesh position={position} quaternion={quaternion}>
			<boxGeometry args={[length, 0.04, 0.032]} />
			<meshBasicMaterial color={color} />
		</mesh>
	);
}

/* Flat circuit node disc seated on a face surface, half-embedded. */
function CircuitNode({ position, color, emissive }: { position: Vec3; color: string; emissive: string }) {
	return (
		<mesh position={position} rotation={[Math.PI / 2, 0, 0]}>
			<cylinderGeometry args={[0.078, 0.078, 0.045, 16]} />
			<meshStandardMaterial color={color} emissive={emissive} emissiveIntensity={0.7} flatShading />
		</mesh>
	);
}

/* Small neutral endpoint pad where a branch trace terminates. */
function CircuitPad({ position, color }: { position: Vec3; color: string }) {
	return (
		<mesh position={position} rotation={[Math.PI / 2, 0, 0]}>
			<cylinderGeometry args={[0.045, 0.045, 0.04, 12]} />
			<meshBasicMaterial color={color} />
		</mesh>
	);
}

/*
 * Circuit networks for both faces. Every waypoint z is the actual
 * front/back plane depth at that height (body/waist/flare/base, with
 * step waypoints at ledges), so traces contact the anvil throughout.
 * Sparse orthogonal runs: one acid + one coral node per face, branch
 * traces ending in small neutral pads.
 */
const FRONT_TRACES: [Vec3, Vec3][] = [
	// Main run: acid node -> waist -> flare -> coral node
	[[0.18, 0.2, 0.328], [0.18, -0.175, 0.26]],
	[[0.18, -0.175, 0.26], [0.18, -0.34, 0.24]],
	[[0.18, -0.34, 0.24], [0.52, -0.34, 0.24]],
	[[0.52, -0.34, 0.24], [0.52, -0.58, 0.231]],
	[[0.52, -0.58, 0.231], [0.52, -0.88, 0.323]],
	[[0.52, -0.88, 0.323], [0.68, -0.88, 0.323]],
	// Branch: acid node left across the body, down, back in
	[[0.18, 0.2, 0.328], [-0.18, 0.2, 0.328]],
	[[-0.18, 0.2, 0.328], [-0.18, -0.05, 0.289]],
	[[-0.18, -0.05, 0.289], [0.02, -0.05, 0.289]],
	// Branch: main run right across the body, up toward the face
	[[0.18, 0.05, 0.301], [0.78, 0.05, 0.301]],
	[[0.78, 0.05, 0.301], [0.78, 0.28, 0.343]],
	// Branch: waist run down to the flare ledge, left
	[[0.35, -0.34, 0.24], [0.35, -0.58, 0.231]],
	[[0.35, -0.58, 0.231], [0.05, -0.58, 0.231]],
	// Branch: coral node down over the base ledge, left along the base
	[[0.68, -0.88, 0.323], [0.68, -1.0, 0.36]],
	[[0.68, -1.0, 0.36], [0.68, -1.02, 0.42]],
	[[0.68, -1.02, 0.42], [0.68, -1.12, 0.455]],
	[[0.68, -1.12, 0.455], [0.1, -1.12, 0.455]],
];
const BACK_TRACES: [Vec3, Vec3][] = [
	// Main run mirrored: acid node -> waist -> flare -> coral node
	[[0.6, 0.2, -0.328], [0.6, -0.175, -0.26]],
	[[0.6, -0.175, -0.26], [0.6, -0.34, -0.24]],
	[[0.6, -0.34, -0.24], [0.3, -0.34, -0.24]],
	[[0.3, -0.34, -0.24], [0.3, -0.58, -0.231]],
	[[0.3, -0.58, -0.231], [0.3, -0.88, -0.323]],
	[[0.3, -0.88, -0.323], [0.08, -0.88, -0.323]],
	// Branch: main run left across the body, up toward the face
	[[0.6, 0.05, -0.301], [0.05, 0.05, -0.301]],
	[[0.05, 0.05, -0.301], [0.05, 0.28, -0.343]],
	// Branch: waist run down to the flare ledge, right
	[[0.45, -0.34, -0.24], [0.45, -0.58, -0.231]],
	[[0.45, -0.58, -0.231], [0.62, -0.58, -0.231]],
	// Branch: coral node down over the base ledge, right along the base
	[[0.08, -0.88, -0.323], [0.08, -1.0, -0.36]],
	[[0.08, -1.0, -0.36], [0.08, -1.02, -0.42]],
	[[0.08, -1.02, -0.42], [0.08, -1.12, -0.455]],
	[[0.08, -1.12, -0.455], [0.75, -1.12, -0.455]],
];
const FRONT_PADS: Vec3[] = [
	[0.02, -0.05, 0.297],
	[0.78, 0.28, 0.351],
	[0.05, -0.58, 0.239],
	[0.1, -1.12, 0.463],
];
const BACK_PADS: Vec3[] = [
	[0.05, 0.28, -0.351],
	[0.62, -0.58, -0.239],
	[0.75, -1.12, -0.463],
];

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

function Part({
	geometry,
	position,
	rotation,
	color,
	edgeColor,
	roughness = 0.5,
}: {
	geometry: BufferGeometry;
	position: [number, number, number];
	rotation?: [number, number, number];
	color: string;
	edgeColor: string;
	roughness?: number;
}) {
	const edges = useMemo(() => new EdgesGeometry(geometry, 18), [geometry]);
	return (
		<group position={position} rotation={rotation}>
			<mesh geometry={geometry}>
				<meshStandardMaterial
					color={color}
					flatShading
					roughness={roughness}
					metalness={0.14}
				/>
			</mesh>
			<lineSegments geometry={edges}>
				<lineBasicMaterial color={edgeColor} transparent opacity={0.35} />
			</lineSegments>
		</group>
	);
}

function ForgeModel({ light }: { light: boolean }) {
	const parts = useMemo(
		() => ({
			// Anvil: face plate, heel, body, waist, flare, base, feet, horn.
			face: taperedBox(1.95, 0.66, 2.05, 0.78, 0.24),
			heel: taperedBox(0.62, 0.6, 0.56, 0.72, 0.52),
			body: taperedBox(0.95, 0.52, 1.95, 0.72, 0.55),
			shoulder: taperedBox(0.8, 0.56, 0.95, 0.68, 0.58),
			heelRoot: taperedBox(0.85, 0.56, 0.95, 0.68, 0.58),
			waist: taperedBox(0.8, 0.46, 0.88, 0.5, 0.5),
			flare: taperedBox(1.3, 0.72, 0.8, 0.46, 0.42),
			base: taperedBox(1.95, 1.0, 1.65, 0.82, 0.26),
			foot: taperedBox(0.72, 1.06, 0.62, 0.94, 0.18),
			horn: hornGeometry(),
			// Hammer: face plate, head block, poll.
			hammerFace: taperedBox(0.7, 0.66, 0.62, 0.58, 0.18),
			hammerHead: taperedBox(0.62, 0.58, 0.52, 0.48, 0.62),
			hammerPoll: taperedBox(0.52, 0.48, 0.44, 0.4, 0.24),
		}),
		[],
	);

	// Slightly varied shades per part so facets read with depth.
	const shades = light
		? { face: "#33463b", body: "#2b3d34", base: "#223129", hammer: "#18231f", edge: "#101813" }
		: { face: "#f7f2e6", body: "#e9e0cb", base: "#d8cdb2", hammer: CREAM, edge: "#a99e85" };

	return (
		<group position={[0.08, -0.35, 0]} rotation={[0, -0.42, 0]}>
			{/* Anvil — top of face at y = 0.55 */}
			<Part geometry={parts.face} position={[0.42, 0.43, 0]} color={shades.face} edgeColor={shades.edge} />
			<Part geometry={parts.heel} position={[1.18, 0.18, 0]} color={shades.body} edgeColor={shades.edge} />
			<Part geometry={parts.horn} position={[0, 0, 0]} color={shades.face} edgeColor={shades.edge} />
			<Part geometry={parts.body} position={[0.35, 0.1, 0]} color={shades.body} edgeColor={shades.edge} />
			{/* Shoulder + heel root: solid blocks overlapping horn/heel,
			    face and body so both ends are fully connected to the middle */}
			<Part geometry={parts.shoulder} position={[-0.32, 0.15, 0]} color={shades.body} edgeColor={shades.edge} />
			<Part geometry={parts.heelRoot} position={[0.95, 0.15, 0]} color={shades.body} edgeColor={shades.edge} />
			<Part geometry={parts.waist} position={[0.28, -0.34, 0]} color={shades.body} edgeColor={shades.edge} />
			<Part geometry={parts.flare} position={[0.28, -0.79, 0]} color={shades.body} edgeColor={shades.edge} />
			<Part geometry={parts.base} position={[0.28, -1.12, 0]} color={shades.base} edgeColor={shades.edge} />
			<Part geometry={parts.foot} position={[-0.32, -1.32, 0]} color={shades.base} edgeColor={shades.edge} />
			<Part geometry={parts.foot} position={[0.88, -1.32, 0]} color={shades.base} edgeColor={shades.edge} />

			{/* Circuitry on both faces: sparse orthogonal inlay seated
			    flush on the front and back surfaces (see trace tables). */}
			{FRONT_TRACES.map(([from, to], i) => (
				<Trace key={`front-${i}`} from={from} to={to} color={light ? "#7fae8f" : CIRCUIT} />
			))}
			{BACK_TRACES.map(([from, to], i) => (
				<Trace key={`back-${i}`} from={from} to={to} color={light ? "#7fae8f" : CIRCUIT} />
			))}
			{FRONT_PADS.map((position, i) => (
				<CircuitPad key={`front-pad-${i}`} position={position} color={light ? "#7fae8f" : CIRCUIT} />
			))}
			{BACK_PADS.map((position, i) => (
				<CircuitPad key={`back-pad-${i}`} position={position} color={light ? "#7fae8f" : CIRCUIT} />
			))}
			<CircuitNode position={[0.18, 0.2, 0.336]} color={ACID} emissive="#7d941f" />
			<CircuitNode position={[0.68, -0.88, 0.331]} color={CORAL} emissive="#8a2c1e" />
			<CircuitNode position={[0.6, 0.2, -0.336]} color={ACID} emissive="#7d941f" />
			<CircuitNode position={[0.08, -0.88, -0.331]} color={CORAL} emissive="#8a2c1e" />

			{/*
				Hammer built on perpendicular axes by construction: in local
				space the handle runs along +Y and the head along X, so the
				head is exactly 90 degrees to the handle. The whole hammer
				is then tilted -0.75 rad so the handle rises to the upper
				right and the striking face (local +X end) meets the anvil
				top at its corner, mid-strike. Every part overlaps its
				neighbour: face/poll overlap the head block, the handle
				runs through the eye collar inside the head, grip rings
				encircle the handle, and the knob caps the handle end.
			*/}
			<group position={[0.25, 1.13, 0]} rotation={[0, 0, -0.75]}>
				{/* Head along X: poll (-X), block, striking face (+X) */}
				<Part geometry={parts.hammerPoll} position={[-0.38, 0, 0]} rotation={[0, 0, Math.PI / 2]} color={shades.hammer} edgeColor={shades.edge} roughness={0.42} />
				<Part geometry={parts.hammerHead} position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]} color={shades.hammer} edgeColor={shades.edge} roughness={0.42} />
				<Part geometry={parts.hammerFace} position={[0.38, 0, 0]} rotation={[0, 0, Math.PI / 2]} color={shades.hammer} edgeColor={shades.edge} roughness={0.42} />
				{/* Eye collar along the handle axis, through the head */}
				<mesh position={[0, 0, 0]}>
					<cylinderGeometry args={[0.19, 0.19, 0.8, 8]} />
					<meshStandardMaterial color={light ? "#101813" : "#8f8468"} flatShading roughness={0.55} metalness={0.15} />
				</mesh>
				{/* Handle along +Y, seated through the eye into the head */}
				<mesh position={[0, 0.75, 0]}>
					<cylinderGeometry args={[0.105, 0.14, 1.8, 8]} />
					<meshStandardMaterial color={HANDLE} flatShading roughness={0.72} metalness={0.02} />
				</mesh>
				{/* Grip rings encircling the handle */}
				{[1.28, 1.45].map((along) => (
					<mesh key={along} position={[0, along, 0]}>
						<cylinderGeometry args={[0.145, 0.145, 0.09, 8]} />
						<meshStandardMaterial color={HANDLE_DARK} flatShading roughness={0.75} />
					</mesh>
				))}
				{/* End knob overlapping the handle tip (handle ends at y=1.65) */}
				<mesh position={[0, 1.66, 0]}>
					<icosahedronGeometry args={[0.16, 0]} />
					<meshStandardMaterial color={HANDLE_DARK} flatShading roughness={0.7} />
				</mesh>
			</group>

			{/* Impact glow at the strike point */}
			<pointLight position={[0.35, 0.85, 0.7]} intensity={3.2} distance={3.2} color={CORAL} />

			{/* Code / binary sparks */}
			<Glyph glyph="</>" color={CORAL} position={[-0.8, 1.3, 0.1]} scale={0.66} />
			<Glyph glyph="{;}" color={light ? "#18231f" : CREAM} position={[0, 1.72, -0.15]} scale={0.58} />
			<Glyph glyph="1" color={ACID} position={[0.62, 1.88, 0]} scale={0.46} />
			<Glyph glyph="0" color={CORAL} position={[1.18, 1.62, -0.1]} scale={0.46} />
			<Glyph glyph="0" color={ACID} position={[-1.05, 0.92, 0.2]} scale={0.44} />
			<Glyph glyph="1" color={CORAL} position={[-1.12, 1.66, -0.1]} scale={0.44} />
			<Glyph glyph="1" color={light ? "#18231f" : CREAM} position={[1.32, 1.08, 0.15]} scale={0.4} />
			{SPARKS.map((spark, index) => (
				<mesh key={index} position={spark.position} rotation={spark.rotation} scale={spark.scale}>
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
			className="forge-hero-3d-object forge-hero-floating forge-hero-3d-depth forge-hero-fit forge-hero-connected forge-hero-circuitry"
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
				camera={{ position: [1.15, 0.95, 8.4], fov: 38 }}
				dpr={[1, 1.5]}
				onCreated={({ gl }) => {
					// Let vertical swipes scroll the page on mobile;
					// horizontal drags still rotate the model.
					gl.domElement.style.touchAction = "pan-y";
				}}
			>
				<ambientLight intensity={0.7} />
				<hemisphereLight args={["#f4f0e8", "#385344", 0.45]} />
				<directionalLight position={[3.5, 4.5, 5]} intensity={2.5} color="#fff6e0" />
				<directionalLight position={[-4.5, 1.5, -3]} intensity={1.0} color="#d9f95b" />
				<directionalLight position={[-3, -2, 4]} intensity={0.4} color="#cfe8d8" />
				<ForgeModel light={light} />
				<OrbitControls
					target={[0, 0.12, 0]}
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
