import { createServerFn } from "@tanstack/react-start";
import { and, eq, inArray, lt, ne, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb, withRetry, type Database } from "@/lib/db";
import { admins, contacts, inscriptions, newsletter, siteSettings } from "@/db/schema";
import { requireAuth } from "@/lib/session-middleware";
import { logger, maskEmail } from "@/lib/logger";

export const CDP_RECEIPT_KEY = "cdp_receipt_number";

export const RETENTION_MONTHS = {
  contacts: 12,
  rejectedInscriptions: 6,
  inscriptions: 24,
} as const;

export const newsletterSubscribeSchema = z.object({
  email: z.string().trim().toLowerCase().email("Veuillez saisir une adresse email valide."),
  consentement: z.boolean().refine((val) => val === true, {
    message: "Veuillez accepter la politique de confidentialité pour vous inscrire.",
  }),
});

export const cdpReceiptSchema = z.object({
  receiptNumber: z
    .string()
    .trim()
    .max(120, "Le numéro de récépissé ne doit pas dépasser 120 caractères."),
});

export const erasePersonSchema = z.object({
  identifier: z.string().trim().min(3, "Veuillez saisir un email ou un numéro de téléphone."),
});

/**
 * Calcule la date limite de conservation en soustrayant un nombre de mois à la date courante.
 */
export function computeRetentionCutoff(months: number, now: Date = new Date()): Date {
  const cutoff = new Date(now.getTime());
  cutoff.setMonth(cutoff.getMonth() - months);
  return cutoff;
}

/**
 * Extrait uniquement les chiffres d'un numéro de téléphone pour permettre la correspondance.
 */
export function normalizePhoneDigits(raw: string): string {
  return (raw || "").replace(/[^\d]/g, "");
}

/**
 * Génère le contenu texte pré-rempli de l'Annexe Technique CDP (Loi n° 2008-12).
 */
