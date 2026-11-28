/* eslint-disable @typescript-eslint/no-explicit-any */
import { createFileRoute, Link } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { getDb } from "@/lib/db";
import { articles } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { useState } from "react";
import { Plus, Trash2, Calendar, ExternalLink, Eye, EyeOff, Edit2 } from "lucide-react";
import { requireAuth } from "@/lib/session-middleware";

export const getArticlesFn = createServerFn({ method: "GET" }).handler(async () => {
  await requireAuth();
  const db = getDb();
  const allArticles = await db.select().from(articles).orderBy(desc(articles.publishedAt));
  return allArticles;
});

export const togglePublishArticleFn = createServerFn({ method: "POST" })
  .validator((data: { id: number; isPublished: boolean }) => data)
  .handler(async ({ data }) => {
    await requireAuth();
    const db = getDb();
    await db
      .update(articles)
      .set({ isPublished: data.isPublished, updatedAt: new Date() })
      .where(eq(articles.id, data.id));
    return { success: true };
  });

export const deleteArticleFn = createServerFn({ method: "POST" })
  .validator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    await requireAuth();
    const db = getDb();
    await db.delete(articles).where(eq(articles.id, data.id));
    return { success: true };
  });

export const Route = createFileRoute("/admin/articles/")({
  loader: async () => await getArticlesFn(),
  component: AdminArticlesList,
});

function AdminArticlesList() {
  const allArticles = Route.useLoaderData();
  const [busyId, setBusyId] = useState<number | null>(null);

  const handleTogglePublish = async (id: number, current: boolean) => {
    setBusyId(id);
    try {
      await togglePublishArticleFn({ data: { id, isPublished: !current } });
      window.location.reload();
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Supprimer définitivement cet article ?")) return;
    setBusyId(id);
    try {
      await deleteArticleFn({ data: { id } });
      window.location.reload();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold font-display uppercase tracking-tight">Articles</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Les articles publiés apparaissent automatiquement à la Une sur la page d&apos;accueil.
          </p>
        </div>
        <Link
          to="/admin/articles/new"
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-lg font-bold hover:bg-primary/90 transition"
        >
          <Plus size={18} />
          Nouvel article
        </Link>
      </div>

      {allArticles.length === 0 ? (
        <div className="text-center py-12 bg-card border border-border rounded-xl">
          <p className="text-muted-foreground">Aucun article publié pour le moment.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {allArticles.map((article: any) => (
            <div
              key={article.id}
              className="bg-card border border-border p-4 md:p-5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="font-bold text-foreground truncate">{article.title}</h3>
                  <span className="text-xs px-2.5 py-0.5 bg-muted text-muted-foreground rounded-full">
                    {article.category}
                  </span>
                  {article.isPublished ? (
                    <span className="text-xs px-2.5 py-0.5 bg-emerald-500/10 text-emerald-600 rounded-full font-semibold">
                      Publié
                    </span>
                  ) : (
                    <span className="text-xs px-2.5 py-0.5 bg-sky-500/10 text-sky-600 rounded-full font-semibold">
                      Brouillon
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{article.excerpt}</p>
                <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Calendar size={14} />
                    {new Date(article.publishedAt).toLocaleDateString("fr-FR")}
                  </span>
                  <span className="font-mono text-[11px]">/articles/{article.slug}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {article.isPublished && (
                  <a
                    href={`/articles/${article.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Voir sur le site"
                    className="p-2 border border-border rounded-lg text-muted-foreground hover:text-primary hover:border-primary/40 transition"
                  >
                    <ExternalLink size={17} />
                  </a>
                )}
                <Link
                  to="/admin/articles/$id/edit"
                  params={{ id: String(article.id) }}
                  title="Modifier l'article"
                  className="p-2 border border-border rounded-lg text-muted-foreground hover:text-primary hover:border-primary/40 transition"
                >
                  <Edit2 size={17} />
                </Link>
                <button
                  onClick={() => handleTogglePublish(article.id, article.isPublished)}
                  disabled={busyId === article.id}
                  title={article.isPublished ? "Passer en brouillon" : "Publier sur le site"}
                  className="p-2 border border-border rounded-lg text-muted-foreground hover:text-primary hover:border-primary/40 transition disabled:opacity-50 cursor-pointer"
                >
                  {article.isPublished ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
                <button
                  onClick={() => handleDelete(article.id)}
                  disabled={busyId === article.id}
                  title="Supprimer"
                  className="p-2 border border-border rounded-lg text-muted-foreground hover:text-red-500 hover:border-red-500/40 transition disabled:opacity-50 cursor-pointer"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
