"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Fades content up into place the first time it scrolls into view.
 * One shared easing/duration so the whole page moves with one language.
 */
export function Reveal({
	children,
	className,
	delay = 0,
	y = 28,
}: {
	children: ReactNode;
	className?: string;
	delay?: number;
	y?: number;
}) {
	const reduceMotion = useReducedMotion();
	return (
		<motion.div
			className={className}
			initial={reduceMotion ? false : { opacity: 0, y }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true, margin: "-80px" }}
			transition={{ duration: 0.7, delay, ease: EASE }}
		>
			{children}
		</motion.div>
	);
}
