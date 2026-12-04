/* eslint-disable @typescript-eslint/no-explicit-any */
import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { getDb } from "@/lib/db";
import { contacts } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { useMemo, useState } from "react";
import {
  Mail,
  Calendar,
  CheckCircle2,
  Archive,
  Download,
  Search,
  Reply,
  Trash2,
} from "lucide-react";
import { requireAuth } from "@/lib/session-middleware";

export const getContactsFn = createServerFn({ method: "GET" }).handler(async () => {
  await requireAuth();
  const db = getDb();
  const allContacts = await db.select().from(contacts).orderBy(desc(contacts.dateEnvoi));
  return allContacts;
});

export const updateContactStatusFn = createServerFn({ method: "POST" })
  .validator((data: { id: number; status: "non_lu" | "lu" | "traite" }) => data)
  .handler(async ({ data }) => {
    await requireAuth();
    const db = getDb();
    await db.update(contacts).set({ statut: data.status }).where(eq(contacts.id, data.id));
    return { success: true };
  });

export const deleteContactFn = createServerFn({ method: "POST" })
  .validator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    await requireAuth();
    const db = getDb();
    await db.delete(contacts).where(eq(contacts.id, data.id));
    return { success: true };
  });

export const Route = createFileRoute("/admin/contacts")({
  loader: async () => await getContactsFn(),
  component: AdminContactsPage,
});

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? "").replace(/"/g, '""');
  return `"${str}"`;
}

function AdminContactsPage() {
  const allContacts = Route.useLoaderData() as Awaited<ReturnType<typeof getContactsFn>>;
  const [statusFilter, setStatusFilter] = useState<"tous" | "non_lu" | "lu" | "traite">("tous");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredContacts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allContacts.filter((item: any) => {
      if (statusFilter !== "tous" && item.statut !== statusFilter) return false;
      if (!q) return true;
      return (
        String(item.nom).toLowerCase().includes(q) ||
        String(item.email).toLowerCase().includes(q) ||
        String(item.sujet).toLowerCase().includes(q) ||
        String(item.message).toLowerCase().includes(q)
      );
    });
  }, [allContacts, statusFilter, searchQuery]);

  const counts = useMemo(
    () => ({
      tous: allContacts.length,
      non_lu: allContacts.filter((c: any) => c.statut === "non_lu").length,
      lu: allContacts.filter((c: any) => c.statut === "lu").length,
      traite: allContacts.filter((c: any) => c.statut === "traite").length,
    }),
    [allContacts],
  );

  const handleStatusChange = async (id: number, status: "non_lu" | "lu" | "traite") => {
    await updateContactStatusFn({ data: { id, status } });
    window.location.reload();
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Supprimer définitivement ce message et ses données personnelles ?")) {
      return;
    }
    await deleteContactFn({ data: { id } });
    window.location.reload();
  };

  const handleExportCsv = () => {
    const headers = ["ID", "Nom", "Email", "Sujet", "Message", "Statut", "Date d'envoi"];
    const rows: unknown[][] = filteredContacts.map((item: any) => [
      item.id,
      item.nom,
      item.email,
      item.sujet,
      item.message,
      item.statut,
      new Date(item.dateEnvoi).toLocaleDateString("fr-FR"),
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
    a.download = `messages-the-village-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold font-display uppercase tracking-tight">Messages</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {filteredContacts.length} message(s) affiché(s) sur {allContacts.length}
          </p>
        </div>

        {allContacts.length > 0 && (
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

      {allContacts.length > 0 && (
        <div className="flex flex-col md:flex-row gap-3 justify-between">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { key: "tous", label: `Tous (${counts.tous})` },
                { key: "non_lu", label: `Non lus (${counts.non_lu})` },
                { key: "lu", label: `Lus (${counts.lu})` },
                { key: "traite", label: `Traités (${counts.traite})` },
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
              placeholder="Filtrer par nom, sujet..."
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-border bg-card text-sm outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
        </div>
      )}

      {filteredContacts.length === 0 ? (
        <div className="text-center py-12 bg-card border border-border rounded-xl">
          <p className="text-muted-foreground">Aucun message correspondant.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredContacts.map((contact: any) => (
            <div key={contact.id} className="bg-card border border-border p-4 md:p-6 rounded-xl">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-4 gap-2">
                <div>
                  <h3 className="font-bold text-foreground flex items-center gap-2 text-sm md:text-base">
                    {contact.nom}
                    {contact.statut === "non_lu" && (
                      <span className="w-2 h-2 bg-red-500 rounded-full" title="Non lu" />
                    )}
                  </h3>
                  <a
                    href={`mailto:${contact.email}`}
                    className="text-sm text-primary hover:underline flex items-center gap-1 mt-1"
                  >
                    <Mail size={14} />
                    {contact.email}
                  </a>
                </div>
                <span className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar size={14} />
                  {new Date(contact.dateEnvoi).toLocaleDateString("fr-FR", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <p className="text-sm font-semibold text-primary mb-2">{contact.sujet}</p>
              <p className="text-muted-foreground mb-4 whitespace-pre-line">{contact.message}</p>
              <div className="flex items-center gap-2 flex-wrap">
                <a
                  href={`mailto:${contact.email}?subject=${encodeURIComponent(`Re: ${contact.sujet} — The Village Podor`)}&body=${encodeURIComponent(`Bonjour ${contact.nom},\n\nMerci pour votre message concernant "${contact.sujet}".\n\nCordialement,\nL'équipe The Village Podor`)}`}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium bg-sky-500/10 text-sky-600 hover:bg-sky-500 hover:text-white transition"
                >
                  <Reply size={15} />
                  <span>Répondre par email</span>
                </a>
                <button
                  onClick={() => handleStatusChange(contact.id, "lu")}
                  disabled={contact.statut === "lu"}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                    contact.statut === "lu"
                      ? "bg-emerald-500/10 text-emerald-600 cursor-default"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  <CheckCircle2 size={16} />
                  Lu
                </button>
                <button
                  onClick={() => handleStatusChange(contact.id, "traite")}
                  disabled={contact.statut === "traite"}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                    contact.statut === "traite"
                      ? "bg-primary/10 text-primary cursor-default"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  <Archive size={16} />
                  Traité
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(contact.id)}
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
