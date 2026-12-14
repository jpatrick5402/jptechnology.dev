import type { MetadataRoute } from "next";
import { fieldNotes } from "./field-notes/data";
import { initiatives } from "./initiatives/data";

const baseUrl = "https://www.jptechnology.dev";

export default function sitemap(): MetadataRoute.Sitemap {
	return [
		{
			url: baseUrl,
			changeFrequency: "weekly",
			priority: 1,
		},
		{
			url: `${baseUrl}/field-notes`,
			changeFrequency: "weekly",
			priority: 0.8,
		},
		...fieldNotes.map((note) => ({
			url: `${baseUrl}/field-notes/${note.slug}`,
			lastModified: new Date(`${note.date}T12:00:00`),
			changeFrequency: "monthly" as const,
			priority: 0.7,
		})),
		...initiatives.map((initiative) => ({
			url: `${baseUrl}/initiatives/${initiative.slug}`,
			changeFrequency: "monthly" as const,
			priority: 0.8,
		})),
	];
}