export function generateCdpTechnicalAnnex(params: {
  receiptNumber: string | null;
  counts: {
    contacts: number;
    inscriptions: number;
    newsletter: number;
    admins: number;
  };
  generatedAt?: Date;
}): string {
  const dateStr = (params.generatedAt ?? new Date()).toLocaleString("fr-FR", {
    timeZone: "Africa/Dakar",
    dateStyle: "full",
    timeStyle: "short",
  });
  const receiptLabel = params.receiptNumber?.trim()
    ? params.receiptNumber.trim()
    : "En cours d'enregistrement (à compléter dès réception sur www.cdp.sn)";

  return [
    "================================================================================",
    "ANNEXE TECHNIQUE DE CONFORMITE - COMMISSION DE PROTECTION DES DONNEES PERSONNELLES (CDP)",
    "Republique du Senegal - Loi n° 2008-12 du 25 janvier 2008 & Loi n° 2008-08",
    "Autorite de controle : www.cdp.sn",
    "================================================================================",
    `Date de generation : ${dateStr} (Heure de Dakar)`,
    `Statut / Numero de Recepisse CDP : ${receiptLabel}`,
    "",
    "1. IDENTITE DU RESPONSABLE DU TRAITEMENT",
    "--------------------------------------------------------------------------------",
    "- Entite / Plateforme : Centre Culturel The Village Podor - Projet NANN-K / Daande Lenol",
    "- Evenement associe : Festival International Les Blues du Fleuve (co-production MARVA Group)",
    "- Adresse physique : Avenue Cheikh Oumar TALL, Podor, Senegal",
    "- Telephones : +221 33 917 94 81 / +221 77 496 75 31",
    "- Email dedie a l'exercice des droits : contact@levillagepodor.com",
    "- Domaine principal : https://levillagepodor.com",
    "",
    "2. TRAITEMENTS DECLARÉS, BASES DE DONNEES & VOLUMETRIE ACTUELLE (D1)",
    "--------------------------------------------------------------------------------",
    `a) Formulaire de contact (/contact -> table 'contacts') : ${params.counts.contacts} dossier(s)`,
    "   Donnees : nom complet, adresse email, sujet, message, date d'envoi, statut.",
    "   Finalite : reponse aux demandes d'information, partenariats, presse et culture.",
    "",
    `b) Candidatures Formations NANN-K (/formations -> table 'inscriptions') : ${params.counts.inscriptions} dossier(s)`,
    "   Donnees : prenom, nom, email, telephone, formation choisie, motivation, date, statut.",
    "   Finalite : etude et suivi pedagogique des candidatures aux formations gratuites a Podor.",
    "",
    `c) Liste de diffusion & Alerte Festival (Footer / #cap-2027 -> table 'newsletter') : ${params.counts.newsletter} abonne(s)`,
    "   Donnees : adresse email uniquement.",
    "   Finalite : information sur les actualites du centre et du festival (desinscription 1-clic).",
    "",
    `d) Administration securisee (/admin -> tables 'admins' & 'sessions') : ${params.counts.admins} compte(s)`,
    "   Finalite : gestion editoriale et traitement des demandes par les personnes habilitees.",
    "",
    "e) Assistant virtuel BluesBot (/lib/chat.ts)",
    "   Donnees : questions saisies en session, transmises a l'API sans aucun stockage en base D1.",
    "",
    "3. DONNEES SENSIBLES (ARTICLE 20) & FICHIERS TELEVERSES",
    "--------------------------------------------------------------------------------",
    "- Article 20 : Aucun champ ne collecte de donnee sensible (sante, biometrie, opinions",
    "  politiques/religieuses, origine ethnique, condamnations). Un rappel explicite est affiche",
    "  sur les zones de saisie libre (Contact, Formations, BluesBot).",
    "- Fichiers / Pieces jointes (CV, CNI, passeports) : AUCUN televersement de fichier n'est",
    "  implemente sur le site public ou dans l'espace d'administration.",
    "",
    "4. CONSENTEMENT EXPLICITE (ARTICLE 33) & DUREES DE CONSERVATION (ARTICLE 35)",
    "--------------------------------------------------------------------------------",
    "- Consentement (Art. 33) : Case a cocher obligatoire (validation client HTML/Zod + serveur)",
    "  avec renvoi direct vers /confidentialite sur tous les formulaires (Contact, Formations,",
    "  Newsletter et Alerte Festival).",
    "- Durees de conservation maximales appliquees (Art. 35) :",
    "  * Messages de contact : 12 mois maximum apres reception.",
    "  * Candidatures non retenues (statut 'refuse') : 6 mois maximum apres decision.",
    "  * Dossiers formations retenus / en cours : 24 mois maximum.",
    "  * Abonnes newsletter : jusqu'au retrait du consentement ou suppression sur demande.",
    "- Purge automatisee / 1-clic disponible dans Admin -> Conformite CDP.",
    "",
    "5. HEBERGEMENT & TRANSFERTS TRANSFRONTALIERS HORS SENEGAL (ARTICLES 49 A 51)",
    "--------------------------------------------------------------------------------",
    "- Cloudflare, Inc. (Etats-Unis / reseau mondial Edge) :",
    "  Hebergement applicatif SSR (Cloudflare Workers), base SQLite D1 (bluesdufleuve-db),",
    "  limitation de debit (rate limiting) et protection anti-robots Cloudflare Turnstile.",
    "- Resend, Inc. (Etats-Unis) :",
    "  Acheminement chiffre TLS des emails transactionnels et lettres d'information.",
    "- Google LLC (Etats-Unis) :",
    "  API Google Gemini (assistant BluesBot, sans stockage D1), lecteurs video YouTube en",
    "  mode sans cookies (youtube-nocookie.com) et chargement de polices Google Fonts.",
    "- OpenStreetMap Foundation (Royaume-Uni / Union Europeenne) :",
    "  Affichage cartographique embarque de la localisation a Podor sur /contact.",
    "",
    "6. MESURES TECHNIQUES DE SECURITE & CONFIDENTIALITE (ARTICLE 71)",
    "--------------------------------------------------------------------------------",
    "- Transport chiffre integral HTTPS avec en-tete Strict-Transport-Security (max-age 1 an).",
    "- En-tetes HTTP defensifs : X-Content-Type-Options: nosniff, X-Frame-Options: DENY.",
    "- Cookies strictement techniques uniquement (0 traceur publicitaire / 0 Analytics / 0 Pixel) :",
    "  * csrf_token : protection anti-CSRF (24h, HttpOnly, SameSite=Lax, Secure en prod).",
    "  * admin_session : session administrateur (7j, HttpOnly, SameSite=Lax, Secure en prod).",
    "- Mots de passe administrateurs haches via bcrypt (cout 12).",
    "- Anonymisation automatique des adresses email dans les journaux serveur (maskEmail).",
    "- Module d'effacement immediat par email/telephone dans l'Admin (Articles 62 a 69).",
    "================================================================================",
  ].join("\n");
}

async function ensureSiteSettingsTable(db: Database): Promise<void> {
  await db.run(
    sql`CREATE TABLE IF NOT EXISTS site_settings (key text PRIMARY KEY NOT NULL, value text NOT NULL, updated_at integer NOT NULL)`,
  );
}

