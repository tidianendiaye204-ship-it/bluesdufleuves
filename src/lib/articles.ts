import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { desc, eq, and } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { articles } from "@/db/schema";

export const getPublishedArticlesFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const db = getDb();
    const list = await db
      .select()
      .from(articles)
      .where(eq(articles.isPublished, true))
      .orderBy(desc(articles.publishedAt))
      .limit(12);
    return list;
  } catch {
    return [];
  }
});

const slugSchema = z.object({
  slug: z.string().trim().min(1),
});

export const getArticleBySlugFn = createServerFn({ method: "GET" })
  .validator((data: z.infer<typeof slugSchema>) => slugSchema.parse(data))
  .handler(async ({ data }) => {
    try {
      const db = getDb();
      const rows = await db
        .select()
        .from(articles)
        .where(and(eq(articles.slug, data.slug), eq(articles.isPublished, true)))
        .limit(1);
      return rows[0] ?? null;
    } catch {
      return null;
    }
  });
