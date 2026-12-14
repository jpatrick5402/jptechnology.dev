"use client";

import { FormEvent, Fragment, MouseEvent, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { HeroBackground } from "./components/HeroBackground";
import { ProductsConceptVisual } from "./components/ProductsConceptVisual";
import { EASE, Reveal } from "./components/Reveal";
import { StatusPill, KnowAndGoStatus } from "./components/StatusPill";
import { ThemeToggle } from "./components/ThemeToggle";
import { initiatives } from "./initiatives/data";
import { fieldNotes } from "./field-notes/data";

const MotionLink = motion.create(Link);

const SECTION_IDS = ["top", "about", "meet-jp", "initiatives", "idea", "updates"];

function logClientAction(
	action: "page_view" | "section_view",
	target?: string,
) {
	void fetch("/api/log", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ action, target }),
	}).catch(() => undefined);
}

export default function Home() {
	const [submitted, setSubmitted] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [submitError, setSubmitError] = useState("");
	const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);
	const [newsletterMessage, setNewsletterMessage] = useState("");
	const [isNewsletterSubmitting, setIsNewsletterSubmitting] = useState(false);
	const [newsletterError, setNewsletterError] = useState("");
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const [highlightedId, setHighlightedId] = useState("");
	const reduceMotion = useReducedMotion();

	// shared hero entrance: rise + fade, staggered per element.
	// No blur filter here — animating filter makes iOS Safari paint each
	// line twice (ghosted/doubled) until the entrance finishes.
	const heroIn = (delay: number) => ({
		initial: reduceMotion ? (false as const) : { opacity: 0, y: 24 },
		animate: { opacity: 1, y: 0 },
		transition: { duration: 0.7, delay, ease: EASE },
	});

	function goToSection(id: string) {
		const target = document.getElementById(id);
		if (!target) return;
		target.scrollIntoView({ behavior: "smooth", block: "center" });
		window.history.replaceState(null, "", `#${id}`);
		logClientAction("section_view", id);
		// retrigger the CSS animation even if the same section is clicked twice
		setHighlightedId("");
		requestAnimationFrame(() => setHighlightedId(id));
	}

	function handleNavClick(event: MouseEvent<HTMLAnchorElement>, id: string) {
		event.preventDefault();
		setIsMenuOpen(false);
		goToSection(id);
	}

	// jump to and highlight a section when the page loads with a hash in the URL
	useEffect(() => {
		logClientAction("page_view");
		const hash = window.location.hash.replace("#", "");
		if (hash && SECTION_IDS.includes(hash)) {
			requestAnimationFrame(() => goToSection(hash));
		}
	}, []);

	useEffect(() => {
		if (!highlightedId) return;
		const timeout = setTimeout(() => setHighlightedId(""), 1600);
		return () => clearTimeout(timeout);
	}, [highlightedId]);

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setIsSubmitting(true);
		setSubmitError("");
		const form = event.currentTarget;
		const formData = new FormData(form);

		try {
			const response = await fetch("/api/ideas", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					idea: formData.get("idea"),
					email: formData.get("email"),
				}),
			});
			const result = await response.json();
			if (!response.ok) throw new Error(result.error);
			setSubmitted(true);
		} catch (error) {
			setSubmitError(
				error instanceof Error ? error.message : "Please try again.",
			);
		} finally {
			setIsSubmitting(false);
		}
	}

	async function handleNewsletterSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setIsNewsletterSubmitting(true);
		setNewsletterError("");
		const form = event.currentTarget;
		const formData = new FormData(form);

		try {
			const response = await fetch("/api/subscribe", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					email: formData.get("newsletter-email"),
					website: formData.get("website"),
				}),
			});
			const result = await response.json();
			if (!response.ok) throw new Error(result.error);
			setNewsletterMessage(result.message);
			setNewsletterSubmitted(true);
		} catch (error) {
			setNewsletterError(
				error instanceof Error ? error.message : "Please try again.",
			);
		} finally {
			setIsNewsletterSubmitting(false);
		}
	}

	return (
		<main>
			<nav className="site-nav" aria-label="Main navigation">
				<a
					className="wordmark"
					href="#top"
					aria-label="JP Technology home"
					onClick={(event) => handleNavClick(event, "top")}
				>
					<Image src="/logo-mark.png" alt="JP Technology Development logo" width={28} height={28} className="wordmark-mark" priority />
					<span>
						Technology<span className="wordmark-dot">.</span>dev
					</span>
				</a>
				<button
					className="mobile-menu-toggle"
					type="button"
					aria-expanded={isMenuOpen}
					aria-controls="site-navigation-links"
					onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
				>
					<span className="sr-only">Toggle navigation menu</span>
					<span aria-hidden="true" />
					<span aria-hidden="true" />
					<span aria-hidden="true" />
				</button>
				<div
					className={`nav-links${isMenuOpen ? " is-open" : ""}`}
					id="site-navigation-links"
				>
					<a href="#about" onClick={(event) => handleNavClick(event, "about")}>
						About
					</a>
					<a
						href="#initiatives"
						onClick={(event) => handleNavClick(event, "initiatives")}
					>
						Initiatives
					</a>
					<Link href="/field-notes">Field Notes</Link>
					<ThemeToggle />
					<a
						className="nav-cta"
						href="#idea"
						onClick={(event) => handleNavClick(event, "idea")}
					>
						Share an idea <span aria-hidden="true">↗</span>
					</a>
				</div>
			</nav>
			<section
				className={`hero section-wrap${highlightedId === "top" ? " is-highlighted" : ""}`}
				id="top"
			>
				<HeroBackground />
				<div className="hero-copy">
					<motion.p className="eyebrow" {...heroIn(0.05)}>
						<span className="live-dot" /> For people doing work that does not
						fit a template.
					</motion.p>
					<h1>
						<motion.span className="path-step" {...heroIn(0.15)}>
							<em>Real</em>
							<span className="path-arrow" aria-hidden="true">
								→
							</span>
							<span>People</span>
						</motion.span>
						<motion.span className="path-step" {...heroIn(0.27)}>
							<em>Tough</em>
							<span className="path-arrow" aria-hidden="true">
								→
							</span>
							<span>Problems</span>
						</motion.span>
						<motion.span className="path-step" {...heroIn(0.39)}>
							<em>Useful</em>
							<span className="path-arrow" aria-hidden="true">
								→
							</span>
							<span>Solutions</span>
						</motion.span>
					</h1>
					<motion.p className="hero-intro" {...heroIn(0.55)}>
						JP Technology Development builds hardware and software alongside the
						people closest to the problem, turning complicated work into
						something clearer, calmer, and more useful.
					</motion.p>
					<motion.a
						className="text-link"
						href="#initiatives"
						onClick={(event) => handleNavClick(event, "initiatives")}
						whileTap={reduceMotion ? undefined : { scale: 0.98 }}
						{...heroIn(0.67)}
					>
						Explore our work <span aria-hidden="true">↓</span>
					</motion.a>
				</div>
				<motion.div
					className="hero-visual"
					initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: -20 }}
					animate={{ opacity: 1, scale: 1, y: -20 }}
					transition={{ duration: 0.9, delay: 0.35, ease: EASE }}
				>
					<ProductsConceptVisual />
				</motion.div>
			</section>
			<section className="ticker" aria-label="Company principles">
				{[
					"Start with the problem",
					"Make complexity useful",
					"Build for the real world",
					"Leave a clear interface",
				].map((principle, index) => (
					<Fragment key={principle}>
						{index > 0 && <span className="ticker-mark" aria-hidden="true" />}
						<motion.div
							initial={reduceMotion ? false : { opacity: 0, y: 10 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={{ once: true, margin: "-40px" }}
							transition={{ duration: 0.5, delay: index * 0.08, ease: EASE }}
						>
							{principle}
						</motion.div>
					</Fragment>
				))}
			</section>
			<section
				className={`about section-wrap${highlightedId === "about" ? " is-highlighted" : ""}`}
				id="about"
			>
				<Reveal className="section-label">[ 01 / About ]</Reveal>
				<Reveal className="about-content" delay={0.1}>
					<h2>
						Good technology gives people room to do their{" "}
						<em>best work.</em>
					</h2>
					<div className="about-text">
						<p>
							JP Technology Development is a one-person side project — your friendly neighborhood engineer,
							building alongside the people who live with the problem every
							day.
						</p>
						<p>
							That means listening closely, respecting real constraints, and
							making complicated work feel more legible and less lonely.
						</p>
						<a
							className="submit-button"
							href="#idea"
							onClick={(event) => handleNavClick(event, "idea")}
						>
							Start a conversation <span aria-hidden="true">↗</span>
						</a>
					</div>
				</Reveal>
			</section>
			<section
				className={`meet-jp section-wrap${highlightedId === "meet-jp" ? " is-highlighted" : ""}`}
				id="meet-jp"
			>
				<Reveal className="section-label">[ Meet JP ]</Reveal>
				<Reveal className="meet-jp-content" delay={0.1}>
					<Image
						className="meet-jp-photo"
						src="/jp-portrait.jpg"
						alt="JP, founder of JP Technology Development"
						width={900}
						height={900}
					/>
					<div className="meet-jp-text">
						<h2>Hey, I’m JP.</h2>
						<p>
							Your friendly neighborhood engineer. JP Technology Development
							is my one-person shop — I design it, I build it, and if
							something breaks, I’m the one who fixes it.
						</p>
						<p>
							I build tools that genuinely help people, starting right here
							in our community with KnowAndGo, one map for everything
							happening locally.
						</p>
					</div>
				</Reveal>
			</section>
			<section
				className={`products section-wrap${highlightedId === "initiatives" ? " is-highlighted" : ""}`}
				id="initiatives"
			>
				<Reveal className="section-heading">
					<div className="section-heading-copy">
						<div className="section-label">[ 02 / Initiatives ]</div>
						<p>
							Initiatives, ideas, and work underway.
							<br />
							Built around how people really work.
						</p>
					</div>
				</Reveal>
				{initiatives.map((initiative, index) => (
					<MotionLink
						className="product-row"
						href={`/initiatives/${initiative.slug}`}
						key={initiative.slug}
						initial={reduceMotion ? false : { opacity: 0, y: 24 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true, margin: "-60px" }}
						transition={{ duration: 0.6, delay: index * 0.08, ease: EASE }}
					>
						<span className="product-number">{initiative.number}</span>
						<h3>{initiative.title}</h3>
						<p>{initiative.summary}</p>
						<span className="product-tags">
							{initiative.slug === "knowandgo" ? (
								<KnowAndGoStatus />
							) : (
								<StatusPill status={initiative.status} />
							)}
							{initiative.tags.map((tag) => (
								<span key={tag}>{tag}</span>
							))}
						</span>
						<span className="product-arrow" aria-hidden="true">
							↗
						</span>
					</MotionLink>
				))}
				<Reveal className="products-empty-state">
					<span className="products-empty-mark" aria-hidden="true" />
					<div>
						<h3>Hard at work.</h3>
						<p>
							More initiatives are on the way. We are building the right things
							for the work ahead.
						</p>
					</div>
				</Reveal>
			</section>
			<section
				className={`idea section-wrap${highlightedId === "idea" ? " is-highlighted" : ""}`}
				id="idea"
			>
				<Reveal className="idea-heading">
					<div className="section-label">[ 03 / Open brief ]</div>
					<h2>
						What&apos;s your
						<br />
						biggest struggle?
					</h2>
					<p>
						Bring us the stubborn workflow, the rough sketch, or the part of the
						day that keeps asking too much of the people doing the work.
					</p>
				</Reveal>
				<Reveal className="idea-form-wrap" delay={0.12}>
					{submitted ? (
						<div className="success-message">
							<span aria-hidden="true" />
							<h3>Thanks for trusting us with it.</h3>
							<p>
								Your problem is in the right place. We will be in touch soon.
							</p>
							<button type="button" onClick={() => setSubmitted(false)}>
								Send another idea
							</button>
						</div>
					) : (
						<form onSubmit={handleSubmit}>
							<label>
								What are you thinking about?
								<textarea
									name="idea"
									required
									placeholder="A problem, a sketch, a stubborn workflow..."
								/>
							</label>
							<label>
								Your email
								<input
									name="email"
									type="email"
									required
									placeholder="you@company.com"
								/>
							</label>
							{submitError && (
								<p className="form-error" role="alert">
									{submitError}
								</p>
							)}
							<button
								className="submit-button"
								disabled={isSubmitting}
								type="submit"
							>
								{isSubmitting ? "Sending..." : "Send the brief"}{" "}
								<span aria-hidden="true">↗</span>
							</button>
						</form>
					)}
				</Reveal>
			</section>
			<section
				className={`newsletter section-wrap${highlightedId === "updates" ? " is-highlighted" : ""}`}
				id="updates"
			>
				<Reveal>
					<div className="section-label">[ 04 / Field notes ]</div>
					<h2>Field notes</h2>
					<p>
						Sign up for notes from our projects, new tools, and the ideas that
						make it out into the world.
					</p>
					<div className="newsletter-links">
						{fieldNotes[0] && (
							<p className="newsletter-latest">
								<Link href={`/field-notes/${fieldNotes[0].slug}`}>
									Latest note: {fieldNotes[0].title}{" "}
									<span aria-hidden="true">↗</span>
								</Link>
							</p>
						)}
						<p className="newsletter-latest">
							<Link href="/field-notes">
								Browse all field notes{" "}
								<span aria-hidden="true">↗</span>
							</Link>
						</p>
					</div>
				</Reveal>
				<Reveal className="newsletter-form-wrap" delay={0.12}>
					{newsletterSubmitted ? (
						<div className="newsletter-success" role="status">
							<span aria-hidden="true" />
							<p>{newsletterMessage}</p>
						</div>
					) : (
						<form onSubmit={handleNewsletterSubmit}>
							<label htmlFor="newsletter-email">Your email</label>
							<div className="newsletter-input-row">
								<input
									id="newsletter-email"
									name="newsletter-email"
									type="email"
									required
									placeholder="you@company.com"
								/>
								<input
									aria-hidden="true"
									autoComplete="off"
									className="website-field"
									name="website"
									tabIndex={-1}
									type="text"
								/>
								<button
									className="submit-button"
									disabled={isNewsletterSubmitting}
									type="submit"
								>
									{isNewsletterSubmitting ? "Joining..." : "Join the list"}{" "}
									<span aria-hidden="true">↗</span>
								</button>
							</div>
							<p className="newsletter-consent">
								Occasional updates only. Unsubscribe whenever you like.
							</p>
							{newsletterError && (
								<p className="form-error" role="alert">
									{newsletterError}
								</p>
							)}
						</form>
					)}
				</Reveal>
			</section>
			<Reveal>
				<footer className="site-footer section-wrap">
					<a
						className="wordmark"
						href="#top"
						onClick={(event) => handleNavClick(event, "top")}
					>
						<Image src="/logo-mark.png" alt="JP Technology Development logo" width={28} height={28} className="wordmark-mark" priority />
						<span>
							Technology<span className="wordmark-dot">.</span>dev
						</span>
					</a>
					<p>
						© 2026 JP Technology Development. Better tools for difficult work.
					</p>
					<a href="mailto:hello@jptechnology.dev">
						hello@jptechnology.dev <span aria-hidden="true">↗</span>
					</a>
				</footer>
			</Reveal>
		</main>
	);
}
