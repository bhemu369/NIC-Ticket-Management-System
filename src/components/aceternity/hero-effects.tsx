"use client";

import { type MotionValue, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";

// Aceternity UI Container Scroll. The workspace levels out before you interact with it.
export function ContainerScroll({ children, titleComponent }: { children: ReactNode; titleComponent: ReactNode }) {
	const target = useRef<HTMLDivElement>(null);
	const reduced = useReducedMotion();
	const { scrollYProgress } = useScroll({ target, offset: ["start start", "end 10%"] });
	const rotateX = useTransform(scrollYProgress, [0, 1], [10, 0]);
	const scale = useTransform(scrollYProgress, [0, 1], [0.956, 1]);
	const y = useTransform(scrollYProgress, [0, 1], [0, -36]);

	return (
		<div className="relative isolate">
			<div className="relative" ref={target}>
				{titleComponent}
				<PaperPlane y={y} className="pointer-events-none absolute right-0 top-21 w-24 max-w-104 sm:w-32 md:top-[24%] md:w-[21%] xl:w-[24%]" />
			</div>
			<div id="example" className="relative mx-auto w-[93%] max-w-[1080px] scroll-mt-24 perspective-[1400px] md:w-[89%]">
				<motion.div style={reduced ? {} : { rotateX, scale }}
					className="origin-top rounded-[26px] border border-white/75 bg-white/45 dark:border-white/15 dark:bg-white/10 p-1.5 shadow-[0_22px_65px_-24px_#0c3a4d55] backdrop-blur-md max-md:transform-none! sm:p-2.5">
					{children}
				</motion.div>
			</div>
		</div>
	);
}


export function PaperPlane({ className, y }: { className: string; y?: MotionValue<number> }) {
	const reduced = useReducedMotion();
	return (
		<motion.svg aria-hidden viewBox="0 0 360 240" fill="none" style={reduced ? {} : { y }}
			className={className}>
			<path d="M370 200C265 217 149 142 191 109C238 72 277 190 166 148Q125 132 91 80"
				className="stroke-[#14687c] dark:stroke-teal-100" strokeWidth="1.7" strokeLinecap="round" strokeDasharray="5 7" opacity=".64" />
			<motion.g className="dark:brightness-[1.8]" animate={reduced ? {} : { x: [44,0], y: [36,0], rotate: [-15,0] }}
				transition={{ type: "spring", damping: 13, stiffness: 64 }}>
				<path d="M15 23 132 49 89 63 15 23" fill="#049584"/>
				<path d="M89 63 15 23 78 74 109 96Z" fill="#06495a"/>
				<path d="M15 23 78 74 64 111Z" fill="#0a796f"/>
				<path d="M78 74 109 96 73 86Z" fill="#43b9aa"/>
			</motion.g>
		</motion.svg>
	);
}
