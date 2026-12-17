import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import {
  ShieldCheck,
  Save,
  Trash2,
  UserX,
  Download,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Clock,
  Database,
} from "lucide-react";
import {
  getComplianceOverviewFn,
  saveCdpReceiptFn,
  purgeExpiredDataFn,
  erasePersonDataFn,
  generateCdpTechnicalAnnex,
} from "@/lib/compliance";

export const Route = createFileRoute("/admin/conformite-cdp")({
  loader: async () => await getComplianceOverviewFn(),
  component: AdminConformiteCdpPage,
});

function AdminConformiteCdpPage() {
  const overview = Route.useLoaderData();
  const router = useRouter();

  const [receiptInput, setReceiptInput] = useState(overview.receiptNumber ?? "");
  const [savingReceipt, setSavingReceipt] = useState(false);
  const [receiptFeedback, setReceiptFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [purging, setPurging] = useState(false);
  const [purgeFeedback, setPurgeFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [eraseIdentifier, setEraseIdentifier] = useState("");
  const [erasing, setErasing] = useState(false);
  const [eraseFeedback, setEraseFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const totalExpired =
    overview.expired.contactsOver12m +
    overview.expired.rejectedInscriptionsOver6m +
    overview.expired.otherInscriptionsOver24m;

  const handleSaveReceipt = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingReceipt(true);
    setReceiptFeedback(null);
    try {
      const res = await saveCdpReceiptFn({ data: { receiptNumber: receiptInput } });
      setReceiptFeedback({
        type: "success",
        text: res.receiptNumber
          ? `Récépissé CDP "${res.receiptNumber}" enregistré et affiché publiquement sur /mentions-legales et /confidentialite.`
          : "Récépissé CDP retiré (mention « Déclaration en cours » affichée publiquement).",
      });
      await router.invalidate();
    } catch (err) {
      setReceiptFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Erreur lors de l'enregistrement.",
      });
    } finally {
      setSavingReceipt(false);
    }
  };

  const handlePurgeExpired = async () => {
    if (
      !window.confirm(
        `Confirmer la purge définitive de ${totalExpired} dossier(s) ayant dépassé leur durée de conservation légale (Art. 35, Loi n° 2008-12) ?`,
      )
    ) {
      return;
    }
    setPurging(true);
    setPurgeFeedback(null);
    try {
      const res = await purgeExpiredDataFn();
      setPurgeFeedback({
        type: "success",
        text: `Purge effectuée : ${res.deleted.total} dossier(s) supprimé(s) (${res.deleted.contacts} message(s), ${res.deleted.rejectedInscriptions} candidature(s) refusée(s) > 6 mois, ${res.deleted.otherInscriptions} dossier(s) > 24 mois).`,
      });
      await router.invalidate();
    } catch (err) {
      setPurgeFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Erreur lors de la purge.",
      });
    } finally {
      setPurging(false);
    }
  };

  const handleErasePerson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eraseIdentifier.trim()) return;
    if (
      !window.confirm(
        `Effacer définitivement TOUTES les données associées à "${eraseIdentifier.trim()}" dans Messages, Inscriptions et Newsletter (Articles 62–69) ?`,
      )
    ) {
      return;
    }
    setErasing(true);
    setEraseFeedback(null);
    try {
      const res = await erasePersonDataFn({ data: { identifier: eraseIdentifier } });
      setEraseFeedback({
        type: "success",
        text: `Effacement terminé : ${res.deleted.total} enregistrement(s) supprimé(s) (${res.deleted.contacts} contact(s), ${res.deleted.inscriptions} inscription(s), ${res.deleted.newsletter} abonnement(s) newsletter).`,
      });
      setEraseIdentifier("");
      await router.invalidate();
    } catch (err) {
      setEraseFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Erreur lors de l'effacement.",
      });
    } finally {
      setErasing(false);
    }
  };

  const handleDownloadAnnex = () => {
    const content = generateCdpTechnicalAnnex({
      receiptNumber: overview.receiptNumber,
      counts: overview.counts,
    });
    const blob = new Blob(["\uFEFF", content], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Annexe_Technique_CDP.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-2">
            <ShieldCheck size={14} />
            <span>République du Sénégal · Loi n° 2008-12</span>
          </div>
          <h2 className="text-3xl font-bold font-display uppercase tracking-tight">
            Conformité CDP (Loi 2008-12)
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Pilotage du récépissé CDP, durées légales de conservation (Art. 35), droit à
            l&apos;effacement (Art. 62–69) et annexe technique.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadAnnex}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs font-extrabold uppercase tracking-wider shadow-lg shadow-primary/20 transition cursor-pointer self-start md:self-auto"
        >
          <Download size={16} />
          <span>Télécharger Annexe_Technique_CDP.txt</span>
        </button>
      </div>

      {/* Synthèse volumétrie D1 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Messages Contact", value: overview.counts.contacts },
          { label: "Inscriptions Formations", value: overview.counts.inscriptions },
          { label: "Abonnés Newsletter", value: overview.counts.newsletter },
          { label: "Comptes Admin", value: overview.counts.admins },
        ].map((stat) => (
          <div key={stat.label} className="bg-card border border-border rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs text-muted-foreground font-semibold uppercase tracking-wider">
              <span>{stat.label}</span>
              <Database size={14} className="text-primary" />
            </div>
            <div className="text-3xl font-display font-black text-foreground mt-1">
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* 1. Numéro officiel de Récépissé CDP */}
      <section className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-bold text-foreground">
              1. Numéro de Récépissé CDP (www.cdp.sn)
            </h3>
            <p className="text-sm text-muted-foreground">
              Dès obtention du récépissé après déclaration sur{" "}
              <a
                href="https://www.cdp.sn"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary font-semibold hover:underline"
              >
                www.cdp.sn
              </a>
              , saisissez-le ici : il s&apos;affichera automatiquement sur les pages publiques.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold shrink-0">
            <Link
              to="/mentions-legales"
              className="inline-flex items-center gap-1 text-primary hover:underline"
            >
              <span>/mentions-legales</span>
              <ExternalLink size={12} />
            </Link>
            <Link
              to="/confidentialite"
              className="inline-flex items-center gap-1 text-primary hover:underline"
            >
              <span>/confidentialite</span>
              <ExternalLink size={12} />
            </Link>
          </div>
        </div>

        <form onSubmit={handleSaveReceipt} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={receiptInput}
            onChange={(e) => setReceiptInput(e.target.value)}
            placeholder="Ex: N° 2026-0412/CDP (laisser vide si en attente)"
            className="flex-1 bg-background border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30"
          />
          <button
            type="submit"
            disabled={savingReceipt}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs font-bold uppercase tracking-wider transition disabled:opacity-50 cursor-pointer shrink-0"
          >
            <Save size={15} />
            <span>{savingReceipt ? "Enregistrement..." : "Enregistrer"}</span>
          </button>
        </form>

        {receiptFeedback && (
          <p
            className={`text-xs font-semibold flex items-center gap-2 ${
              receiptFeedback.type === "success" ? "text-emerald-600" : "text-red-600"
            }`}
          >
            {receiptFeedback.type === "success" ? (
              <CheckCircle2 size={15} />
            ) : (
              <AlertCircle size={15} />
            )}
            <span>{receiptFeedback.text}</span>
          </p>
        )}
      </section>

      {/* 2. Purge des données dépassant la durée légale (Art. 35) */}
      <section className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
              <Clock size={18} className="text-primary" />
              <span>2. Purge Durées de Conservation (Article 35)</span>
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              Supprime en 1 clic les données échues : messages de contact &gt; 12 mois, candidatures
              refusées &gt; 6 mois et autres dossiers &gt; 24 mois.
            </p>
          </div>
          <button
            type="button"
            onClick={handlePurgeExpired}
            disabled={purging || totalExpired === 0}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-wider transition disabled:opacity-40 cursor-pointer shrink-0"
          >
            <Trash2 size={15} />
            <span>
              {purging ? "Purge en cours..." : `Purger les données expirées (${totalExpired})`}
            </span>
          </button>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-xl bg-muted/40 border border-border">
            <span className="text-xs font-semibold text-muted-foreground block">
              Messages Contact &gt; 12 mois
            </span>
            <span className="text-2xl font-display font-black text-foreground">
              {overview.expired.contactsOver12m}
            </span>
          </div>
          <div className="p-4 rounded-xl bg-muted/40 border border-border">
            <span className="text-xs font-semibold text-muted-foreground block">
              Candidatures refusées &gt; 6 mois
            </span>
            <span className="text-2xl font-display font-black text-foreground">
              {overview.expired.rejectedInscriptionsOver6m}
            </span>
          </div>
          <div className="p-4 rounded-xl bg-muted/40 border border-border">
            <span className="text-xs font-semibold text-muted-foreground block">
              Autres candidatures &gt; 24 mois
            </span>
            <span className="text-2xl font-display font-black text-foreground">
              {overview.expired.otherInscriptionsOver24m}
            </span>
          </div>
        </div>

        {purgeFeedback && (
          <p
            className={`text-xs font-semibold flex items-center gap-2 ${
              purgeFeedback.type === "success" ? "text-emerald-600" : "text-red-600"
            }`}
          >
            {purgeFeedback.type === "success" ? (
              <CheckCircle2 size={15} />
            ) : (
              <AlertCircle size={15} />
            )}
            <span>{purgeFeedback.text}</span>
          </p>
        )}
      </section>

      {/* 3. Droit à l'effacement ciblé par email ou téléphone (Articles 62 à 69) */}
      <section className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
        <div>
          <h3 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
            <UserX size={18} className="text-primary" />
            <span>3. Droit à l&apos;Effacement d&apos;une Personne (Articles 62 à 69)</span>
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            Saisissez l&apos;adresse email ou le numéro de téléphone d&apos;un citoyen demandant la
            suppression de ses données pour effacer immédiatement toutes ses traces dans Messages,
            Inscriptions et Newsletter.
          </p>
        </div>

        <form onSubmit={handleErasePerson} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            required
            value={eraseIdentifier}
            onChange={(e) => setEraseIdentifier(e.target.value)}
            placeholder="Email (ex: citoyen@exemple.com) ou téléphone (ex: 774967531)"
            className="flex-1 bg-background border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30"
          />
          <button
            type="submit"
            disabled={erasing}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-wider transition disabled:opacity-50 cursor-pointer shrink-0"
          >
            <Trash2 size={15} />
            <span>{erasing ? "Suppression..." : "Effacer toutes ses données"}</span>
          </button>
        </form>

        {eraseFeedback && (
          <p
            className={`text-xs font-semibold flex items-center gap-2 ${
              eraseFeedback.type === "success" ? "text-emerald-600" : "text-red-600"
            }`}
          >
            {eraseFeedback.type === "success" ? (
              <CheckCircle2 size={15} />
            ) : (
              <AlertCircle size={15} />
            )}
            <span>{eraseFeedback.text}</span>
          </p>
        )}
      </section>
    </div>
  );
}
