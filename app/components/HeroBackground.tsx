"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

type Particle = {
	x: number;
	y: number;
	vx: number;
	vy: number;
	r: number;
	coral: boolean;
};

/**
 * Lightweight particle network behind the hero. Nodes drift slowly and
 * link when close, echoing the node-and-connection motif of the 3D core.
 * Pauses off-screen and when the tab is hidden; static under reduced motion.
 */
export function HeroBackground() {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const reduceMotion = useReducedMotion();

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		let width = 0;
		let height = 0;
		let raf = 0;
		let running = false;
		let scheduled = false;
		let particles: Particle[] = [];

		const palette = () =>
			document.documentElement.dataset.theme === "light"
				? { node: "rgba(24,35,31,", coral: "rgba(255,118,95," }
				: { node: "rgba(217,249,91,", coral: "rgba(255,118,95," };

		const resize = () => {
			const parent = canvas.parentElement;
			if (!parent) return;
			const rect = parent.getBoundingClientRect();
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			width = rect.width;
			height = rect.height;
			canvas.width = Math.floor(width * dpr);
			canvas.height = Math.floor(height * dpr);
			canvas.style.width = `${width}px`;
			canvas.style.height = `${height}px`;
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			const count = Math.min(
				72,
				Math.max(24, Math.floor((width * height) / 22000)),
			);
			particles = Array.from({ length: count }, () => ({
				x: Math.random() * width,
				y: Math.random() * height,
				vx: (Math.random() - 0.5) * 0.22,
				vy: (Math.random() - 0.5) * 0.22,
				r: 1 + Math.random() * 1.6,
				coral: Math.random() < 0.18,
			}));
		};

		const draw = () => {
			ctx.clearRect(0, 0, width, height);
			const c = palette();
			const linkDist = 130;
			for (let i = 0; i < particles.length; i++) {
				const p = particles[i];
				for (let j = i + 1; j < particles.length; j++) {
					const q = particles[j];
					const dx = p.x - q.x;
					const dy = p.y - q.y;
					const d2 = dx * dx + dy * dy;
					if (d2 < linkDist * linkDist) {
						const alpha = (1 - Math.sqrt(d2) / linkDist) * 0.16;
						ctx.strokeStyle = `${c.node}${alpha})`;
						ctx.lineWidth = 1;
						ctx.beginPath();
						ctx.moveTo(p.x, p.y);
						ctx.lineTo(q.x, q.y);
						ctx.stroke();
					}
				}
			}
			for (const p of particles) {
				ctx.fillStyle = p.coral ? `${c.coral}0.55)` : `${c.node}0.5)`;
				ctx.beginPath();
				ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
				ctx.fill();
			}
		};

		const loop = () => {
			scheduled = false;
			if (!running) return;
			for (const p of particles) {
				p.x += p.vx;
				p.y += p.vy;
				if (p.x < -10) p.x = width + 10;
				else if (p.x > width + 10) p.x = -10;
				if (p.y < -10) p.y = height + 10;
				else if (p.y > height + 10) p.y = -10;
			}
			draw();
			scheduled = true;
			raf = requestAnimationFrame(loop);
		};

		const start = () => {
			if (running || reduceMotion) return;
			running = true;
			if (!scheduled) {
				scheduled = true;
				raf = requestAnimationFrame(loop);
			}
		};

		const stop = () => {
			running = false;
			cancelAnimationFrame(raf);
			scheduled = false;
		};

		resize();
		if (reduceMotion) {
			draw();
		} else {
			start();
		}

		const onResize = () => {
			resize();
			if (reduceMotion) draw();
		};
		window.addEventListener("resize", onResize);

		// Pause the animation while the user is scrolling. A canvas that
		// repaints every frame makes iOS Safari leave stale copies of the
		// page (ghosted nav/text) behind during a scroll; it resumes
		// shortly after the scroll settles.
		let scrollTimer = 0;
		const onScroll = () => {
			stop();
			window.clearTimeout(scrollTimer);
			scrollTimer = window.setTimeout(() => {
				if (!document.hidden) start();
			}, 150);
		};
		window.addEventListener("scroll", onScroll, { passive: true });

		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting && !document.hidden) start();
				else stop();
			},
			{ threshold: 0.02 },
		);
		observer.observe(canvas);

		const onVisibility = () => {
			if (document.hidden) stop();
			else start();
		};
		document.addEventListener("visibilitychange", onVisibility);

		return () => {
			stop();
			window.clearTimeout(scrollTimer);
			window.removeEventListener("resize", onResize);
			window.removeEventListener("scroll", onScroll);
			document.removeEventListener("visibilitychange", onVisibility);
			observer.disconnect();
		};
	}, [reduceMotion]);

	return <canvas ref={canvasRef} className="hero-background" aria-hidden="true" />;
}
