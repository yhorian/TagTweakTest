import { defineCollection, z } from 'astro:content';

const blog = defineCollection({
	type: 'content',
	// Type-check frontmatter using a schema
	schema: z.object({
		title: z.string(),
		description: z.string().max(160),
		topic: z.enum(['Tagging', 'Analytics', 'Site updates']).optional(),
		// Transform string to Date object
		pubDate: z.coerce.date(),
		updatedDate: z.coerce.date().optional(),
		// The homepage features the post marked featured, or the newest post
		featured: z.boolean().optional(),
		// Featured card summary; falls back to description
		featuredBlurb: z.string().optional(),
	}),
});

export const collections = { blog };
