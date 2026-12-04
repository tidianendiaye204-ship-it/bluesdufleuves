/* eslint-disable @typescript-eslint/no-explicit-any */
import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { getDb } from "@/lib/db";
import { inscriptions } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { useMemo, useState } from "react";
import {
  Mail,
  Calendar,
  Phone,
  CheckCircle2,
  XCircle,
  Download,
  MessageCircle,
  Search,
  Trash2,
} from "lucide-react";
import { requireAuth } from "@/lib/session-middleware";

export const getInscriptionsFn = createServerFn({ method: "GET" }).handler(async () => {
  await requireAuth();
  const db = getDb();
  const allInscriptions = await db
    .select()
    .from(inscriptions)
    .orderBy(desc(inscriptions.dateInscription));
  return allInscriptions;
});

export const updateInscriptionStatusFn = createServerFn({ method: "POST" })
  .validator((data: { id: number; status: "en_attente" | "accepte" | "refuse" }) => data)
  .handler(async ({ data }) => {
    await requireAuth();
    const db = getDb();
    await db.update(inscriptions).set({ statut: data.status }).where(eq(inscriptions.id, data.id));
    return { success: true };
  });

export const deleteInscriptionFn = createServerFn({ method: "POST" })
  .validator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    await requireAuth();
    const db = getDb();
    await db.delete(inscriptions).where(eq(inscriptions.id, data.id));
    return { success: true };
  });

export const Route = createFileRoute("/admin/inscriptions")({
  loader: async () => await getInscriptionsFn(),
  component: AdminInscriptionsPage,
});

function buildWhatsAppUrl(rawPhone: string, prenom: string, formation: string): string {
  let digits = rawPhone.replace(/[^\d]/g, "");
  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  } else if (digits.length === 9 && /^[37]/.test(digits)) {
    digits = `221${digits}`;
  }
  const msg = `Bonjour ${prenom}, suite à votre candidature à la formation « ${formation} » au centre The Village / NANN-K à Podor : `;
  return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
}

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? "").replace(/"/g, '""');
  return `"${str}"`;
}

