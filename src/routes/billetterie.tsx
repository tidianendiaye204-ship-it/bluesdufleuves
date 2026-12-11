import { createFileRoute, Link } from "@tanstack/react-router";
import { Calendar, MapPin, ArrowLeft, Compass, Phone } from "lucide-react";
import { FESTIVAL_CONFIG } from "@/config/festival";
import { createSeoMeta } from "@/lib/seo";

export const Route = createFileRoute("/billetterie")({
  head: () => {
    const { meta, links } = createSeoMeta({
      title: "Informations Festival | The Village Podor - Blues du Fleuve",
      description:
        "Retrouvez le programme et les informations pratiques de la 18ème édition du festival Les Blues du Fleuve à Podor et Ndioum.",
      canonical: "https://levillagepodor.com/blues-du-fleuve",
    });

    return {
      meta: [...meta, { name: "robots", content: "noindex, follow" }],
      links,
    };
  },
  component: BilletterieClosedPage,
});

function BilletterieClosedPage() {
  return (
    <div className="min-h-[82vh] flex items-center justify-center bg-[#04111f] text-white px-4 pt-28 pb-20 relative overflow-hidden">
      <div className="absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-sky-500/15 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full bg-primary/25 blur-3xl pointer-events-none" />

      <div className="max-w-xl w-full rounded-3xl border border-sky-400/30 bg-white/[0.04] backdrop-blur-xl p-8 sm:p-12 text-center shadow-2xl relative z-10">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-500/15 border border-sky-400/35 text-sky-300 text-xs font-extrabold uppercase tracking-[0.25em] mb-6">
          <Calendar size={14} />
          <span>{FESTIVAL_CONFIG.editionTexte}</span>
        </span>

        <h1 className="font-display text-3xl sm:text-4xl font-black uppercase tracking-tight mb-4">
          Merci à tous · <span className="text-sky-400">Cap sur 2027</span>
        </h1>

        <p className="text-white/80 font-serif text-base sm:text-lg leading-relaxed mb-6">
          La <strong>{FESTIVAL_CONFIG.editionTexte}</strong> du Festival International Les Blues du
          Fleuve ({FESTIVAL_CONFIG.dateTexte} à <strong>{FESTIVAL_CONFIG.location}</strong>)
          s&apos;est achevée avec succès. Découvrez dès maintenant les nouvelles photos officielles
          et rendez-vous en décembre 2027 pour la 19ème édition !
        </p>

        <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-sky-300 font-bold mb-8">
          <MapPin size={14} />
          <span>{FESTIVAL_CONFIG.location}</span>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <Link
            to="/blues-du-fleuve"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-sky-500 hover:bg-sky-400 text-white text-xs font-extrabold uppercase tracking-widest shadow-lg shadow-sky-500/25 transition"
          >
            <Compass size={15} />
            <span>Voir le Festival &amp; Programme</span>
          </Link>
          <Link
            to="/contact"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold uppercase tracking-widest transition"
          >
            <Phone size={15} />
            <span>Nous contacter</span>
          </Link>
        </div>

        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-white/60 hover:text-white transition"
          >
            <ArrowLeft size={13} />
            <span>Retour à l&apos;accueil</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
