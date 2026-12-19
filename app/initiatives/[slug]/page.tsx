import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StatusPill, KnowAndGoStatus } from "../../components/StatusPill";
import { ThemeToggle } from "../../components/ThemeToggle";
import { SocialLinks } from "../../components/SocialLinks";
import { AdaptiveToolsForm } from "../../components/AdaptiveToolsForm";
import { getInitiative, initiatives } from "../data";

export function generateStaticParams() {
	return initiatives.map((initiative) => ({ slug: initiative.slug }));
}

export async function generateMetadata({
	params,
}: {
	params: Promise<{ slug: string }>;
}): Promise<Metadata> {
	const { slug } = await params;
	const initiative = getInitiative(slug);
	if (!initiative) return {};
	return {
		title: `${initiative.title} | Patrick Forge`,
		description: initiative.summary,
		alternates: {
			canonical: `/initiatives/${initiative.slug}`,
		},
		openGraph: {
			url: `/initiatives/${initiative.slug}`,
			title: `${initiative.title} | Patrick Forge`,
			description: initiative.summary,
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
}

export default async function InitiativePage({
	params,
}: {
	params: Promise<{ slug: string }>;
}) {
	const { slug } = await params;
	const initiative = getInitiative(slug);
	if (!initiative) notFound();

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
					<Link className="back-link" href="/#initiatives">
						<span className="back-link-arrow" aria-hidden="true">
							←
						</span>
						Back to initiatives
					</Link>
					<div className="section-label">
						[ Initiative {initiative.number} ]
					</div>
					<h1>{initiative.title}</h1>
					{initiative.slug === "knowandgo" ? (
						<KnowAndGoStatus />
					) : (
						<StatusPill status={initiative.status} />
					)}
					<p className="product-long-description">{initiative.summary}</p>
					<div className="product-page-tags">
						{initiative.tags.map((tag) => (
							<span key={tag}>{tag}</span>
						))}
						{initiative.liveUrl && (
							<a
								className="submit-button"
								href={initiative.liveUrl}
								target="_blank"
								rel="noreferrer"
							>
								Visit KnowAndGo <span aria-hidden="true">↗</span>
							</a>
						)}
					</div>
				</div>
			</section>
			<section className="product-details section-wrap">
				<div className="section-label">[ Overview ]</div>
				<div className="product-body">
					{initiative.body.map((paragraph) => (
						<p key={paragraph}>{paragraph}</p>
					))}
				</div>
			</section>
			<section className="product-cta">
				{initiative.liveUrl ? (
					<>
						<div>
							<div className="section-label">[ Get involved ]</div>
							<h2>See it live</h2>
						</div>
						<div>
							<p>
								KnowAndGo is live now — explore the map and see what&apos;s
								happening around you.
							</p>
							<a
								className="submit-button"
								href={initiative.liveUrl}
								target="_blank"
								rel="noreferrer"
							>
								Visit KnowAndGo <span aria-hidden="true">↗</span>
							</a>
						</div>
					</>
				) : initiative.slug === "adaptive-tools" ? (
					<>
						<div>
							<div className="section-label">[ Get involved ]</div>
							<h2>Tell us about the task</h2>
						</div>
						<div className="adaptive-form-wrap">
							<p>
								Describe the daily task you (or someone you care for)
								need help with, and we&apos;ll reply by email.
							</p>
							<AdaptiveToolsForm />
						</div>
					</>
				) : (
					<>
						<div>
							<div className="section-label">[ Get involved ]</div>
							<h2>Follow the build</h2>
						</div>
						<div>
							<p>
								This one is still taking shape. Field Notes is where we
								share progress, new tools, and the ideas that make it out
								into the world.
							</p>
							<Link className="submit-button" href="/#updates">
								Get Field Notes <span aria-hidden="true">↗</span>
							</Link>
						</div>
					</>
				)}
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
