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
  Globe,
  ShieldAlert,
  Scale,
} from "lucide-react";
import { getDb, withRetry } from "@/lib/db";
import { newsletter } from "@/db/schema";
import { createSeoMeta } from "@/lib/seo";
import { getCdpReceiptFn } from "@/lib/compliance";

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
  loader: async () => await getCdpReceiptFn(),
  head: () => {
    const { meta, links } = createSeoMeta({
      title: "Politique de Confidentialité (Loi n° 2008-12 CDP Sénégal) | The Village Podor",
      description:
        "Politique officielle de protection des données personnelles conforme à la Loi sénégalaise n° 2008-12 du 25 janvier 2008 (CDP Sénégal — www.cdp.sn) pour The Village Podor, NANN-K et le Festival Les Blues du Fleuve.",
      ogTitle: "Protection des Données Personnelles (CDP Sénégal) — The Village Podor",
      ogDescription:
        "Finalités des formulaires, consentement Art. 33, durées Art. 35, transferts hors Sénégal Art. 49–51 et exercice de vos droits (Art. 58–69).",
      canonical: "https://levillagepodor.com/confidentialite",
    });
    return { meta, links };
  },
  component: ConfidentialitePage,
});

function ConfidentialitePage() {
  const { unsubscribe } = Route.useSearch();
  const { receiptNumber } = Route.useLoaderData();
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
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-sky-400/35 bg-sky-500/15 text-sky-300 text-xs font-extrabold uppercase tracking-[0.22em] mb-5">
            <ShieldCheck size={15} className="text-sky-400" />
            <span>République du Sénégal · Loi n° 2008-12 (CDP)</span>
          </div>
          <h1 className="luxury-text text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight text-white mb-5">
            Protection des <span className="text-sky-400">Données Personnelles</span>
          </h1>
          <p className="text-base sm:text-lg text-white/80 font-serif leading-relaxed max-w-2xl">
            Le Centre Culturel <strong>The Village Podor</strong> (projet <strong>NANN-K</strong> /{" "}
            <strong>Daande Lenol</strong>) et le Festival <strong>Les Blues du Fleuve</strong>{" "}
            appliquent strictement la <strong>Loi sénégalaise n° 2008-12 du 25 janvier 2008</strong>{" "}
            sous le contrôle de la{" "}
            <strong>Commission de Protection des Données Personnelles (CDP Sénégal)</strong>.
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
            <span className="text-xs uppercase tracking-widest text-sky-300/80 font-bold">
              Mise à jour : Décembre 2026
            </span>
          </div>
        </div>
      </section>

      {/* Corps de la Politique de Confidentialité */}
      <section className="container-page py-16 md:py-20 max-w-4xl space-y-8">
        {/* 1. Responsable du traitement */}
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
                Responsable du Traitement &amp; Statut CDP
              </h2>
            </div>
          </div>
          <div className="text-sm sm:text-base text-muted-foreground font-serif leading-relaxed space-y-3">
            <p>
              Le responsable du traitement des données à caractère personnel collectées sur{" "}
              <strong>https://levillagepodor.com</strong> est le{" "}
              <strong>Centre Culturel The Village Podor — Projet NANN-K / Daande Lenol</strong>.
            </p>
            <div className="grid sm:grid-cols-3 gap-3 pt-2 font-sans text-xs">
              <div className="p-3.5 rounded-2xl bg-muted/50 border border-border flex items-start gap-2.5">
                <MapPin size={15} className="text-primary shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-foreground">Adresse</strong>
                  <span>Avenue Cheikh Oumar TALL, Podor, Sénégal</span>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-muted/50 border border-border flex items-start gap-2.5">
                <Mail size={15} className="text-primary shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-foreground">Contact Données (CDP)</strong>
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
                  <strong className="block text-foreground">Téléphones</strong>
                  <a href="tel:+221339179481" className="block hover:text-foreground">
                    +221 33 917 94 81
                  </a>
                  <a href="tel:+221774967531" className="block hover:text-foreground">
                    +221 77 496 75 31
                  </a>
                </div>
              </div>
            </div>
            <p className="text-xs text-muted-foreground pt-1 font-sans">
              <strong>Déclaration CDP :</strong>{" "}
              {receiptNumber
                ? `Numéro de récépissé officiel enregistré : ${receiptNumber}.`
                : "Dossier de déclaration préalable en cours d'enregistrement auprès de la CDP (www.cdp.sn)."}
            </p>
          </div>
        </article>

        {/* 2. Cadre Légal Sénégalais */}
        <article className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Scale size={20} />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-primary block">
                Article 02
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                Cadre Juridique de la République du Sénégal
              </h2>
            </div>
          </div>
          <p className="text-sm sm:text-base text-muted-foreground font-serif leading-relaxed">
            Tous les traitements effectués sur cette plateforme obéissent exclusivement aux
            principes fixés par la{" "}
            <strong>
              Loi n° 2008-12 du 25 janvier 2008 portant sur la protection des données à caractère
              personnel
            </strong>{" "}
            et son décret d&apos;application n° 2008-721 du 30 juin 2008, sous la supervision de la{" "}
            <strong>Commission de Protection des Données Personnelles (CDP Sénégal)</strong> (
            <a
              href="https://www.cdp.sn"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary font-semibold hover:underline"
            >
              www.cdp.sn
            </a>
            ) : consentement préalable (Art. 33), loyauté et finalité déterminée (Art. 34),
            exactitude et durée limitée (Art. 35), confidentialité et sécurité technique (Art.
            70–71).
          </p>
        </article>

        {/* 3. Finalités exactes & Consentement Art. 33 */}
        <article className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Database size={20} />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-primary block">
                Article 03 · Consentement Explicite (Art. 33)
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                Finalités Exactes par Formulaire &amp; Données Collectées
              </h2>
            </div>
          </div>
          <p className="text-sm sm:text-base text-muted-foreground font-serif leading-relaxed">
            Conformément à l&apos;<strong>Article 33 de la Loi n° 2008-12</strong>, aucune donnée
            personnelle n&apos;est enregistrée sans votre{" "}
            <strong>consentement libre, éclairé et explicite</strong> recueilli par case à cocher
            obligatoire avant soumission :
          </p>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              {
                title: "Formulaire de Contact (/contact)",
                fields: "Nom complet, email, sujet et message.",
                purpose:
                  "Finalité unique : répondre aux demandes d'information, partenariats culturels, candidatures artistiques et demandes presse.",
              },
              {
                title: "Candidatures Formations NANN-K (/formations)",
                fields: "Prénom, nom, email, téléphone, parcours choisi et motivations.",
                purpose:
                  "Finalité unique : évaluer la candidature pédagogique et contacter les candidats retenus pour les formations à Podor.",
              },
              {
                title: "Newsletter & Alerte Festival (Pied de page / #cap-2027)",
                fields: "Adresse email uniquement.",
                purpose:
                  "Finalité unique : diffusion d'informations culturelles et actualités du Festival Les Blues du Fleuve (désinscription libre à tout moment).",
              },
              {
                title: "Assistant Virtuel BluesBot",
                fields: "Questions saisies pendant la conversation.",
                purpose:
                  "Réponse instantanée aux questions pratiques sur le site. Aucun historique de discussion n'est conservé dans notre base de données.",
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
            Engagement strict : vos données ne sont ni vendues, ni louées, ni cédées à des fins de
            prospection commerciale par des tiers.
          </p>
        </article>

        {/* 4. Exclusion des données sensibles (Article 20) & Absence de fichiers */}
        <article className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <ShieldAlert size={20} />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-primary block">
                Article 04 · Interdiction des Données Sensibles (Art. 20)
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                Minimisation &amp; Absence de Pièces Jointes / Données Sensibles
              </h2>
            </div>
          </div>
          <ul className="space-y-2.5 text-sm sm:text-base text-muted-foreground font-serif leading-relaxed list-disc pl-5">
            <li>
              <strong>Données sensibles exclues (Article 20, Loi n° 2008-12) :</strong> le site ne
              collecte ni ne sollicite aucune donnée relative à l&apos;état de santé, à la
              biométrie, aux opinions politiques, aux convictions religieuses ou philosophiques, à
              l&apos;origine raciale ou ethnique, ni aux antécédents judiciaires. Les visiteurs sont
              invités à ne jamais en mentionner dans les champs de texte libre.
            </li>
            <li>
              <strong>Aucun téléversement de fichiers :</strong> aucun document d&apos;identité,
              photographie privée ou curriculum vitae n&apos;est collecté ni stocké sur le site.
            </li>
          </ul>
        </article>

        {/* 5. Durée de conservation (Article 35) */}
        <article className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Clock size={20} />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-primary block">
                Article 05 · Conservation Limitée (Art. 35)
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                Durées de Conservation Appliquées
              </h2>
            </div>
          </div>
          <ul className="space-y-2 text-sm sm:text-base text-muted-foreground font-serif leading-relaxed list-disc pl-5">
            <li>
              <strong>Messages de contact :</strong> conservés le temps du traitement de votre
              demande et supprimés au plus tard après <strong>12 mois</strong>.
            </li>
            <li>
              <strong>Candidatures aux formations non retenues :</strong> supprimées au plus tard{" "}
              <strong>6 mois</strong> après la clôture de l&apos;évaluation.
            </li>
            <li>
              <strong>Candidatures retenues ou en suivi pédagogique :</strong> conservées au maximum{" "}
              <strong>24 mois</strong> pendant le parcours de formation.
            </li>
            <li>
              <strong>Liste Newsletter :</strong> conservée jusqu&apos;au retrait du consentement
              (désinscription immédiate ci-dessous).
            </li>
          </ul>
        </article>

        {/* 6. Transferts transfrontaliers hors Sénégal (Articles 49 à 51) */}
        <article className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Globe size={20} />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-primary block">
                Article 06 · Flux Transfrontaliers (Art. 49 à 51)
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                Hébergement &amp; Sous-Traitants Cloud hors Sénégal
              </h2>
            </div>
          </div>
          <p className="text-sm sm:text-base text-muted-foreground font-serif leading-relaxed">
            En application des <strong>Articles 49 à 51 de la Loi n° 2008-12</strong>, nous vous
            informons en toute transparence que l&apos;hébergement technique et l&apos;acheminement
            des courriels reposent sur des prestataires situés hors du territoire sénégalais :
          </p>
          <div className="overflow-x-auto rounded-2xl border border-border">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-muted/70 text-foreground uppercase text-[10px] font-extrabold tracking-wider">
                <tr>
                  <th className="p-3.5">Sous-traitant</th>
                  <th className="p-3.5">Pays / Zone</th>
                  <th className="p-3.5">Rôle technique &amp; données</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-serif text-muted-foreground">
                <tr>
                  <td className="p-3.5 font-sans font-bold text-foreground">Cloudflare, Inc.</td>
                  <td className="p-3.5">États-Unis / Edge mondial</td>
                  <td className="p-3.5">
                    Hébergement Workers, base D1 (formulaires, articles), Turnstile anti-bot et
                    limitation de requêtes.
                  </td>
                </tr>
                <tr>
                  <td className="p-3.5 font-sans font-bold text-foreground">Resend, Inc.</td>
                  <td className="p-3.5">États-Unis</td>
                  <td className="p-3.5">
                    Envoi chiffré TLS des accusés de réception (Contact/Formations) et lettres
                    d&apos;information.
                  </td>
                </tr>
                <tr>
                  <td className="p-3.5 font-sans font-bold text-foreground">Google LLC</td>
                  <td className="p-3.5">États-Unis</td>
                  <td className="p-3.5">
                    API Gemini (BluesBot en transit sans base D1), vidéos{" "}
                    <code className="font-mono text-xs">youtube-nocookie.com</code> et polices
                    Google Fonts.
                  </td>
                </tr>
                <tr>
                  <td className="p-3.5 font-sans font-bold text-foreground">
                    OpenStreetMap Foundation
                  </td>
                  <td className="p-3.5">Royaume-Uni / UE</td>
                  <td className="p-3.5">
                    Affichage de la carte de localisation de Podor sur la page{" "}
                    <Link to="/contact" className="text-primary hover:underline">
                      /contact
                    </Link>
                    .
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </article>

        {/* 7. Sécurité technique (Article 71) & Cookies honnêtes */}
        <article className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Cookie size={20} />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-primary block">
                Article 07 · Sécurité (Art. 71) &amp; Politique Cookies
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                Sécurité Technique &amp; Zéro Pistage Publicitaire
              </h2>
            </div>
          </div>
          <ul className="space-y-2.5 text-sm sm:text-base text-muted-foreground font-serif leading-relaxed list-disc pl-5">
            <li>
              <strong>Aucun traceur publicitaire :</strong> ce site n&apos;utilise ni Google
              Analytics, ni Meta Pixel, ni cookie publicitaire ou de profilage.
            </li>
            <li>
              <strong>Cookies strictement techniques uniquement :</strong>{" "}
              <code className="text-xs font-mono">csrf_token</code> (protection des formulaires,
              24h) et <code className="text-xs font-mono">admin_session</code> (réservé aux
              administrateurs connectés, 7 jours), configurés en{" "}
              <code className="text-xs font-mono">HttpOnly</code>,{" "}
              <code className="text-xs font-mono">SameSite=Lax</code> et{" "}
              <code className="text-xs font-mono">Secure</code> en production.
            </li>
            <li>
              <strong>Stockage local de confort :</strong> préférences de langue (FR/EN), thème
              clair/sombre et fermeture du bandeau d&apos;installation PWA (dans le navigateur
              uniquement).
            </li>
            <li>
              <strong>Protection technique (Art. 71) :</strong> chiffrement HTTPS/TLS permanent
              (HSTS), en-têtes <code className="text-xs font-mono">X-Frame-Options: DENY</code> et{" "}
              <code className="text-xs font-mono">nosniff</code>, hachage des mots de passe admin
              avec <code className="text-xs font-mono">bcrypt</code> (coût 12) et masquage des
              adresses email dans les journaux serveur.
            </li>
          </ul>
        </article>

        {/* 8. Droits des personnes (Articles 58 à 69) */}
        <article className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <UserCheck size={20} />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-primary block">
                Article 08 · Vos Droits (Art. 58 à 69)
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                Accès, Rectification, Opposition &amp; Suppression
              </h2>
            </div>
          </div>
          <p className="text-sm sm:text-base text-muted-foreground font-serif leading-relaxed">
            Conformément aux <strong>Articles 58 à 69 de la Loi n° 2008-12</strong>, toute personne
            physique dispose d&apos;un droit d&apos;interrogation, d&apos;accès, de rectification,
            d&apos;opposition pour motif légitime et de <strong>suppression définitive</strong> de
            ses données personnelles. Pour exercer vos droits, adressez votre demande en indiquant
            l&apos;email ou le numéro de téléphone concerné à :{" "}
            <a
              href="mailto:contact@levillagepodor.com?subject=Exercice%20des%20droits%20-%20Loi%202008-12%20CDP"
              className="text-primary font-bold hover:underline"
            >
              contact@levillagepodor.com
            </a>{" "}
            (ou par téléphone au <strong>+221 33 917 94 81</strong>). Votre dossier est traité et
            supprimé dans les plus brefs délais. En cas de difficulté, vous pouvez saisir la{" "}
            <strong>Commission de Protection des Données Personnelles (CDP Sénégal)</strong> sur{" "}
            <a
              href="https://www.cdp.sn"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary font-semibold hover:underline"
            >
              www.cdp.sn
            </a>
            .
          </p>
        </article>

        {/* 9. Module de désinscription immédiate Newsletter */}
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
                Droit d&apos;opposition immédiat (Art. 68)
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                Se désinscrire de la Newsletter
              </h2>
            </div>
          </div>
          <p className="text-sm text-white/80 font-serif leading-relaxed">
            Saisissez votre adresse email ci-dessous pour la supprimer immédiatement et
            définitivement de notre liste de diffusion :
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

        <div className="pt-4 flex flex-wrap justify-center gap-3">
          <Link
            to="/mentions-legales"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card hover:bg-muted text-foreground px-7 py-3.5 text-xs font-bold uppercase tracking-widest transition"
          >
            <span>Mentions Légales</span>
          </Link>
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
