import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  MapPin,
  Phone,
  Mail,
  Send,
  Clock,
  Facebook,
  Instagram,
  Youtube,
  CheckCircle2,
  ChevronDown,
  User,
  MessageSquare,
} from "lucide-react";
import { createServerFn } from "@tanstack/react-start";
import { getDb, withRetry } from "@/lib/db";
import { contacts } from "@/db/schema";
import { z } from "zod";
import { createSeoMeta } from "@/lib/seo";
import { OptimizedImage } from "@/components/OptimizedImage";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Turnstile } from "@marsidev/react-turnstile";
import { getCSRFToken, validateCSRFTokenServer } from "@/lib/csrf";
import { logger, maskEmail } from "@/lib/logger";
import { sendContactConfirmation } from "@/lib/email";

const contactSchema = z.object({
  nom: z.string().min(1, "Le nom complet est requis"),
  email: z.string().email("Adresse email invalide"),
  sujet: z.string().min(1, "Le sujet est requis"),
  message: z.string().min(10, "Le message doit faire au moins 10 caractères"),
  consentement: z.boolean().refine((val) => val === true, {
    message: "Veuillez accepter la politique de confidentialité pour continuer",
  }),
  cfTurnstileResponse: z.string().min(1, "Veuillez valider le captcha"),
  csrfToken: z.string().min(1, "Token de sécurité invalide"),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export const soumettreContact = createServerFn({ method: "POST" })
  .validator((data: ContactFormValues) => contactSchema.parse(data))
  .handler(async ({ data }) => {
    const masked = maskEmail(data.email);
    const csrfValidation = await validateCSRFTokenServer({ data: { token: data.csrfToken } });
    if (!csrfValidation.valid) {
      logger.warn("CSRF token validation failed", { email: masked });
      throw new Error("Token de sécurité invalide. Veuillez réessayer.");
    }

    logger.info("Contact form submission received", { email: masked, sujet: data.sujet });

    if (process.env.NODE_ENV === "production" && data.cfTurnstileResponse !== "dummy-token-dev") {
      const verifyUrl = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const cfEnv = (globalThis as any).__CF_ENV__ || process.env;
      const secret = cfEnv.TURNSTILE_SECRET || cfEnv.TURNSTILE_SECRET_KEY;

      if (!secret) {
        logger.error("TURNSTILE_SECRET not configured", {
          hasTurnstileSecret: !!cfEnv.TURNSTILE_SECRET,
          hasTurnstileSecretKey: !!cfEnv.TURNSTILE_SECRET_KEY,
        });
        throw new Error("Service de validation temporairement indisponible.");
      }

      try {
        const tsResponse = await fetch(verifyUrl, {
          method: "POST",
          body: `secret=${encodeURIComponent(secret)}&response=${encodeURIComponent(data.cfTurnstileResponse)}`,
          headers: { "content-type": "application/x-www-form-urlencoded" },
        });

        const tsResult = (await tsResponse.json()) as {
          success: boolean;
          "error-codes"?: string[];
        };
        if (!tsResult.success) {
          logger.warn("Turnstile validation failed", {
            email: masked,
            errorCodes: tsResult["error-codes"],
          });
          throw new Error("Validation Captcha échouée.");
        }
      } catch (error: unknown) {
        if (error instanceof Error && error.message === "Validation Captcha échouée.") {
          throw error;
        }
        logger.error("Turnstile verification error", error, { email: masked });
        throw new Error("Service de validation temporairement indisponible.");
      }
    }

    const db = getDb();

    try {
      await withRetry(async () => {
        await db.insert(contacts).values({
          nom: data.nom,
          email: data.email,
          sujet: data.sujet,
          message: data.message,
          dateEnvoi: new Date(),
          statut: "non_lu",
        });
      });

      logger.info("Contact message saved successfully", { email: masked });

      // Envoi de l'email de confirmation (await obligatoire sur Cloudflare Workers)
      await sendContactConfirmation(data.email, data.nom, data.sujet).catch((err) => {
        logger.error("Failed to send contact confirmation email", err);
      });

      return { success: true, message: "Votre message a été envoyé avec succès." };
    } catch (error) {
      logger.error("Erreur d'insertion DB (Contact)", error, { email: masked });
      throw new Error("Impossible d'envoyer le message. Veuillez réessayer plus tard.");
    }
  });

export const Route = createFileRoute("/contact")({
  head: () => {
    const { meta, links } = createSeoMeta({
      title: "Contactez-nous | The Village Podor",
      description:
        "Prenez contact avec l'équipe de The Village Podor et du festival Les Blues du Fleuve à Podor, Sénégal. Nous sommes à votre écoute pour vos questions, partenariats et formations.",
      ogTitle: "Contactez The Village — Podor",
      ogDescription:
        "L'équipe de The Village et du festival Blues du Fleuve vous accueille à Podor. Formulaire de contact et coordonnées disponibles.",
      keywords:
        "The Village, contact, Blues du Fleuve, Podor, formulaire, email, téléphone, festival Sénégal",
      canonical: "https://levillagepodor.com/contact",
    });
    return { meta, links };
  },
  component: ContactPage,
});

// ── FAQ Item ─────────────────────────────────────────────────────────────────
function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border/30 rounded-2xl overflow-hidden bg-card shadow-sm">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-6 py-5 text-left font-semibold text-foreground hover:bg-accent transition-colors cursor-pointer"
      >
        <span>{q}</span>
        <ChevronDown
          className={`w-5 h-5 text-primary shrink-0 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ${open ? "max-h-96" : "max-h-0"}`}
      >
        <p className="px-6 pb-5 text-sm text-muted-foreground font-serif leading-relaxed">{a}</p>
      </div>
    </div>
  );
}

