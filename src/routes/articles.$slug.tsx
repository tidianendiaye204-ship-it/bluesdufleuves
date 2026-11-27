import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Calendar, Share2, Check, Ticket, Compass } from "lucide-react";
import { useState } from "react";
import { getArticleBySlugFn } from "@/lib/articles";
import { createSeoMeta } from "@/lib/seo";
import { OptimizedImage } from "@/components/OptimizedImage";

export const Route = createFileRoute("/articles/$slug")({
  loader: async ({ params }) => {
    const article = await getArticleBySlugFn({ data: { slug: params.slug } });
    return { article, slug: params.slug };
  },
  head: ({ loaderData }) => {
    const article = loaderData?.article;
    const slug = loaderData?.slug ?? "";
    const title = article
      ? `${article.title} | Actualités The Village Podor`
      : "Actualités | The Village Podor";
    const description =
      article?.excerpt ??
      "Suivez toute l'actualité culturelle du centre The Village Podor et du festival Les Blues du Fleuve.";
    const ogImage = article?.imageUrl || "/festival-baba-maal.webp";

    const { meta, links } = createSeoMeta({
      title,
      description,
      ogTitle: title,
      ogDescription: description,
      ogImage,
      canonical: `https://levillagepodor.com/articles/${encodeURIComponent(slug)}`,
    });

    return { meta, links };
  },
  component: ArticleDetailPage,
});

function ArticleDetailPage() {
  const { article } = Route.useLoaderData();
  const [copied, setCopied] = useState(false);

  if (!article) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center bg-background px-4 pt-28 pb-20">
        <div className="max-w-lg text-center bg-card border border-border rounded-3xl p-8 sm:p-12 shadow-xl">
          <span className="inline-block px-3.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-extrabold uppercase tracking-widest mb-4">
            Actualités The Village
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-black uppercase tracking-tight text-foreground mb-3">
            Article introuvable
          </h1>
          <p className="text-muted-foreground font-serif mb-8">
            Cet article n&apos;est plus disponible ou son adresse a été modifiée.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-white text-xs font-bold uppercase tracking-widest hover:bg-primary/90 transition"
            >
              <ArrowLeft size={15} />
              <span>Retour à l&apos;accueil</span>
            </Link>
            <Link
              to="/blues-du-fleuve"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-border bg-background text-foreground text-xs font-bold uppercase tracking-widest hover:border-primary/50 transition"
            >
              <Compass size={15} />
              <span>Découvrir le Festival</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const formattedDate = new Date(article.publishedAt).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const paragraphs = article.content
    .split(/\n\s*\n/)
    .map((p: string) => p.trim())
    .filter(Boolean);

  const handleCopyLink = async () => {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleWhatsAppShare = () => {
    if (typeof window === "undefined") return;
    const text = `${article.title} — ${window.location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <article className="bg-background min-h-screen pb-24">
      {/* En-tête éditorial Bleu Fleuve */}
      <header className="relative bg-[#04111f] text-white pt-28 pb-16 md:pt-36 md:pb-24 border-b border-white/10 overflow-hidden">
        <div className="absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-sky-500/15 blur-3xl pointer-events-none" />
        <div className="container-page max-w-4xl mx-auto relative z-10">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky-300 hover:text-white transition-colors mb-8"
          >
            <ArrowLeft size={15} />
            <span>Retour aux actualités</span>
          </Link>

          <div className="flex flex-wrap items-center gap-3 mb-5">
            <span className="px-3.5 py-1 rounded-full bg-sky-500/20 border border-sky-400/35 text-sky-300 text-[11px] font-extrabold uppercase tracking-widest">
              {article.category}
            </span>
            <span className="flex items-center gap-1.5 text-xs text-white/70 font-medium">
              <Calendar size={13} className="text-sky-400" />
              {formattedDate}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl md:text-6xl font-black leading-tight tracking-tight">
            {article.title}
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-white/80 font-serif leading-relaxed">
            {article.excerpt}
          </p>
        </div>
      </header>

      {/* Image principale sans rognage destructif */}
      <div className="container-page max-w-4xl mx-auto -mt-8 relative z-20 mb-12">
        <div className="rounded-3xl overflow-hidden border border-border bg-[#04111f] shadow-2xl">
          <OptimizedImage
            src={article.imageUrl}
            alt={article.title}
            className="w-full h-auto max-h-[68vh] object-contain mx-auto block"
            priority
          />
        </div>
      </div>

      {/* Corps de l'article */}
      <div className="container-page max-w-3xl mx-auto">
        <div className="space-y-6 text-foreground/90 font-serif text-lg sm:text-xl leading-relaxed">
          {paragraphs.map((para: string, idx: number) => (
            <p key={idx} className="whitespace-pre-line">
              {para}
            </p>
          ))}
        </div>

        {/* Barre de partage & Actions */}
        <div className="mt-14 pt-8 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase tracking-wider transition cursor-pointer"
            >
              <Share2 size={14} />
              <span>Partager sur WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-border bg-card hover:border-primary/40 text-foreground text-xs font-bold uppercase tracking-wider transition cursor-pointer"
            >
              {copied ? <Check size={14} className="text-emerald-500" /> : <Share2 size={14} />}
              <span>{copied ? "Lien copié !" : "Copier le lien"}</span>
            </button>
          </div>

          <Link
            to="/billetterie"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-sky-500 hover:bg-sky-400 text-white text-xs font-extrabold uppercase tracking-widest shadow-lg shadow-sky-500/20 transition"
          >
            <Ticket size={14} />
            <span>Billetterie 2026</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
