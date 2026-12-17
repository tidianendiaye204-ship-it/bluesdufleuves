import { describe, it, expect } from "vitest";
import {
  newsletterSubscribeSchema,
  cdpReceiptSchema,
  erasePersonSchema,
  RETENTION_MONTHS,
  computeRetentionCutoff,
  normalizePhoneDigits,
  generateCdpTechnicalAnnex,
} from "./compliance";
import { maskEmail } from "./logger";

describe("Conformité CDP Sénégal (Loi n° 2008-12)", () => {
  describe("newsletterSubscribeSchema (Consentement Art. 33)", () => {
    it("refuse une inscription sans consentement explicite", () => {
      const resFalse = newsletterSubscribeSchema.safeParse({
        email: "visiteur@exemple.sn",
        consentement: false,
      });
      expect(resFalse.success).toBe(false);

      const resMissing = newsletterSubscribeSchema.safeParse({
        email: "visiteur@exemple.sn",
      });
      expect(resMissing.success).toBe(false);
    });

    it("accepte une inscription valide avec consentement explicite et normalise l'email", () => {
      const res = newsletterSubscribeSchema.safeParse({
        email: "  Visiteur@Exemple.SN ",
        consentement: true,
      });
      expect(res.success).toBe(true);
      if (res.success) {
        expect(res.data.email).toBe("visiteur@exemple.sn");
        expect(res.data.consentement).toBe(true);
      }
    });
  });

  describe("cdpReceiptSchema & erasePersonSchema", () => {
    it("valide le numéro de récépissé CDP", () => {
      expect(cdpReceiptSchema.safeParse({ receiptNumber: "N° 2026-0412/CDP" }).success).toBe(true);
      expect(cdpReceiptSchema.safeParse({ receiptNumber: "x".repeat(121) }).success).toBe(false);
    });

    it("rejette un identifiant trop court pour l'effacement ciblé", () => {
      expect(erasePersonSchema.safeParse({ identifier: "ab" }).success).toBe(false);
      expect(erasePersonSchema.safeParse({ identifier: "774967531" }).success).toBe(true);
    });
  });

  describe("computeRetentionCutoff (Article 35)", () => {
    it("calcule correctement les échéances à 6, 12 et 24 mois", () => {
      const ref = new Date("2026-12-17T12:00:00.000Z");
      const cutoff6 = computeRetentionCutoff(RETENTION_MONTHS.rejectedInscriptions, ref);
      const cutoff12 = computeRetentionCutoff(RETENTION_MONTHS.contacts, ref);
      const cutoff24 = computeRetentionCutoff(RETENTION_MONTHS.inscriptions, ref);

      expect(cutoff6.getUTCFullYear()).toBe(2026);
      expect(cutoff6.getUTCMonth()).toBe(5); // Juin 2026
      expect(cutoff12.getUTCFullYear()).toBe(2025);
      expect(cutoff24.getUTCFullYear()).toBe(2024);
    });
  });

  describe("normalizePhoneDigits & maskEmail", () => {
    it("normalise les numéros sénégalais", () => {
      expect(normalizePhoneDigits("+221 77 496-75 31")).toBe("221774967531");
      expect(normalizePhoneDigits("")).toBe("");
    });

    it("masque les adresses email dans les journaux serveur", () => {
      expect(maskEmail("diallo@podor.sn")).toBe("di***@podor.sn");
      expect(maskEmail("a@b.sn")).toBe("a***@b.sn");
      expect(maskEmail("invalid")).toBe("***");
    });
  });

  describe("generateCdpTechnicalAnnex", () => {
    it("génère une annexe fidèle à l'architecture sans NINEA ni RCCM fictif", () => {
      const text = generateCdpTechnicalAnnex({
        receiptNumber: "N° 2026-0999/CDP",
        counts: { contacts: 4, inscriptions: 12, newsletter: 25, admins: 1 },
        generatedAt: new Date("2026-12-17T18:00:00.000Z"),
      });

      expect(text).toContain("Loi n° 2008-12");
      expect(text).toContain("N° 2026-0999/CDP");
      expect(text).toContain("Avenue Cheikh Oumar TALL, Podor, Senegal");
      expect(text).toContain("contact@levillagepodor.com");
      expect(text).toContain("Cloudflare, Inc.");
      expect(text).toContain("Resend, Inc.");
      expect(text).toContain("Google LLC");
      expect(text).toContain("OpenStreetMap Foundation");
      expect(text).toContain("Article 20");
      expect(text).toContain("AUCUN televersement de fichier");
      expect(text).not.toMatch(/NINEA/i);
      expect(text).not.toMatch(/RCCM/i);
    });
  });
});
