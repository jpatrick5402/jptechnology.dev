export interface FieldNote {
	slug: string;
	title: string;
	date: string;
	excerpt: string;
	tags: string[];
	body: string[];
	image?: {
		src: string;
		alt: string;
		caption: string;
		width: number;
		height: number;
		/** Render the figure after this body paragraph index. */
		afterParagraph: number;
	};
}

export const fieldNotes: FieldNote[] = [
	{
		slug: "patrick-forge-rename",
		title: "JP Technology Development is now Patrick Forge",
		date: "2026-12-18",
		excerpt:
			"Same person, same work, new name: Patrick Forge — forging tech that makes a difference. Here's why I renamed the shop.",
		tags: ["Patrick Forge", "Announcements"],
		body: [
			"Quick name change: JP Technology Development is now Patrick Forge — *Forging tech that makes a difference.*",
			"Same person, same work. KnowAndGo, these Field Notes, and building tools alongside the people closest to the problem — none of that changes. The new home is patrickforge.dev, old links redirect, and you can reach me at hello@patrickforge.dev.",
			"Why the change? I wanted a name that's clean, clear, and memorable — one that won't get misunderstood when told over the dinner table, and that someone would be proud to wear on a shirt. \"JP Technology Development\" described what I do, but nobody was ever going to repeat it correctly.",
			"Patrick Forge sounds like what I actually do. A forge is where raw material gets worked into something useful, by hand, one piece at a time. That's the job: take a real problem, heat it up, hammer on it until it fits the person who has it. Hardware, software, people — in that order of operations, people come first.",
			"The anvil in the new logo has circuit traces running through it and code bursting off the strike point. That's the whole idea in one picture: old-fashioned craftsmanship, modern tools.",
			"Thanks for following along. More Field Notes soon — and if there's a problem you wish someone would forge a tool for, tell me.",
			"— Joseph, your friendly neighborhood engineer",
		],
		image: {
			src: "/patrick-forge-mark.png",
			alt: "The Patrick Forge mark: an anvil outline with circuit traces inside it.",
			caption: "The new mark — an anvil with circuitry running through it.",
			width: 512,
			height: 512,
			afterParagraph: 3,
		},
	},
	{
		slug: "knowandgo-tags-overnight",
		title: "A comment at 10:35 p.m. A feature by 6:35 a.m.",
		date: "2026-12-14",
		excerpt:
			"A neighbor asked for kid events, arts and crafts, and sports tags at 10:35 p.m. By 6:35 the next morning, KnowAndGo had filter tags live.",
		tags: ["KnowAndGo", "Community feedback"],
		body: [
			"Last night, a neighbor commented on a KnowAndGo post with a simple suggestion: could the map have more granular, consumer-focused tags — “kid events,” “arts and crafts,” “sports” — so people could down-select to what they’re actually looking for?",
			"She was right. KnowAndGo’s categories answered *what kind of post is this* — an event, a sale, an announcement. They didn’t answer the question people actually ask: *is this for me?*",
			"So this morning, KnowAndGo has filter tags: Family & Kids, Arts & Crafts, Sports & Outdoors, Food & Drink, Markets & Shopping, Classes & Learning, Health & Wellness, Faith & Community, Seniors, Date Night, and Music & Theater — plus a Free filter. You can stack them, too. Family & Kids + Free on a Saturday morning is exactly the search she was describing.",
			"One detail I’m proud of: Family & Kids is deliberately picky. During testing, an R-rated Christmas action movie kept sneaking in because “Santa” was in the description. A tag parents trust has to mean something, so the rule now requires a real kid signal — and adult events get vetoed even if they mention Santa.",
			"Then I replied to her comment: you asked, I built it, give it a try and tell me if the tags feel right.",
			"That’s the whole idea behind KnowAndGo. Facebook, Eventbrite, Meetup, and neighbor posts, gathered into one map — local, not popular — and shaped by the neighbors who use it. If there’s a kind of event you wish was easier to find in one place, tell me. Apparently I take suggestions literally, and quickly.",
			"— Joseph, your friendly neighborhood engineer",
		],
		image: {
			src: "/field-notes/knowandgo-tags-comment-thread.jpg",
			alt: "Screenshot of the Facebook comment thread: Amanda suggests granular tags like kid events, arts and crafts, and sports; Joseph replies that he will build it right now, then follows up the next morning that the filter tags have been added and are live.",
			caption:
				"The comment, the promise, and the follow-up — about eight hours apart.",
			width: 1000,
			height: 1169,
			afterParagraph: 1,
		},
	},
];

export function getFieldNote(slug: string) {
	return fieldNotes.find((note) => note.slug === slug);
}

export function formatFieldNoteDate(date: string) {
	return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
		month: "long",
		day: "numeric",
		year: "numeric",
	});
}