// ── Scroll-reveal hook ────────────────────────────────────────────────────────
function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setVisible(true);
      },
      { threshold: 0.12 },
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return { ref, visible };
}

// ── Main component ────────────────────────────────────────────────────────────
function ContactPage() {
  const { t } = useTranslation();
  const [sent, setSent] = useState(false);
  const [sentData, setSentData] = useState<{ nom: string; email: string; sujet: string } | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [csrfToken, setCsrfToken] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [sujetOpen, setSujetOpen] = useState(false);

  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 800], ["0%", "40%"]);

  const { ref: formRef, visible: formVisible } = useReveal();
  const { ref: infoRef, visible: infoVisible } = useReveal();
  const { ref: faqRef, visible: faqVisible } = useReveal();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      nom: "",
      email: "",
      sujet: "",
      message: "",
      consentement: false,
      cfTurnstileResponse: "",
      csrfToken: "",
    },
  });

  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
    if (!import.meta.env.PROD) {
      setValue("cfTurnstileResponse", "dummy-token-dev", { shouldValidate: true });
    }
  }, [setValue]);

  const selectedSujet = watch("sujet");

  useEffect(() => {
    const fetchCSRFToken = async () => {
      try {
        const result = await getCSRFToken();
        setCsrfToken(result.token);
        setValue("csrfToken", result.token);
      } catch (error) {
        console.error("Failed to fetch CSRF token:", error);
      }
    };
    fetchCSRFToken();
  }, [setValue]);

  const onSubmit = async (data: ContactFormValues) => {
    setLoading(true);
    setFormError(null);
    try {
      let tokenToSend = data.csrfToken || csrfToken;
      if (!tokenToSend) {
        const csrfResult = await getCSRFToken();
        tokenToSend = csrfResult.token;
        setCsrfToken(tokenToSend);
        setValue("csrfToken", tokenToSend);
      }
      const result = await soumettreContact({
        data: { ...data, csrfToken: tokenToSend },
      });
      if (result.success) {
        setSentData({ nom: data.nom, email: data.email, sujet: data.sujet });
        setSent(true);
        setTimeout(() => {
          reset();
          if (tokenToSend) {
            setValue("csrfToken", tokenToSend);
          }
          if (!import.meta.env.PROD) {
            setValue("cfTurnstileResponse", "dummy-token-dev");
          }
          setSent(false);
          setSentData(null);
        }, 8000);
      }
    } catch (error) {
      console.error("Erreur lors de l'envoi du message", error);
      setFormError(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue lors de l'envoi de votre message.",
      );
    } finally {
      setLoading(false);
    }
  };

  const contactItems = [
    {
      icon: MapPin,
      title: "Adresse",
      lines: [
        { label: "Avenue Cheikh Oumar TALL", href: undefined },
        { label: "Podor, Sénégal", href: undefined },
      ],
      iconBg: "bg-emerald-500/10",
      iconColor: "text-emerald-600 dark:text-emerald-400",
    },
    {
      icon: Phone,
      title: "Téléphone",
      lines: [
        { label: "+221 77 496 75 31", href: "tel:+221774967531" },
        { label: "+221 33 917 94 81", href: "tel:+221339179481" },
      ],
      iconBg: "bg-sky-500/10",
      iconColor: "text-sky-600 dark:text-sky-400",
    },
    {
      icon: Mail,
      title: "Email",
      lines: [{ label: "contact@levillagepodor.com", href: "mailto:contact@levillagepodor.com" }],
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
    },
    {
      icon: Clock,
      title: "Disponibilité",
      lines: [
        { label: "Lun – Ven : 9h – 18h", href: undefined },
        { label: "Sam : 9h – 13h", href: undefined },
      ],
      iconBg: "bg-cyan-500/10",
      iconColor: "text-cyan-600 dark:text-cyan-400",
    },
  ];

  const faqs = [
    {
      q: "Comment participer au festival en tant qu'artiste ?",
      a: "Envoyez votre dossier artistique (bio, liens vers vos œuvres, contacts) via le formulaire en sélectionnant 'Candidature artiste'. Notre équipe de programmation examinera votre candidature.",
    },
    {
      q: "Des partenariats sont-ils possibles avec The Village ?",
      a: "Oui ! The Village accueille des partenariats institutionnels, culturels et économiques. Sélectionnez 'Partenariat' dans le formulaire pour entrer en contact avec notre équipe dédiée.",
    },
    {
      q: "Comment accéder aux formations proposées par NANN-K ?",
      a: "Les formations sont ouvertes à tous. Rendez-vous sur la page Formations ou écrivez-nous directement. Nous vous communiquerons le calendrier et les modalités d'inscription.",
    },
    {
      q: "Quel est le délai de réponse habituel ?",
      a: "Notre équipe s'engage à répondre sous 48h ouvrées. Pour les demandes urgentes (presse, accréditations), précisez-le dans votre message.",
    },
  ];

  return (
    <div className="bg-background min-h-screen">
      {/* ──────────────── HERO ──────────────── */}
      <section className="relative overflow-hidden min-h-[60vh] flex items-center py-32">
        {/* Background image */}
        <motion.div className="absolute inset-0 opacity-30 scale-110" style={{ y: heroY }}>
          <OptimizedImage
            src="/arriereplan-contact.webp"
            alt="Background"
            className="w-full h-full object-cover"
            priority
          />
        </motion.div>
        {/* Overlay gradient pour mieux fondre l'image */}
        <div className="absolute inset-0 bg-linear-to-b from-background/40 via-background/80 to-background" />
        {/* Decorative blobs */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />

        {/* Animated dots grid */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />

        <div className="container-page text-center max-w-3xl mx-auto relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 backdrop-blur-sm mb-6">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs uppercase tracking-[0.3em] text-primary font-bold">
              Échangeons ensemble
            </span>
          </div>
          <h1 className="luxury-text text-4xl sm:text-5xl md:text-7xl font-black mb-6 uppercase tracking-tighter leading-none text-foreground">
            Nous <span className="text-primary">Contacter</span>
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-muted-foreground leading-relaxed font-serif max-w-2xl mx-auto">
            Une question sur le festival, un projet de partenariat ou une demande d'information sur
            nos formations au{" "}
            <Link to="/" className="text-primary hover:underline font-semibold">
              The Village Podor
            </Link>{" "}
            ? Notre équipe est à votre écoute.
          </p>
        </div>
      </section>

      {/* ──────────────── CONTACT CARDS ──────────────── */}
      <section className="container-page -mt-8 mb-4 relative z-10">
        <div ref={infoRef} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {contactItems.map((item, i) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`bg-card border border-border/30 rounded-2xl p-6 shadow-xl hover:shadow-2xl hover:border-primary/50 transition-all duration-500 group ${
                  infoVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                }`}
                style={{ transitionDelay: `${i * 80}ms` }}
              >
                <div
                  className={`w-12 h-12 rounded-xl ${item.iconBg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}
                >
                  <Icon className={`w-6 h-6 ${item.iconColor}`} />
                </div>
                <h3 className="font-bold text-sm uppercase tracking-wider text-foreground mb-2">
                  {item.title}
                </h3>
                {item.lines.map((line) =>
                  line.href ? (
                    <a
                      key={line.label}
                      href={line.href}
                      className="block text-sm text-muted-foreground hover:text-primary font-serif transition-colors"
                    >
                      {line.label}
                    </a>
                  ) : (
                    <p key={line.label} className="text-sm text-muted-foreground font-serif">
                      {line.label}
                    </p>
                  ),
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ──────────────── FORM + SOCIAL ──────────────── */}
      <section className="container-page py-24">
        <div className="grid lg:grid-cols-12 gap-12 items-start">
          {/* Left column – context + social */}
          <div className="lg:col-span-4 space-y-10">
            <div>
              <span className="text-xs uppercase tracking-widest text-primary mb-3 block font-bold">
                Nos Coordonnées
              </span>
              <h2 className="font-display text-3xl font-bold mb-4 uppercase tracking-tight text-foreground">
                L'équipe à Podor
              </h2>
              <p className="font-serif text-muted-foreground text-base leading-relaxed">
                Basé au cœur du Fouta Toro, le festival rayonne depuis Podor pour célébrer la
                culture Halpulaar et le développement de la vallée du fleuve Sénégal.
              </p>
            </div>

            {/* Map embed */}
            <div className="rounded-2xl overflow-hidden border border-border/30 bg-card shadow-xl h-80">
              <iframe
                title="Localisation Podor, Sénégal"
                src="https://www.openstreetmap.org/export/embed.html?bbox=-14.976%2C16.604%2C-14.929%2C16.638&layer=mapnik&marker=16.621%2C-14.953"
                className="w-full h-full"
                loading="lazy"
              />
            </div>

            {/* Social links */}
            <div>
              <p className="text-xs uppercase tracking-widest text-primary mb-4 font-bold">
                Suivez-nous
              </p>
              <div className="flex gap-3">
                {[
                  {
                    icon: Facebook,
                    href: "https://www.facebook.com/lesbluesdufleuve",
                    label: "Facebook",
                    bg: "hover:bg-blue-600",
                  },
                  {
                    icon: Instagram,
                    href: "https://www.instagram.com/lesbluesdufleuve",
                    label: "Instagram",
                    bg: "hover:bg-gradient-to-br hover:from-purple-600 hover:to-pink-500",
                  },
                  {
                    icon: Youtube,
                    href: "https://www.youtube.com/@lesbluesdufleuve",
                    label: "YouTube",
                    bg: "hover:bg-red-600",
                  },
                ].map(({ icon: SocialIcon, href, label, bg }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className={`w-11 h-11 rounded-xl border border-border/30 bg-card flex items-center justify-center text-foreground hover:text-white ${bg} hover:border-transparent transition-all duration-300 hover:scale-110 hover:shadow-xl`}
                  >
                    <SocialIcon className="w-5 h-5" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right column – form */}
          <div
            ref={formRef}
            className={`lg:col-span-8 transition-all duration-700 ${formVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
          >
            <div className="bg-card/40 backdrop-blur-2xl border border-border/50 rounded-3xl shadow-2xl overflow-hidden relative">
              {/* Form header */}
              <div className="relative bg-linear-to-r from-primary/15 via-sky-500/10 to-transparent border-b border-border/50 px-6 sm:px-8 py-7 sm:py-8">
                <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500/15 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
                <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-foreground relative z-10">
                  Envoyez-nous un message
                </h3>
                <p className="text-sm sm:text-base text-muted-foreground font-serif mt-2 relative z-10">
                  Réponse garantie sous 48h ouvrées
                </p>
              </div>

              <div className="p-8 lg:p-10">
                {sent ? (
                  /* ── Success state ── */
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="text-center py-10 space-y-6"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
                      className="w-24 h-24 bg-emerald-100 dark:bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20"
                    >
                      <CheckCircle2 className="w-12 h-12 text-emerald-600 dark:text-emerald-400" />
                    </motion.div>
                    <div>
                      <h3 className="font-display text-2xl font-bold text-foreground mb-2">
                        {t("contact.successTitle")}
                      </h3>
                      <p className="text-muted-foreground font-serif max-w-xs mx-auto text-lg">
                        {t("contact.successMessage")}
                      </p>
                    </div>
                    {sentData && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="bg-background/50 rounded-2xl p-6 text-left max-w-sm mx-auto space-y-4 border border-border/50 shadow-inner"
                      >
                        <p className="text-xs uppercase tracking-widest text-primary font-bold mb-2">
                          Récapitulatif
                        </p>
                        <div className="flex items-center gap-4 text-sm text-foreground">
                          <div className="p-2 bg-primary/10 rounded-lg">
                            <User size={16} className="text-primary shrink-0" />
                          </div>
                          <span className="font-medium">{sentData.nom}</span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-foreground">
                          <div className="p-2 bg-primary/10 rounded-lg">
                            <Mail size={16} className="text-primary shrink-0" />
                          </div>
                          <span className="font-medium">{sentData.email}</span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-foreground">
                          <div className="p-2 bg-primary/10 rounded-lg">
                            <MessageSquare size={16} className="text-primary shrink-0" />
                          </div>
                          <span className="font-medium">{sentData.sujet}</span>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                ) : (
                  /* ── Form ── */
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-8" noValidate>
                    {formError && (
                      <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-600 text-sm font-medium flex items-center gap-3">
                        <span className="w-1.5 h-full bg-red-500 rounded-full" />
                        {formError}
                      </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="relative group">
                        <input
                          id="nom"
                          type="text"
                          {...register("nom")}
                          placeholder=" "
                          aria-invalid={errors.nom ? "true" : "false"}
                          className={`peer w-full bg-background/50 border-2 ${
                            errors.nom
                              ? "border-red-400"
                              : "border-border/50 group-hover:border-primary/50"
                          } rounded-2xl px-5 pt-7 pb-3 text-base text-foreground placeholder-transparent focus:outline-none focus:border-primary transition-all duration-300 focus:bg-background shadow-sm focus:shadow-md`}
                        />
                        <label
                          htmlFor="nom"
                          className={`absolute left-5 top-4 text-sm font-semibold uppercase tracking-wider transition-all duration-300 pointer-events-none
                            peer-placeholder-shown:top-5 peer-placeholder-shown:text-sm peer-placeholder-shown:text-muted-foreground
                            peer-focus:top-2 peer-focus:text-[11px] peer-focus:text-primary
                            peer-not-placeholder-shown:top-2 peer-not-placeholder-shown:text-[11px] peer-not-placeholder-shown:text-primary`}
                        >
                          Nom complet *
                        </label>
                        {errors.nom && (
                          <p className="text-red-500 text-xs mt-2 ml-2 font-medium" role="alert">
                            {errors.nom.message}
                          </p>
                        )}
                      </div>

                      <div className="relative group">
                        <input
                          id="email"
                          type="email"
                          {...register("email")}
                          placeholder=" "
                          aria-invalid={errors.email ? "true" : "false"}
                          className={`peer w-full bg-background/50 border-2 ${
                            errors.email
                              ? "border-red-400"
                              : "border-border/50 group-hover:border-primary/50"
                          } rounded-2xl px-5 pt-7 pb-3 text-base text-foreground placeholder-transparent focus:outline-none focus:border-primary transition-all duration-300 focus:bg-background shadow-sm focus:shadow-md`}
                        />
                        <label
                          htmlFor="email"
                          className={`absolute left-5 top-4 text-sm font-semibold uppercase tracking-wider transition-all duration-300 pointer-events-none
                            peer-placeholder-shown:top-5 peer-placeholder-shown:text-sm peer-placeholder-shown:text-muted-foreground
                            peer-focus:top-2 peer-focus:text-[11px] peer-focus:text-primary
                            peer-not-placeholder-shown:top-2 peer-not-placeholder-shown:text-[11px] peer-not-placeholder-shown:text-primary`}
                        >
                          Email *
                        </label>
                        {errors.email && (
                          <p className="text-red-500 text-xs mt-2 ml-2 font-medium" role="alert">
                            {errors.email.message}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Sujet select-style custom */}
                    <div className="relative group">
                      <input type="hidden" {...register("sujet")} />
                      <button
                        type="button"
                        onClick={() => setSujetOpen(!sujetOpen)}
                        className={`peer w-full text-left bg-background/50 border-2 ${
                          errors.sujet
                            ? "border-red-400"
                            : "border-border/50 group-hover:border-primary/50"
                        } rounded-2xl px-5 pt-7 pb-3 text-base text-foreground focus:outline-none focus:border-primary transition-all duration-300 cursor-pointer shadow-sm focus:shadow-md focus:bg-background`}
                      >
                        {selectedSujet || <span className="text-transparent">Sujet</span>}
                      </button>
                      <label
                        className={`absolute left-5 transition-all duration-300 pointer-events-none font-semibold uppercase tracking-wider
                          ${selectedSujet || sujetOpen ? "top-2 text-[11px] text-primary" : "top-5 text-sm text-muted-foreground"}
                        `}
                      >
                        Sujet *
                      </label>
                      <ChevronDown
                        className={`absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none transition-transform duration-300 ${sujetOpen ? "rotate-180 text-primary" : ""}`}
                      />

                      <AnimatePresence>
                        {sujetOpen && (
                          <motion.ul
                            initial={{ opacity: 0, y: -10, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -10, scale: 0.98 }}
                            transition={{ duration: 0.2 }}
                            className="absolute z-50 w-full mt-2 bg-card border border-border/50 rounded-2xl shadow-2xl overflow-y-auto py-2 max-h-64 scrollbar-thin scrollbar-thumb-primary/20 scrollbar-track-transparent"
                          >
                            {[
                              "Information générale",
                              "Partenariat",
                              "Candidature artiste",
                              "Formations NANN-K",
                              "Presse / Accréditation",
                              "Billetterie",
                              "Autre",
                            ].map((option) => (
                              <li key={option}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setValue("sujet", option, { shouldValidate: true });
                                    setSujetOpen(false);
                                  }}
                                  className={`w-full text-left px-5 py-3 text-sm hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer ${selectedSujet === option ? "bg-primary/5 text-primary font-bold" : "text-foreground"}`}
                                >
                                  {option}
                                </button>
                              </li>
                            ))}
                          </motion.ul>
                        )}
                      </AnimatePresence>
                      {errors.sujet && (
                        <p className="text-red-500 text-xs mt-2 ml-2 font-medium" role="alert">
                          {errors.sujet.message}
                        </p>
                      )}
                    </div>

                    {/* Textarea */}
                    <div className="relative group">
                      <textarea
                        id="message"
                        rows={6}
                        {...register("message")}
                        placeholder=" "
                        aria-invalid={errors.message ? "true" : "false"}
                        className={`peer w-full bg-background/50 border-2 ${
                          errors.message
                            ? "border-red-400"
                            : "border-border/50 group-hover:border-primary/50"
                        } rounded-2xl px-5 pt-7 pb-3 text-base text-foreground placeholder-transparent focus:outline-none focus:border-primary transition-all duration-300 resize-none shadow-sm focus:shadow-md focus:bg-background`}
                      />
                      <label
                        htmlFor="message"
                        className={`absolute left-5 top-5 text-sm font-semibold uppercase tracking-wider transition-all duration-300 pointer-events-none
                          peer-placeholder-shown:top-6 peer-placeholder-shown:text-sm peer-placeholder-shown:text-muted-foreground
                          peer-focus:top-3 peer-focus:text-[11px] peer-focus:text-primary
                          peer-not-placeholder-shown:top-3 peer-not-placeholder-shown:text-[11px] peer-not-placeholder-shown:text-primary`}
                      >
                        Votre message *
                      </label>
                      {errors.message && (
                        <p className="text-red-500 text-xs mt-2 ml-2 font-medium" role="alert">
                          {errors.message.message}
                        </p>
                      )}
                      <p className="text-[11px] text-muted-foreground mt-2 ml-1">
                        Article 20 (Loi n° 2008-12) : merci de ne saisir aucune donnée sensible
                        (santé, opinions politiques/religieuses, etc.).
                      </p>
                    </div>

                    {/* Captcha - Only active in production */}
                    <div className="mt-4">
                      {import.meta.env.PROD &&
                      isMounted &&
                      import.meta.env.VITE_TURNSTILE_SITE_KEY &&
                      import.meta.env.VITE_TURNSTILE_SITE_KEY !== "1x00000000000000000000AA" ? (
                        <div className="space-y-1">
                          <Turnstile
                            siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY}
                            onSuccess={(token) => {
                              setValue("cfTurnstileResponse", token, { shouldValidate: true });
                            }}
                          />
                          {errors.cfTurnstileResponse && (
                            <p className="text-red-500 text-xs mt-2 font-medium">
                              {errors.cfTurnstileResponse.message}
                            </p>
                          )}
                        </div>
                      ) : (
                        <input
                          type="hidden"
                          {...register("cfTurnstileResponse")}
                          value="dummy-token-dev"
                        />
                      )}
                    </div>

                    <input type="hidden" {...register("csrfToken")} value={csrfToken} />

                    {/* Consentement explicite (Loi sénégalaise n° 2008-12, Art. 33) */}
                    <div className="space-y-1.5">
                      <label className="flex items-start gap-3 cursor-pointer select-none text-xs sm:text-sm text-muted-foreground leading-relaxed">
                        <input
                          type="checkbox"
                          required
                          {...register("consentement")}
                          className="mt-1 h-4 w-4 rounded border-border accent-primary shrink-0 cursor-pointer"
                        />
                        <span>
                          J&apos;accepte que mes informations soient traitées uniquement pour
                          répondre à ma demande, conformément à la{" "}
                          <Link
                            to="/confidentialite"
                            className="text-primary font-semibold hover:underline"
                          >
                            Politique de confidentialité
                          </Link>{" "}
                          (Loi sénégalaise n° 2008-12, Art. 33 — CDP Sénégal). *
                        </span>
                      </label>
                      {errors.consentement && (
                        <p className="text-red-500 text-xs ml-7 font-medium" role="alert">
                          {errors.consentement.message}
                        </p>
                      )}
                    </div>

                    {/* Submit button */}
                    <button
                      type="submit"
                      disabled={loading}
                      aria-busy={loading}
                      className="relative w-full overflow-hidden group inline-flex items-center justify-center gap-3 bg-primary hover:bg-primary/90 font-bold uppercase tracking-widest px-8 py-5 text-sm rounded-2xl transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed text-white shadow-lg shadow-primary/25 hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                    >
                      {/* Shine effect */}
                      <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-linear-to-r from-transparent via-white/30 to-transparent transition-transform duration-1000 skew-x-12 pointer-events-none" />
                      {loading ? (
                        <>
                          <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                            />
                          </svg>
                          {t("contact.sending")}
                        </>
                      ) : (
                        <>
                          <Send
                            size={18}
                            aria-hidden="true"
                            className="group-hover:translate-x-1 transition-transform"
                          />
                          {t("contact.submit")}
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────── FAQ ──────────────── */}
      <section className="bg-muted/10 border-t border-border py-24">
        <div
          ref={faqRef}
          className={`container-page max-w-3xl mx-auto transition-all duration-700 ${faqVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
        >
          <div className="text-center mb-10">
            <span className="text-xs uppercase tracking-widest text-primary mb-3 block font-bold">
              Questions fréquentes
            </span>
            <h2 className="font-display text-3xl font-bold uppercase tracking-tight text-foreground">
              FAQ
            </h2>
          </div>
          <div className="space-y-3">
            {faqs.map((faq) => (
              <FaqItem key={faq.q} q={faq.q} a={faq.a} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
