import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Scale,
  Building2,
  Server,
  Copyright,
  FileCheck2,
  ShieldCheck,
  Landmark,
  MapPin,
  Mail,
  Phone,
  ArrowRight,
} from "lucide-react";
import { createSeoMeta } from "@/lib/seo";
import { getCdpReceiptFn } from "@/lib/compliance";

export const Route = createFileRoute("/mentions-legales")({
  loader: async () => await getCdpReceiptFn(),
  head: () => {
    const { meta, links } = createSeoMeta({
      title: "Mentions Légales (Loi n° 2008-08) | The Village Podor",
      description:
        "Mentions légales conformes à la Loi sénégalaise n° 2008-08 sur les transactions électroniques et à la Loi n° 2008-12 (CDP) du site The Village Podor — NANN-K — Festival Les Blues du Fleuve.",
      ogTitle: "Mentions Légales — The Village Podor",
      ogDescription:
        "Informations légales officielles de The Village Podor, hébergement, propriété intellectuelle et droit sénégalais applicable.",
      canonical: "https://levillagepodor.com/mentions-legales",
    });
    return { meta, links };
  },
  component: MentionsLegalesPage,
});

function MentionsLegalesPage() {
  const { receiptNumber } = Route.useLoaderData();

  return (
    <div className="bg-background min-h-screen">
      {/* En-tête Bleu Fleuve */}
      <section className="relative bg-[#04111f] text-white pt-32 pb-20 border-b border-sky-400/20 overflow-hidden">
        <div className="absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-sky-500/12 blur-3xl pointer-events-none" />
        <div className="container-page relative z-10 max-w-4xl">
          <div className="inline-flex flex-wrap items-center gap-2 px-4 py-1.5 rounded-full border border-sky-400/35 bg-sky-500/15 text-sky-300 text-xs font-extrabold uppercase tracking-[0.22em] mb-5">
            <Scale size={15} className="text-sky-400" />
            <span>République du Sénégal · Loi n° 2008-08 &amp; Loi n° 2008-12</span>
          </div>
          <h1 className="luxury-text text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight text-white mb-5">
            Mentions <span className="text-sky-400">Légales</span>
          </h1>
          <p className="text-base sm:text-lg text-white/80 font-serif leading-relaxed max-w-2xl">
            Informations obligatoires d&apos;identification, d&apos;hébergement et de propriété
            intellectuelle du portail <strong>levillagepodor.com</strong>, régies par le droit de la
            République du Sénégal.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-bold text-sky-200">
              <ShieldCheck size={14} className="text-sky-400" />
              <span>
                Récépissé CDP :{" "}
                {receiptNumber
                  ? receiptNumber
                  : "Déclaration en cours auprès de la CDP (www.cdp.sn)"}
              </span>
            </span>
          </div>
        </div>
      </section>

      <section className="container-page py-16 md:py-20 max-w-4xl space-y-8">
        {/* Article 01 : Éditeur */}
        <article className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Building2 size={20} />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-primary block">
                Article 01 · Identification (Loi n° 2008-08)
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                Éditeur du Site
              </h2>
            </div>
          </div>
          <div className="text-sm sm:text-base text-muted-foreground font-serif leading-relaxed space-y-3">
            <p>
              Le site <strong>https://levillagepodor.com</strong> est édité par le{" "}
              <strong>Centre Culturel The Village Podor — Projet NANN-K / Daande Lenol</strong>,
              initié par <strong>Baaba Maal</strong>, et dédié à la promotion culturelle, à la
              formation professionnelle et au{" "}
              <strong>Festival International Les Blues du Fleuve</strong> (en co-production avec{" "}
              <strong>MARVA Group</strong>).
            </p>
            <div className="grid sm:grid-cols-3 gap-3 pt-2 font-sans text-xs">
              <div className="p-3.5 rounded-2xl bg-muted/50 border border-border flex items-start gap-2.5">
                <MapPin size={15} className="text-primary shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-foreground">Siège</strong>
                  <span>Avenue Cheikh Oumar TALL, Podor, Sénégal</span>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-muted/50 border border-border flex items-start gap-2.5">
                <Phone size={15} className="text-primary shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-foreground">Téléphones</strong>
                  <a href="tel:+221339179481" className="block hover:text-foreground">
                    +221 33 917 94 81
                  </a>
                  <a href="tel:+221774967531" className="block hover:text-foreground">
                    +221 77 496 75 31
                  </a>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-muted/50 border border-border flex items-start gap-2.5">
                <Mail size={15} className="text-primary shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-foreground">Email officiel</strong>
                  <a
                    href="mailto:contact@levillagepodor.com"
                    className="text-primary hover:underline"
                  >
                    contact@levillagepodor.com
                  </a>
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* Article 02 : Hébergeurs réels */}
        <article className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Server size={20} />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-primary block">
                Article 02
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                Hébergement &amp; Prestataires Techniques
              </h2>
            </div>
          </div>
          <ul className="space-y-2.5 text-sm sm:text-base text-muted-foreground font-serif leading-relaxed list-disc pl-5">
            <li>
              <strong>Hébergeur principal &amp; base de données :</strong>{" "}
              <strong>Cloudflare, Inc.</strong> (Cloudflare Workers &amp; base SQLite Cloudflare D1
              — 101 Townsend St, San Francisco, CA 94107, États-Unis —{" "}
              <a
                href="https://www.cloudflare.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                www.cloudflare.com
              </a>
              ).
            </li>
            <li>
              <strong>
                Acheminement des e-mails transactionnels et lettres d&apos;information :
              </strong>{" "}
              <strong>Resend, Inc.</strong> (États-Unis — chiffrement TLS).
            </li>
            <li>
              <strong>Services complémentaires affichés sur certaines pages :</strong>{" "}
              <strong>Google LLC</strong> (API Gemini pour l&apos;assistant BluesBot sans stockage
              en base, lecteurs vidéo{" "}
              <code className="text-xs font-mono">youtube-nocookie.com</code> et polices Google
              Fonts) et <strong>OpenStreetMap Foundation</strong> (carte interactive sur{" "}
              <Link to="/contact" className="text-primary hover:underline">
                /contact
              </Link>
              ).
            </li>
          </ul>
        </article>

        {/* Article 03 : Propriété intellectuelle */}
        <article className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Copyright size={20} />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-primary block">
                Article 03
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                Propriété Intellectuelle &amp; Crédits Médias
              </h2>
            </div>
          </div>
          <p className="text-sm sm:text-base text-muted-foreground font-serif leading-relaxed">
            L&apos;ensemble des contenus publiés sur <strong>levillagepodor.com</strong> (textes,
            identités visuelles, logos <em>The Village</em>, <em>Les Blues du Fleuve</em> et{" "}
            <em>NANN-K</em>, photographies officielles créditées <strong>NANN-K Media</strong>,
            enregistrements sonores et séquences vidéo) est protégé par la législation en vigueur
            sur le droit d&apos;auteur et la propriété intellectuelle applicable au Sénégal et par
            les conventions internationales (notamment l&apos;Accord de Bangui révisé de
            l&apos;OAPI). Toute reproduction, diffusion ou exploitation commerciale sans
            autorisation écrite préalable est interdite.
          </p>
        </article>

        {/* Article 04 : Conditions d'utilisation & Responsabilité */}
        <article className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <FileCheck2 size={20} />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-primary block">
                Article 04
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                Conditions d&apos;Utilisation &amp; Responsabilité
              </h2>
            </div>
          </div>
          <p className="text-sm sm:text-base text-muted-foreground font-serif leading-relaxed">
            L&apos;accès au site est gratuit et ouvert à tout visiteur. L&apos;éditeur
            s&apos;efforce de fournir des informations exactes et actualisées sur le centre
            culturel, la programmation artistique et les formations NANN-K, tout en se réservant le
            droit de mettre à jour les contenus à tout moment. L&apos;utilisateur s&apos;engage à ne
            pas perturber le fonctionnement technique de la plateforme ni à soumettre de contenus
            illicites, injurieux ou contraires à l&apos;ordre public via les formulaires ou
            l&apos;assistant automatisé BluesBot.
          </p>
        </article>

        {/* Article 05 : Protection des données (Loi n° 2008-12 - CDP) */}
        <article className="rounded-3xl border border-sky-400/35 bg-[#04111f] text-white p-6 sm:p-8 shadow-xl space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-sky-500/20 border border-sky-400/35 text-sky-300 flex items-center justify-center shrink-0">
              <ShieldCheck size={20} />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-sky-300 block">
                Article 05 · Loi n° 2008-12
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                Données Personnelles &amp; Déclaration CDP
              </h2>
            </div>
          </div>
          <p className="text-sm sm:text-base text-white/85 font-serif leading-relaxed">
            Les traitements de données à caractère personnel mis en œuvre via ce site respectent la{" "}
            <strong>Loi sénégalaise n° 2008-12 du 25 janvier 2008</strong> sous le contrôle de la{" "}
            <strong>Commission de Protection des Données Personnelles (CDP Sénégal)</strong> —{" "}
            <a
              href="https://www.cdp.sn"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-300 hover:underline font-semibold"
            >
              www.cdp.sn
            </a>
            .
          </p>
          <p className="text-xs sm:text-sm text-sky-200 font-semibold">
            Statut CDP :{" "}
            {receiptNumber
              ? `Traitement enregistré — Récépissé CDP N° ${receiptNumber}`
              : "Dossier de déclaration en cours d'enregistrement auprès de la CDP."}
          </p>
          <div className="pt-1">
            <Link
              to="/confidentialite"
              className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sky-300 hover:text-white transition"
            >
              <span>Consulter la Politique de Confidentialité complète</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </article>

        {/* Article 06 : Droit applicable & Juridiction */}
        <article className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Landmark size={20} />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-primary block">
                Article 06
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                Droit Applicable &amp; Juridictions Compétentes
              </h2>
            </div>
          </div>
          <p className="text-sm sm:text-base text-muted-foreground font-serif leading-relaxed">
            Les présentes mentions légales, l&apos;utilisation du site et tout litige relatif à son
            contenu ou aux services numériques proposés sont soumis exclusivement au{" "}
            <strong>droit de la République du Sénégal</strong> (notamment la Loi n° 2008-08 sur les
            transactions électroniques et la Loi n° 2008-12 sur la protection des données
            personnelles). À défaut de règlement amiable, les{" "}
            <strong>juridictions compétentes de la République du Sénégal</strong> sont seules
            compétentes.
          </p>
        </article>

        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link
            to="/confidentialite"
            className="inline-flex items-center gap-2 rounded-full bg-primary hover:bg-primary/90 text-white px-7 py-3.5 text-xs font-extrabold uppercase tracking-widest shadow-lg shadow-primary/20 transition"
          >
            <span>Politique de Confidentialité</span>
            <ArrowRight size={15} />
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card hover:bg-muted text-foreground px-7 py-3.5 text-xs font-bold uppercase tracking-widest transition"
          >
            <span>Contacter l&apos;équipe</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
