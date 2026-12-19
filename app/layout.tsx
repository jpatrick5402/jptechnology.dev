import type { Metadata } from "next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { ScrollToTop } from "./components/ScrollToTop";
import "./globals.css";

export const metadata: Metadata = {
	metadataBase: new URL("https://patrickforge.dev"),
	alternates: {
		canonical: "/",
	},
	title: "Patrick Forge | Forging tech that makes a difference",
	description:
		"Patrick Forge builds thoughtful hardware and software with the people facing difficult, real-world problems.",
	openGraph: {
		url: "/",
		siteName: "Patrick Forge",
		type: "website",
		locale: "en_US",
		images: [
			{
				url: "/og-image.png",
				width: 1200,
				height: 630,
				alt: "Patrick Forge — Forging tech that makes a difference",
			},
		],
	},
	twitter: {
		card: "summary_large_image",
		images: ["/og-image.png"],
	},
};

export default function RootLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	return (
		<html lang="en" data-scroll-behavior="smooth">
			<body>
				<ScrollToTop />
				{children}
				<SpeedInsights />
			</body>
		</html>
	);
}