function AdminInscriptionsPage() {
  const allInscriptions = Route.useLoaderData() as Awaited<ReturnType<typeof getInscriptionsFn>>;
  const [statusFilter, setStatusFilter] = useState<"tous" | "en_attente" | "accepte" | "refuse">(
    "tous",
  );
  const [searchQuery, setSearchQuery] = useState("");

  const filteredInscriptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allInscriptions.filter((item: any) => {
      if (statusFilter !== "tous" && item.statut !== statusFilter) return false;
      if (!q) return true;
      const fullName = `${item.prenom} ${item.nom}`.toLowerCase();
      return (
        fullName.includes(q) ||
        String(item.formation).toLowerCase().includes(q) ||
        String(item.email).toLowerCase().includes(q) ||
        String(item.tel).toLowerCase().includes(q)
      );
    });
  }, [allInscriptions, statusFilter, searchQuery]);

  const handleStatusChange = async (id: number, status: "en_attente" | "accepte" | "refuse") => {
    await updateInscriptionStatusFn({ data: { id, status } });
    window.location.reload();
  };

  const handleDelete = async (id: number) => {
    if (
      !window.confirm("Supprimer définitivement cette candidature et ses données personnelles ?")
    ) {
      return;
    }
    await deleteInscriptionFn({ data: { id } });
    window.location.reload();
  };

  const handleExportCsv = () => {
    const headers = [
      "ID",
      "Prénom",
      "Nom",
      "Email",
      "Téléphone",
      "Formation",
      "Statut",
      "Date d'inscription",
      "Motivation",
    ];
    const rows: unknown[][] = filteredInscriptions.map((item: any) => [
      item.id,
      item.prenom,
      item.nom,
      item.email,
      item.tel,
      item.formation,
      item.statut,
      new Date(item.dateInscription).toLocaleDateString("fr-FR"),
      item.motivation,
    ]);

    const csvContent =
      "\uFEFF" +
      [
        headers.map(escapeCsvCell).join(";"),
        ...rows.map((r) => r.map(escapeCsvCell).join(";")),
      ].join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `inscriptions-nannk-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const counts = useMemo(() => {
    return {
      tous: allInscriptions.length,
      en_attente: allInscriptions.filter((i: any) => i.statut === "en_attente").length,
      accepte: allInscriptions.filter((i: any) => i.statut === "accepte").length,
      refuse: allInscriptions.filter((i: any) => i.statut === "refuse").length,
    };
  }, [allInscriptions]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold font-display uppercase tracking-tight">
            Inscriptions Formations
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {filteredInscriptions.length} candidature(s) affichée(s) sur {allInscriptions.length}
          </p>
        </div>

        {allInscriptions.length > 0 && (
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-lg text-sm font-bold hover:bg-primary/90 transition cursor-pointer shrink-0"
          >
            <Download size={16} />
            <span>Exporter en Excel (CSV)</span>
          </button>
        )}
      </div>

      {/* Barre de filtres et recherche */}
      {allInscriptions.length > 0 && (
        <div className="flex flex-col md:flex-row gap-3 justify-between">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { key: "tous", label: `Toutes (${counts.tous})` },
                { key: "en_attente", label: `En attente (${counts.en_attente})` },
                { key: "accepte", label: `Acceptées (${counts.accepte})` },
                { key: "refuse", label: `Refusées (${counts.refuse})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                  statusFilter === tab.key
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-card border border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative md:w-72">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filtrer par nom, formation..."
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-border bg-card text-sm outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
        </div>
      )}

      {filteredInscriptions.length === 0 ? (
        <div className="text-center py-12 bg-card border border-border rounded-xl">
          <p className="text-muted-foreground">Aucune candidature correspondante.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredInscriptions.map((inscription: any) => (
            <div
              key={inscription.id}
              className="bg-card border border-border p-4 md:p-6 rounded-xl"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-4 gap-2">
                <div>
                  <h3 className="font-bold text-foreground flex items-center gap-2 text-sm md:text-base">
                    {inscription.prenom} {inscription.nom}
                    {inscription.statut === "en_attente" && (
                      <span
                        className="w-2 h-2 bg-sky-500 rounded-full"
                        title="En attente de décision"
                      />
                    )}
                  </h3>
                  <div className="flex flex-wrap items-center gap-4 mt-2 text-sm">
                    <a
                      href={`mailto:${inscription.email}`}
                      className="text-primary hover:underline flex items-center gap-1"
                    >
                      <Mail size={14} />
                      {inscription.email}
                    </a>
                    <a
                      href={`tel:${inscription.tel}`}
                      className="text-muted-foreground hover:text-foreground flex items-center gap-1"
                    >
                      <Phone size={14} />
                      {inscription.tel}
                    </a>
                    <a
                      href={buildWhatsAppUrl(
                        inscription.tel,
                        inscription.prenom,
                        inscription.formation,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 text-xs font-bold transition"
                    >
                      <MessageCircle size={13} />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
                <span className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar size={14} />
                  {new Date(inscription.dateInscription).toLocaleDateString("fr-FR", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>
              <p className="text-lg font-bold text-primary mb-2">{inscription.formation}</p>
              <p className="text-muted-foreground mb-4 whitespace-pre-line">
                {inscription.motivation}
              </p>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => handleStatusChange(inscription.id, "accepte")}
                  disabled={inscription.statut === "accepte"}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                    inscription.statut === "accepte"
                      ? "bg-emerald-500/10 text-emerald-600 cursor-default"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  <CheckCircle2 size={16} />
                  Accepté
                </button>
                <button
                  onClick={() => handleStatusChange(inscription.id, "refuse")}
                  disabled={inscription.statut === "refuse"}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                    inscription.statut === "refuse"
                      ? "bg-red-500/10 text-red-600 cursor-default"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  <XCircle size={16} />
                  Refusé
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(inscription.id)}
                  className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-red-500/10 text-red-600 hover:bg-red-500 hover:text-white transition cursor-pointer"
                >
                  <Trash2 size={15} />
                  <span>Supprimer</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
