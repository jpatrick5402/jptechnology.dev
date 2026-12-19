"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// scroll-to-top-on-route-change: page navigation lands at the top
// instantly (the global smooth scroll-behavior would otherwise animate
// from mid-page). Anchor links (/#initiatives, /#updates) keep their
// hash behavior and are left alone.
export function ScrollToTop() {
	const pathname = usePathname();

	useEffect(() => {
		document.documentElement.dataset.scrollToTopOnRouteChange = "true";
		if (window.location.hash) return;
		window.scrollTo({ top: 0, left: 0, behavior: "instant" });
	}, [pathname]);

	return null;
}
