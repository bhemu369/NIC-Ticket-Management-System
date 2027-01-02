import { getImageProps } from "next/image";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

// Use Next's optimized URLs. CSS selects the active theme and viewport before fetching.
function landscape(src: string, width: number) {
	const { props } = getImageProps({ src, alt: "", width, height: Math.round(width * 819 / 1920) });
	if (!props.srcSet) return `url("${props.src}")`;
	const sources = props.srcSet.split(", ").map((candidate) => {
		const [url, density] = candidate.split(" ");
		return `url("${url}") ${density}`;
	});
	return `image-set(${sources.join(", ")})`;
}

const backgrounds = {
	"--day": landscape("/valley.png", 1200),
	"--night": landscape("/valley-night.png", 1200),
	"--day-small": landscape("/valley.png", 640),
	"--night-small": landscape("/valley-night.png", 640),
} as CSSProperties;

export function Valley({ className }: { className: string }) {
	return (
		<div
			aria-hidden
			style={backgrounds}
			className={cn(
				"absolute inset-0 bg-[image:var(--day-small)] bg-no-repeat md:bg-[image:var(--day)] dark:bg-[image:var(--night-small)] dark:md:bg-[image:var(--night)]",
				className
			)}
		/>
	);
}
