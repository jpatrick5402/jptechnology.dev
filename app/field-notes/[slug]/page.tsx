import { Fragment } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ThemeToggle } from "../../components/ThemeToggle";
import { SocialLinks } from "../../components/SocialLinks";
import { fieldNotes, formatFieldNoteDate, getFieldNote } from "../data";

export function generateStaticParams() {
	return fieldNotes.map((note) => ({ slug: note.slug }));
}

export async function generateMetadata({
	params,
}: {
	params: Promise<{ slug: string }>;
}): Promise<Metadata> {
	const { slug } = await params;
	const note = getFieldNote(slug);
	if (!note) return {};
	return {
		title: `${note.title} | Field Notes | JP Technology`,
		description: note.excerpt,
		alternates: {
			canonical: `/field-notes/${note.slug}`,
		},
		openGraph: {
			url: `/field-notes/${note.slug}`,
			title: note.title,
			description: note.excerpt,
			type: "article",
			publishedTime: note.date,
			...(note.image
				? {
						images: [
							{
								url: note.image.src,
								width: note.image.width,
								height: note.image.height,
								alt: note.image.alt,
							},
						],
					}
				: {
						images: [
							{
								url: "/og-image.png",
								width: 1200,
								height: 630,
								alt: "JP Technology — Better Tools for Difficult Work",
							},
						],
					}),
		},
		twitter: {
			card: "summary_large_image",
			images: [note.image ? note.image.src : "/og-image.png"],
		},
	};
}

function renderParagraph(paragraph: string) {
	return paragraph.split("*").map((part, index) =>
		index % 2 === 1 ? <em key={index}>{part}</em> : part,
	);
}

export default async function FieldNotePage({
	params,
}: {
	params: Promise<{ slug: string }>;
}) {
	const { slug } = await params;
	const note = getFieldNote(slug);
	if (!note) notFound();

	const jsonLd = {
		"@context": "https://schema.org",
		"@type": "BlogPosting",
		headline: note.title,
		description: note.excerpt,
		datePublished: note.date,
		author: {
			"@type": "Person",
			name: "Joseph Patrick",
		},
		publisher: {
			"@type": "Organization",
			name: "JP Technology Development",
			url: "https://www.jptechnology.dev",
		},
		mainEntityOfPage: `https://www.jptechnology.dev/field-notes/${note.slug}`,
		...(note.image
			? { image: `https://www.jptechnology.dev${note.image.src}` }
			: {}),
	};

	return (
		<main className="product-page">
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
			/>
			<nav className="site-nav" aria-label="Main navigation">
				<Link className="wordmark" href="/">
					<Image src="/logo-mark.png" alt="JP Technology Development logo" width={28} height={28} className="wordmark-mark" priority />
					<span>
						Technology<span className="wordmark-dot">.</span>dev
					</span>
				</Link>
				<ThemeToggle />
			</nav>
			<section className="product-hero product-hero--single section-wrap">
				<div className="product-hero-copy">
					<Link className="back-link" href="/field-notes">
						<span className="back-link-arrow" aria-hidden="true">
							←
						</span>
						All field notes
					</Link>
					<div className="section-label">
						[ Field Notes / {formatFieldNoteDate(note.date)} ]
					</div>
					<h1 className="field-note-title">{note.title}</h1>
					<p className="product-long-description">{note.excerpt}</p>
					<div className="product-page-tags">
						{note.tags.map((tag) => (
							<span key={tag}>{tag}</span>
						))}
					</div>
				</div>
			</section>
			<section className="product-details section-wrap">
				<div className="section-label">[ The note ]</div>
				<div className="product-body">
					{note.body.map((paragraph, index) => (
						<Fragment key={paragraph}>
							<p>{renderParagraph(paragraph)}</p>
							{note.image && note.image.afterParagraph === index && (
								<figure className="field-note-figure">
									<Image
										src={note.image.src}
										alt={note.image.alt}
										width={note.image.width}
										height={note.image.height}
										sizes="(max-width: 640px) 100vw, 560px"
									/>
									<figcaption>{note.image.caption}</figcaption>
								</figure>
							)}
						</Fragment>
					))}
				</div>
			</section>
			<section className="product-cta">
				<div>
					<div className="section-label">[ Get involved ]</div>
					<h2>Try the tags</h2>
				</div>
				<div>
					<p>
						KnowAndGo is live now — filter the map by Family &amp; Kids,
						Arts &amp; Crafts, Sports &amp; Outdoors, and more.
					</p>
					<a
						className="submit-button"
						href="https://knowandgo.info/map?src=field-notes"
						target="_blank"
						rel="noreferrer"
					>
						Visit KnowAndGo <span aria-hidden="true">↗</span>
					</a>
				</div>
			</section>
			<footer className="site-footer section-wrap">
				<Link className="wordmark" href="/">
					<Image src="/logo-mark.png" alt="JP Technology Development logo" width={28} height={28} className="wordmark-mark" priority />
					<span>
						Technology<span className="wordmark-dot">.</span>dev
					</span>
				</Link>
				<p>
					© 2026 JP Technology Development. Better tools for difficult work.
				</p>
				<SocialLinks />
				<a href="mailto:hello@jptechnology.dev">
					hello@jptechnology.dev <span aria-hidden="true">↗</span>
				</a>
			</footer>
		</main>
	);
}
