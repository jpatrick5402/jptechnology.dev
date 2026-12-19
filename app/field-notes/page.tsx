import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "../components/ThemeToggle";
import { SocialLinks } from "../components/SocialLinks";
import { fieldNotes, formatFieldNoteDate } from "./data";

export const metadata: Metadata = {
	title: "Field Notes | Patrick Forge",
	description:
		"Notes from our projects, new tools, and the ideas that make it out into the world.",
	alternates: {
		canonical: "/field-notes",
	},
	openGraph: {
		url: "/field-notes",
		title: "Field Notes | Patrick Forge",
		description:
			"Notes from our projects, new tools, and the ideas that make it out into the world.",
		images: [
			{
				url: "/og-image.png",
				width: 1200,
				height: 630,
				alt: "Patrick Forge — Forging tech that makes a difference",
			},
		],
	},
};

export default function FieldNotesPage() {
	return (
		<main className="product-page">
			<nav className="site-nav" aria-label="Main navigation">
				<Link className="wordmark" href="/" scroll>
					<Image src="/patrick-forge-mark.png" alt="Patrick Forge logo" width={28} height={28} className="wordmark-mark" priority />
					<span>
						Patrick<span className="wordmark-dot"> </span>Forge
					</span>
				</Link>
				<ThemeToggle />
			</nav>
			<section className="product-hero product-hero--single section-wrap">
				<div className="product-hero-copy">
					<Link className="back-link" href="/#updates">
						<span className="back-link-arrow" aria-hidden="true">
							←
						</span>
						Back home
					</Link>
					<div className="section-label">[ Field Notes ]</div>
					<h1 className="field-notes-title">Field Notes</h1>
					<p className="product-long-description">
						Notes from our projects, new tools, and the ideas that make it
						out into the world.
					</p>
				</div>
			</section>
			<section className="product-details section-wrap">
				<div className="section-label">[ Latest ]</div>
				<div className="field-note-list">
					{fieldNotes.map((note) => (
						<Link
							className="field-note-entry"
							href={`/field-notes/${note.slug}`}
							scroll
							key={note.slug}
						>
							<span className="field-note-date">
								{formatFieldNoteDate(note.date)}
							</span>
							<h2>{note.title}</h2>
							<p>{note.excerpt}</p>
							<span className="field-note-read">
								Read the note <span aria-hidden="true">↗</span>
							</span>
						</Link>
					))}
				</div>
			</section>
			<section className="product-cta">
				<div>
					<div className="section-label">[ Get involved ]</div>
					<h2>Get them by email</h2>
				</div>
				<div>
					<p>
						Field Notes go out by email when there’s something worth
						sharing. Occasional updates only.
					</p>
					<Link className="submit-button" href="/#updates">
						Get Field Notes <span aria-hidden="true">↗</span>
					</Link>
				</div>
			</section>
			<footer className="site-footer section-wrap">
				<Link className="wordmark" href="/" scroll>
					<Image src="/patrick-forge-mark.png" alt="Patrick Forge logo" width={28} height={28} className="wordmark-mark" priority />
					<span>
						Patrick<span className="wordmark-dot"> </span>Forge
					</span>
				</Link>
				<p>
					© 2026 Patrick Forge. Forging tech that makes a difference.
				</p>
				<SocialLinks />
				<a href="mailto:hello@patrickforge.dev">
					hello@patrickforge.dev <span aria-hidden="true">↗</span>
				</a>
			</footer>
		</main>
	);
}