export const getCdpReceiptFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.key, CDP_RECEIPT_KEY))
      .limit(1);
    if (!rows.length || !rows[0].value.trim()) {
      return { receiptNumber: null as string | null, updatedAt: null as string | null };
    }
    return {
      receiptNumber: rows[0].value.trim(),
      updatedAt: rows[0].updatedAt ? new Date(rows[0].updatedAt).toISOString() : null,
    };
  } catch {
    return { receiptNumber: null as string | null, updatedAt: null as string | null };
  }
});

export const getComplianceOverviewFn = createServerFn({ method: "GET" }).handler(async () => {
  await requireAuth();
  const db = getDb();

  let receiptNumber: string | null = null;
  let updatedAt: string | null = null;
  try {
    await ensureSiteSettingsTable(db);
    const rows = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.key, CDP_RECEIPT_KEY))
      .limit(1);
    if (rows.length > 0 && rows[0].value.trim()) {
      receiptNumber = rows[0].value.trim();
      updatedAt = rows[0].updatedAt ? new Date(rows[0].updatedAt).toISOString() : null;
    }
  } catch (err) {
    logger.warn("Unable to read site_settings", { error: String(err) });
  }

  const allContacts = await db
    .select({ id: contacts.id, dateEnvoi: contacts.dateEnvoi })
    .from(contacts);
  const allInscriptions = await db
    .select({
      id: inscriptions.id,
      dateInscription: inscriptions.dateInscription,
      statut: inscriptions.statut,
    })
    .from(inscriptions);
  const allNewsletter = await db.select({ id: newsletter.id }).from(newsletter);
  const allAdmins = await db.select({ id: admins.id }).from(admins);

  const now = new Date();
  const cutoff12m = computeRetentionCutoff(RETENTION_MONTHS.contacts, now);
  const cutoff6m = computeRetentionCutoff(RETENTION_MONTHS.rejectedInscriptions, now);
  const cutoff24m = computeRetentionCutoff(RETENTION_MONTHS.inscriptions, now);

  const contactsOver12m = allContacts.filter(
    (c: { dateEnvoi: Date | number }) => new Date(c.dateEnvoi) < cutoff12m,
  ).length;
  const rejectedInscriptionsOver6m = allInscriptions.filter(
    (i: { statut: string; dateInscription: Date | number }) =>
      i.statut === "refuse" && new Date(i.dateInscription) < cutoff6m,
  ).length;
  const otherInscriptionsOver24m = allInscriptions.filter(
    (i: { statut: string; dateInscription: Date | number }) =>
      i.statut !== "refuse" && new Date(i.dateInscription) < cutoff24m,
  ).length;

  return {
    receiptNumber,
    updatedAt,
    counts: {
      contacts: allContacts.length,
      inscriptions: allInscriptions.length,
      newsletter: allNewsletter.length,
      admins: allAdmins.length,
    },
    expired: {
      contactsOver12m,
      rejectedInscriptionsOver6m,
      otherInscriptionsOver24m,
    },
  };
});

export const saveCdpReceiptFn = createServerFn({ method: "POST" })
  .validator((data: z.infer<typeof cdpReceiptSchema>) => cdpReceiptSchema.parse(data))
  .handler(async ({ data }) => {
    await requireAuth();
    const db = getDb();
    await ensureSiteSettingsTable(db);

    const cleaned = data.receiptNumber.trim();
    const now = new Date();

    await withRetry(async () => {
      if (!cleaned) {
        await db.delete(siteSettings).where(eq(siteSettings.key, CDP_RECEIPT_KEY));
      } else {
        await db
          .insert(siteSettings)
          .values({
            key: CDP_RECEIPT_KEY,
            value: cleaned,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: siteSettings.key,
            set: { value: cleaned, updatedAt: now },
          });
      }
    });

    logger.info("CDP receipt number updated", { configured: Boolean(cleaned) });
    return { success: true, receiptNumber: cleaned || null };
  });

