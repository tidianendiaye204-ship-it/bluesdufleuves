import { createFileRoute, Link } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { useEffect, useState } from "react";
import {
  ShieldCheck,
  Lock,
  Database,
  Cookie,
  UserCheck,
  Clock,
  Building2,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import { getDb, withRetry } from "@/lib/db";
import { newsletter } from "@/db/schema";
import { createSeoMeta } from "@/lib/seo";

const unsubscribeSchema = z.object({
  email: z.string().trim().toLowerCase().email("Veuillez saisir une adresse email valide."),
});

export const unsubscribeNewsletterFn = createServerFn({ method: "POST" })
  .validator((data: z.infer<typeof unsubscribeSchema>) => unsubscribeSchema.parse(data))
  .handler(async ({ data }) => {
    try {
      const db = getDb();
      await withRetry(async () => {
        await db.delete(newsletter).where(eq(newsletter.email, data.email));
      });
      return {
        success: true,
        message:
          "Votre adresse email a bien été retirée de notre liste de diffusion (si elle y figurait).",
      };
    } catch {
      return {
        success: false,
        message:
          "Service temporairement indisponible. Veuillez réessayer ou nous écrire par email.",
      };
    }
  });

export const Route = createFileRoute("/confidentialite")({
  validateSearch: (search: Record<string, unknown>): { unsubscribe?: string } => ({
    unsubscribe: typeof search.unsubscribe === "string" ? search.unsubscribe : undefined,
  }),
  head: () => {
    const { meta, links } = createSeoMeta({
      title: "Politique de Confidentialité & Mentions Légales | The Village Podor",
      description:
        "Politique de protection des données personnelles (Loi sénégalaise n° 2008-12 / CDP & RGPD) et mentions légales du centre culturel The Village Podor et du Festival Les Blues du Fleuve.",
      ogTitle: "Protection des Données & Mentions Légales — The Village Podor",
      ogDescription:
        "Découvrez nos engagements pour la confidentialité, la sécurité de vos données personnelles et l'exercice de vos droits.",
      canonical: "https://levillagepodor.com/confidentialite",
    });
    return { meta, links };
  },
  component: ConfidentialitePage,
});

function ConfidentialitePage() {
  const { unsubscribe } = Route.useSearch();
  const [unsubEmail, setUnsubEmail] = useState(unsubscribe ?? "");
  const [unsubStatus, setUnsubStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [unsubMsg, setUnsubMsg] = useState("");

  useEffect(() => {
    if (unsubscribe) {
      setUnsubEmail(unsubscribe);
      document.getElementById("desinscription")?.scrollIntoView({ behavior: "smooth" });
    }
  }, [unsubscribe]);

  const handleUnsubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnsubStatus("loading");
    setUnsubMsg("");
    try {
      const res = await unsubscribeNewsletterFn({ data: { email: unsubEmail } });
      setUnsubStatus(res.success ? "success" : "error");
      setUnsubMsg(res.message);
      if (res.success) setUnsubEmail("");
    } catch {
      setUnsubStatus("error");
      setUnsubMsg("Une erreur est survenue. Veuillez réessayer.");
    }
  };

  return (
    <div className="bg-background min-h-screen">
      {/* En-tête Bleu Fleuve */}
      <section className="relative bg-[#04111f] text-white pt-32 pb-20 border-b border-sky-400/20 overflow-hidden">
        <div className="absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-sky-500/12 blur-3xl pointer-events-none" />
        <div className="container-page relative z-10 max-w-4xl">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-sky-400/35 bg-sky-500/15 text-sky-300 text-xs font-extrabold uppercase tracking-[0.25em] mb-5">
            <ShieldCheck size={15} className="text-sky-400" />
            <span>Loi n° 2008-12 (CDP Sénégal) &amp; RGPD</span>
          </div>
          <h1 className="luxury-text text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight text-white mb-5">
            Confidentialité &amp; <span className="text-sky-400">Données Personnelles</span>
          </h1>
          <p className="text-base sm:text-lg text-white/80 font-serif leading-relaxed max-w-2xl">
            Le Centre Culturel <strong>The Village Podor</strong>, le mouvement{" "}
            <strong>NANN-K</strong> et le Festival <strong>Les Blues du Fleuve</strong>{" "}
            s&apos;engagent à protéger votre vie privée, sans aucun pistage publicitaire ni revente
            de vos données.
          </p>
          <p className="text-xs uppercase tracking-widest text-sky-300/80 font-bold mt-6">
            Dernière mise à jour : Décembre 2026
          </p>
        </div>
      </section>

      {/* Corps de la Politique & Mentions Légales */}
      <section className="container-page py-16 md:py-20 max-w-4xl space-y-8">
        {/* 1. Mentions Légales & Responsable du traitement */}
        <article className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Building2 size={20} />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-primary block">
                Article 01
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                Mentions Légales &amp; Responsable du Traitement
              </h2>
            </div>
          </div>
          <div className="text-sm sm:text-base text-muted-foreground font-serif leading-relaxed space-y-3">
            <p>
              Le site <strong>levillagepodor.com</strong> est édité par le{" "}
              <strong>Centre Culturel The Village — Projet NANN-K / Daande Lenol</strong>,
              responsable du traitement des données à caractère personnel collectées sur cette
              plateforme.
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
                <Mail size={15} className="text-primary shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-foreground">Contact Données</strong>
                  <a
                    href="mailto:contact@levillagepodor.com"
                    className="text-primary hover:underline"
                  >
                    contact@levillagepodor.com
                  </a>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-muted/50 border border-border flex items-start gap-2.5">
                <Phone size={15} className="text-primary shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-foreground">Téléphone</strong>
                  <a href="tel:+221339179481" className="hover:text-foreground">
                    +221 33 917 94 81
                  </a>
                </div>
              </div>
            </div>
            <p className="text-xs text-muted-foreground pt-1">
              <strong>Hébergement technique :</strong> Cloudflare, Inc. (infrastructure cloud
              sécurisée par chiffrement HTTPS/TLS et base de données isolée Cloudflare D1).
            </p>
          </div>
        </article>

        {/* 2. Cadre Légal */}
        <article className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <ShieldCheck size={20} />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-primary block">
                Article 02
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                Cadre Juridique Applicable
              </h2>
            </div>
          </div>
          <p className="text-sm sm:text-base text-muted-foreground font-serif leading-relaxed">
            Tout traitement de données personnelles effectué sur ce site respecte strictement la{" "}
            <strong>Loi sénégalaise n° 2008-12 du 25 janvier 2008</strong> portant sur la protection
            des données à caractère personnel (sous l&apos;égide de la{" "}
            <strong>Commission de Protection des Données Personnelles — CDP Sénégal</strong>), ainsi
            que les principes internationaux du{" "}
            <strong>Règlement Général sur la Protection des Données (RGPD — UE 2016/679)</strong>{" "}
            pour nos visiteurs de la diaspora et de l&apos;international : licéité, loyauté,
            transparence et minimisation des données.
          </p>
        </article>

        {/* 3. Données collectées et finalités */}
        <article className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Database size={20} />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-primary block">
                Article 03
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                Données Collectées &amp; Finalités
              </h2>
            </div>
          </div>
          <p className="text-sm sm:text-base text-muted-foreground font-serif leading-relaxed">
            Nous ne collectons que les informations que vous nous transmettez volontairement, sur la
            base de votre <strong>consentement explicite</strong> :
          </p>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              {
                title: "Formulaire de Contact",
                fields: "Nom complet, adresse email, sujet et message.",
                purpose:
                  "Répondre uniquement à votre demande d'information, de partenariat ou d'accréditation presse.",
              },
              {
                title: "Candidatures aux Formations NANN-K",
                fields: "Prénom, nom, email, téléphone, programme choisi et lettre de motivation.",
                purpose:
                  "Étudier votre dossier pédagogique et vous contacter concernant les sessions de formation à Podor.",
              },
              {
                title: "Inscription à la Newsletter",
                fields: "Adresse email uniquement.",
                purpose:
                  "Vous envoyer les actualités culturelles de The Village Podor et du Festival Les Blues du Fleuve.",
              },
              {
                title: "Assistant Virtuel BluesBot",
                fields: "Questions saisies dans la fenêtre de discussion.",
                purpose:
                  "Réponse instantanée aux questions pratiques. Aucune conversation n'est enregistrée dans notre base de données.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-border bg-muted/35 p-4 space-y-1.5"
              >
                <h3 className="font-display text-base font-bold text-foreground">{item.title}</h3>
                <p className="text-xs text-primary font-semibold">{item.fields}</p>
                <p className="text-xs sm:text-sm text-muted-foreground font-serif leading-relaxed">
                  {item.purpose}
                </p>
              </div>
            ))}
          </div>
          <p className="text-xs sm:text-sm font-semibold text-foreground pt-1">
            Engagement absolu : vos données personnelles ne sont jamais vendues, louées ni cédées à
            des tiers commerciaux.
          </p>
        </article>

        {/* 4. Cookies, Vidéos & Sécurité */}
        <article className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Cookie size={20} />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-primary block">
                Article 04
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                Absence de Pistage, Cookies Techniques &amp; Sécurité
              </h2>
            </div>
          </div>
          <ul className="space-y-2.5 text-sm sm:text-base text-muted-foreground font-serif leading-relaxed list-disc pl-5">
            <li>
              <strong>Zéro cookie publicitaire ni traceur analytique :</strong> nous
              n&apos;utilisons ni Google Analytics, ni Meta Pixel, ni régie publicitaire tierce.
            </li>
            <li>
              <strong>Cookies strictement nécessaires :</strong> seuls des cookies techniques de
              sécurité (jeton anti-CSRF <code className="text-xs font-mono">csrf_token</code> et
              session d&apos;administration protégée en{" "}
              <code className="text-xs font-mono">HttpOnly</code> /{" "}
              <code className="text-xs font-mono">SameSite=Lax</code>) ainsi que vos préférences
              locales d&apos;affichage (thème clair/sombre et langue FR/EN) sont utilisés.
            </li>
            <li>
              <strong>Vidéos en mode confidentialité avancée :</strong> les vidéos officielles sont
              intégrées via <code className="text-xs font-mono">youtube-nocookie.com</code> afin de
              limiter le dépôt de cookies par YouTube avant lecture.
            </li>
            <li>
              <strong>Protection anti-abus :</strong> nos formulaires sont protégés par{" "}
              <strong>Cloudflare Turnstile</strong> (alternative respectueuse de la vie privée aux
              CAPTCHAs traditionnels) et les emails transactionnels sont acheminés de façon chiffrée
              via <strong>Resend</strong>.
            </li>
          </ul>
        </article>

        {/* 5. Durée de conservation */}
        <article className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Clock size={20} />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-primary block">
                Article 05
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                Durée de Conservation
              </h2>
            </div>
          </div>
          <ul className="space-y-2 text-sm sm:text-base text-muted-foreground font-serif leading-relaxed list-disc pl-5">
            <li>
              <strong>Messages de contact :</strong> conservés le temps du traitement de votre
              demande et supprimés au plus tard sous <strong>12 mois</strong>.
            </li>
            <li>
              <strong>Candidatures aux formations :</strong> conservées pendant la durée du cycle de
              sélection et de suivi pédagogique (maximum <strong>24 mois</strong>), sauf demande de
              suppression immédiate de votre part.
            </li>
            <li>
              <strong>Abonnement Newsletter :</strong> conservé uniquement jusqu&apos;à votre
              désinscription (possible à tout moment ci-dessous en un clic).
            </li>
          </ul>
        </article>

        {/* 6. Droits des utilisateurs */}
        <article className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <UserCheck size={20} />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-primary block">
                Article 06
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                Vos Droits (Accès, Rectification, Opposition &amp; Suppression)
              </h2>
            </div>
          </div>
          <p className="text-sm sm:text-base text-muted-foreground font-serif leading-relaxed">
            Conformément à la loi sénégalaise n° 2008-12 et au RGPD, vous disposez à tout moment
            d&apos;un <strong>droit d&apos;accès</strong>, de <strong>rectification</strong>, de{" "}
            <strong>portabilité</strong>, d&apos;<strong>opposition</strong> et de{" "}
            <strong>suppression définitive (droit à l&apos;oubli)</strong> des données vous
            concernant. Pour exercer vos droits, écrivez simplement à{" "}
            <a
              href="mailto:contact@levillagepodor.com?subject=Exercice%20de%20mes%20droits%20-%20Donn%C3%A9es%20personnelles"
              className="text-primary font-bold hover:underline"
            >
              contact@levillagepodor.com
            </a>{" "}
            : votre demande sera traitée dans un délai maximum de 30 jours. Vous disposez également
            du droit de saisir la <strong>CDP Sénégal</strong> (Commission de Protection des Données
            Personnelles).
          </p>
        </article>

        {/* 7. Module de désinscription immédiate Newsletter */}
        <article
          id="desinscription"
          className="rounded-3xl border border-sky-400/35 bg-[#04111f] text-white p-6 sm:p-8 shadow-xl space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-sky-500/20 border border-sky-400/35 text-sky-300 flex items-center justify-center shrink-0">
              <Lock size={20} />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-sky-300 block">
                Libre-service immédiat
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                Se désinscrire de la Newsletter
              </h2>
            </div>
          </div>
          <p className="text-sm text-white/80 font-serif leading-relaxed">
            Saisissez votre adresse email ci-dessous pour la supprimer immédiatement et
            définitivement de notre liste d&apos;envoi :
          </p>
          <form onSubmit={handleUnsubscribe} className="flex flex-col sm:flex-row gap-3 pt-1">
            <input
              type="email"
              required
              value={unsubEmail}
              onChange={(e) => setUnsubEmail(e.target.value)}
              placeholder="votre@email.com"
              className="flex-1 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm text-white placeholder:text-white/45 outline-none focus:border-sky-400"
            />
            <button
              type="submit"
              disabled={unsubStatus === "loading"}
              className="rounded-full bg-sky-500 hover:bg-sky-400 px-6 py-3 text-xs font-extrabold uppercase tracking-widest text-white transition disabled:opacity-50 cursor-pointer shrink-0"
            >
              {unsubStatus === "loading" ? "Traitement..." : "Supprimer mon email"}
            </button>
          </form>
          {unsubMsg && (
            <p
              className={`text-xs font-semibold flex items-center gap-2 pt-1 ${
                unsubStatus === "success" ? "text-emerald-400" : "text-red-400"
              }`}
            >
              {unsubStatus === "success" ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
              <span>{unsubMsg}</span>
            </p>
          )}
        </article>

        <div className="pt-4 flex justify-center">
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-full bg-primary hover:bg-primary/90 text-white px-7 py-3.5 text-xs font-extrabold uppercase tracking-widest shadow-lg shadow-primary/20 transition"
          >
            <span>Contacter notre équipe</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  );
}
