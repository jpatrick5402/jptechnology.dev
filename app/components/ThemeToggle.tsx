"use client";

import { useEffect, useSyncExternalStore } from "react";

const themeStorageKey = "jp-theme";
const themeChangeEvent = "jp-theme-change";

function getTheme() {
	return (
		typeof window !== "undefined" &&
		window.localStorage.getItem(themeStorageKey) === "light"
	);
}

function subscribeToTheme(callback: () => void) {
	window.addEventListener("storage", callback);
	window.addEventListener(themeChangeEvent, callback);
	return () => {
		window.removeEventListener("storage", callback);
		window.removeEventListener(themeChangeEvent, callback);
	};
}

function SunIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			aria-hidden="true"
		>
			<circle cx="12" cy="12" r="4" />
			<path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
		</svg>
	);
}

function MoonIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
		</svg>
	);
}

export function ThemeToggle() {
	const isLight = useSyncExternalStore(subscribeToTheme, getTheme, () => false);

	useEffect(() => {
		document.documentElement.dataset.theme = isLight ? "light" : "dark";
	}, [isLight]);

	function toggleTheme() {
		const nextIsLight = !isLight;
		document.documentElement.dataset.theme = nextIsLight ? "light" : "dark";
		window.localStorage.setItem(
			themeStorageKey,
			nextIsLight ? "light" : "dark",
		);
		window.dispatchEvent(new Event(themeChangeEvent));
	}

	return (
		<button
			className="theme-toggle"
			type="button"
			aria-label={`Switch to ${isLight ? "dark" : "light"} mode`}
			aria-pressed={isLight}
			onClick={toggleTheme}
		>
			<span className="theme-toggle-track" aria-hidden="true">
				<span className="theme-toggle-track-icon theme-toggle-track-icon--moon">
					<MoonIcon />
				</span>
				<span className="theme-toggle-track-icon theme-toggle-track-icon--sun">
					<SunIcon />
				</span>
				<span className="theme-toggle-thumb">
					<span className="theme-toggle-thumb-icon theme-toggle-thumb-icon--moon">
						<MoonIcon />
					</span>
					<span className="theme-toggle-thumb-icon theme-toggle-thumb-icon--sun">
						<SunIcon />
					</span>
				</span>
			</span>
			<span className="theme-toggle-label">{isLight ? "Dark" : "Light"}</span>
		</button>
	);
}