export const purgeExpiredDataFn = createServerFn({ method: "POST" }).handler(async () => {
  await requireAuth();
  const db = getDb();
  const now = new Date();

  const cutoff12m = computeRetentionCutoff(RETENTION_MONTHS.contacts, now);
  const cutoff6m = computeRetentionCutoff(RETENTION_MONTHS.rejectedInscriptions, now);
  const cutoff24m = computeRetentionCutoff(RETENTION_MONTHS.inscriptions, now);

  const expiredContacts = await db
    .select({ id: contacts.id })
    .from(contacts)
    .where(lt(contacts.dateEnvoi, cutoff12m));
  const expiredRejected = await db
    .select({ id: inscriptions.id })
    .from(inscriptions)
    .where(and(eq(inscriptions.statut, "refuse"), lt(inscriptions.dateInscription, cutoff6m)));
  const expiredOther = await db
    .select({ id: inscriptions.id })
    .from(inscriptions)
    .where(and(ne(inscriptions.statut, "refuse"), lt(inscriptions.dateInscription, cutoff24m)));

  if (expiredContacts.length > 0) {
    await db.delete(contacts).where(
      inArray(
        contacts.id,
        expiredContacts.map((r: { id: number }) => r.id),
      ),
    );
  }
  const inscriptionIdsToDelete = [
    ...expiredRejected.map((r: { id: number }) => r.id),
    ...expiredOther.map((r: { id: number }) => r.id),
  ];
  if (inscriptionIdsToDelete.length > 0) {
    await db.delete(inscriptions).where(inArray(inscriptions.id, inscriptionIdsToDelete));
  }

  const summary = {
    contacts: expiredContacts.length,
    rejectedInscriptions: expiredRejected.length,
    otherInscriptions: expiredOther.length,
    total: expiredContacts.length + inscriptionIdsToDelete.length,
  };

  logger.info("CDP retention purge executed", summary);
  return { success: true, deleted: summary };
});

export const erasePersonDataFn = createServerFn({ method: "POST" })
  .validator((data: z.infer<typeof erasePersonSchema>) => erasePersonSchema.parse(data))
  .handler(async ({ data }) => {
    await requireAuth();
    const db = getDb();

    const rawIdentifier = data.identifier.trim();
    const normalizedEmail = rawIdentifier.toLowerCase();
    const digits = normalizePhoneDigits(rawIdentifier);
    const hasEmailMatch = rawIdentifier.includes("@");
    const hasPhoneMatch = digits.length >= 7;

    if (!hasEmailMatch && !hasPhoneMatch) {
      throw new Error(
        "Saisissez une adresse email valide ou un numéro de téléphone d'au moins 7 chiffres.",
      );
    }

    const allContacts = await db.select({ id: contacts.id, email: contacts.email }).from(contacts);
    const matchingContactIds = allContacts
      .filter((c: { id: number; email: string }) =>
        hasEmailMatch ? c.email.trim().toLowerCase() === normalizedEmail : false,
      )
      .map((c: { id: number }) => c.id);

    const allInscriptions = await db
      .select({ id: inscriptions.id, email: inscriptions.email, tel: inscriptions.tel })
      .from(inscriptions);
    const matchingInscriptionIds = allInscriptions
      .filter((i: { id: number; email: string; tel: string }) => {
        const emailMatch = hasEmailMatch && i.email.trim().toLowerCase() === normalizedEmail;
        const rowDigits = normalizePhoneDigits(i.tel);
        const phoneMatch =
          hasPhoneMatch &&
          rowDigits.length >= 7 &&
          (rowDigits === digits || rowDigits.endsWith(digits) || digits.endsWith(rowDigits));
        return emailMatch || phoneMatch;
      })
      .map((i: { id: number }) => i.id);

    const allNewsletter = await db
      .select({ id: newsletter.id, email: newsletter.email })
      .from(newsletter);
    const matchingNewsletterIds = allNewsletter
      .filter((n: { id: number; email: string }) =>
        hasEmailMatch ? n.email.trim().toLowerCase() === normalizedEmail : false,
      )
      .map((n: { id: number }) => n.id);

    if (matchingContactIds.length > 0) {
      await db.delete(contacts).where(inArray(contacts.id, matchingContactIds));
    }
    if (matchingInscriptionIds.length > 0) {
      await db.delete(inscriptions).where(inArray(inscriptions.id, matchingInscriptionIds));
    }
    if (matchingNewsletterIds.length > 0) {
      await db.delete(newsletter).where(inArray(newsletter.id, matchingNewsletterIds));
    }

    const deleted = {
      contacts: matchingContactIds.length,
      inscriptions: matchingInscriptionIds.length,
      newsletter: matchingNewsletterIds.length,
      total:
        matchingContactIds.length + matchingInscriptionIds.length + matchingNewsletterIds.length,
    };

    logger.info("CDP right-to-erasure executed", {
      target: hasEmailMatch ? maskEmail(normalizedEmail) : "***phone***",
      deletedTotal: deleted.total,
    });

    return { success: true, deleted };
  });
