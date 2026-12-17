import { createFileRoute, Link } from "@tanstack/react-router";
import {
  MapPin,
  Calendar,
  Music2,
  Palette,
  Mic,
  Users,
  Target,
  Award,
  Sparkles,
  Globe,
  Heart,
  TreePine,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Play,
  Star,
  ArrowRight,
  Zap,
  Shield,
  Crown,
  Diamond,
  Clock,
  ExternalLink,
  Camera,
  Mail,
  CheckCircle2,
  FileText,
  Film,
  X,
} from "lucide-react";
import { useState, useEffect, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { createSeoMeta, createStructuredData } from "@/lib/seo";
import { PageSkeleton } from "@/components/PageSkeleton";
import { OptimizedImage } from "@/components/OptimizedImage";
import { Lightbox } from "@/components/Lightbox";
import { AnimatedText } from "@/components/AnimatedText";
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from "framer-motion";
import { artistes, piliers, videos, galleryImages } from "@/data/festival-content";
import { MagneticButton } from "@/components/MagneticButton";
import { Countdown } from "@/components/Countdown";
import { FESTIVAL_CONFIG } from "@/config/festival";
import { subscribeNewsletterFn } from "@/routes/__root";

export const Route = createFileRoute("/blues-du-fleuve")({
  head: () => {
    const { meta, links } = createSeoMeta({
      title: "Blues du Fleuve | Festival The Village Podor par Baaba Maal",
      description:
        "Festival Blues du Fleuve au The Village, le centre culturel de Podor, fondé par Baaba Maal. Célébration de l'intégration, de la solidarité et de la culture de la vallée du fleuve Sénégal.",
      ogTitle: "Blues du Fleuve — Festival au The Village Podor",
      ogDescription:
        "Découvrez la 18ème édition du Festival Blues du Fleuve avec Baaba Maal à Podor et Ndioum, et des artistes de la région du Fouta Toro.",
      ogImage: "/festival-baba-maal.webp",
      keywords:
        "Blues du Fleuve, Festival Podor, The Village, Baaba Maal, musique Sénégal, Fouta Toro, festival 2026, culture Halpulaar",
      canonical: "https://levillagepodor.com/blues-du-fleuve",
    });

    const structuredData = createStructuredData("MusicEvent", {
      name: "Blues du Fleuve - 18ème édition",
      startDate: "2026-12-05T18:00:00",
      endDate: "2026-12-07T23:59:59",
      locationName: "The Village Podor",
      city: "Podor et Ndioum",
      country: "Sénégal",
      description:
        "Festival Blues du Fleuve au The Village, le centre culturel de Podor, fondé par Baaba Maal. Célébration de l'intégration, de la solidarité et de la culture de la vallée du fleuve Sénégal.",
      image: "/festival-baba-maal.webp",
      url: "https://levillagepodor.com/blues-du-fleuve",
      sameAs: ["https://lesbluesdufleuve.com/"],
      performers: artistes.map((artist) => ({ name: artist.nom })),
      organizer: "The Village Podor & Festival Les Blues du Fleuve",
      organizerUrl: "https://lesbluesdufleuve.com/",
      ticketUrl: "https://levillagepodor.com/blues-du-fleuve#billetterie",
      price: "5000",
      priceCurrency: "XOF",
    });

    const scripts = [
      {
        type: "application/ld+json",
        innerHTML: structuredData,
      },
    ];

    return { meta, links, scripts };
  },
  pendingComponent: PageSkeleton,
  component: BluesDuFleuve,
});

function AutoScrollStrip({
  children,
  direction = "left",
  speed = 40,
  className = "",
}: {
  children: ReactNode;
  direction?: "left" | "right";
  speed?: number;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let rafId = 0;
    let lastTime = performance.now();
    let subPixel = 0;
    let initialized = false;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!pausedRef.current && el) {
        const half = el.scrollWidth / 2;
        if (half > 0) {
          if (!initialized) {
            if (direction === "right") {
              el.scrollLeft = half;
            }
            initialized = true;
          }

          subPixel += (direction === "left" ? 1 : -1) * speed * dt;
          if (Math.abs(subPixel) >= 1) {
            const step = Math.trunc(subPixel);
            subPixel -= step;
            el.scrollLeft += step;
          }

          if (direction === "left" && el.scrollLeft >= half) {
            el.scrollLeft -= half;
          } else if (direction === "right" && el.scrollLeft <= 1) {
            el.scrollLeft += half;
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, [direction, speed]);

  const pause = () => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    pausedRef.current = true;
  };

  const resumeDelayed = (delayMs = 1200) => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      pausedRef.current = false;
    }, delayMs);
  };

  return (
    <div
      ref={containerRef}
      onMouseEnter={pause}
      onMouseLeave={() => resumeDelayed(300)}
      onTouchStart={pause}
      onTouchEnd={() => resumeDelayed(1400)}
      onTouchCancel={() => resumeDelayed(1400)}
      className={`flex gap-4 overflow-x-auto no-scrollbar touch-pan-x ${className}`}
    >
      {children}
    </div>
  );
}

function BluesDuFleuve() {
  const { t } = useTranslation();
  const [selectedArtist, setSelectedArtist] = useState<(typeof artistes)[0] | null>(null);

  const [activePillarIdx, setActivePillarIdx] = useState(0);
  const [activePresTab, setActivePresTab] = useState(0);
  const [activeArtistIdx, setActiveArtistIdx] = useState(0);
  const [activeVideoIdx, setActiveVideoIdx] = useState(0);
  const [activeDay, setActiveDay] = useState(0);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [showFullProducerMsg, setShowFullProducerMsg] = useState(false);
  const [galleryFilter, setGalleryFilter] = useState<"all" | "2026" | "archive">("all");
  const [subFilter2026, setSubFilter2026] = useState<
    "all2026" | "regates" | "traditions" | "scenes"
  >("all2026");
  const [alertEmail, setAlertEmail] = useState("");
  const [alertConsent, setAlertConsent] = useState(false);
  const [alertStatus, setAlertStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [alertMsg, setAlertMsg] = useState("");

  const handleAlertSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertConsent) {
      setAlertStatus("error");
      setAlertMsg("Veuillez cocher la case de consentement (Loi n° 2008-12).");
      return;
    }
    setAlertStatus("loading");
    setAlertMsg("");
    try {
      const res = await subscribeNewsletterFn({
        data: { email: alertEmail, consentement: alertConsent },
      });
      if (res.error) {
        setAlertStatus("error");
        setAlertMsg(res.error);
      } else {
        setAlertStatus("success");
        setAlertMsg(
          "Merci ! Vous serez informé dès la mise en ligne de l'Aftermovie 2026 et des dates 2027.",
        );
        setAlertEmail("");
        setAlertConsent(false);
      }
    } catch {
      setAlertStatus("error");
      setAlertMsg("Une erreur est survenue. Veuillez réessayer.");
    }
  };

  const { scrollYProgress: pageScrollProgress } = useScroll();
  const smoothPageProgress = useSpring(pageScrollProgress, {
    stiffness: 120,
    damping: 28,
    restDelta: 0.001,
  });

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const pillarDetails = [
    {
      ...piliers[0],
      wolofPulaar: "Pulaagu · Yéla",
      secondaryImg: "/gal10.webp",
      thirdImg: "/gal14.webp",
      highlights: [
        "Concerts géants sur les berges du fleuve à Podor et Ndioum",
        "Chants traditionnels Pekaan, Yéla et danses Wango",
        "Plateaux artistiques réunissant Sénégal, Mauritanie, Mali et Guinée",
      ],
      statValue: "+30",
      statLabel: "Groupes & Artistes sur scène",
    },
    {
      ...piliers[1],
      wolofPulaar: "Ñeeñal · Création",
      secondaryImg: "/gal16.webp",
      thirdImg: "/gal20.webp",
      highlights: [
        "Village artisanal mettant à l'honneur tisserands, potiers et bijoutiers",
        "Défilés de mode traditionnelle et créations contemporaines du Fouta",
        "Valorisation économique des coopératives féminines de la vallée",
      ],
      statValue: "100%",
      statLabel: "Savoir-faire authentique de la Vallée",
    },
    {
      ...piliers[2],
      wolofPulaar: "Miijo · Dialogue",
      secondaryImg: "/gal17.webp",
      thirdImg: "/gal21.webp",
      highlights: [
        "Panels sur l'environnement, la sécurité et l'intégration sous-régionale",
        "Rencontres intergénérationnelles et ateliers pour la jeunesse",
        "Plaidoyer pour le développement durable du bassin du fleuve Sénégal",
      ],
      statValue: "04",
      statLabel: "Nations réunies autour des tables rondes",
    },
  ];

  // Auto-advance "Les Rives de l'Harmonie" slider every 5.5s
  useEffect(() => {
    const timer = setInterval(() => {
      setActivePillarIdx((prev) => (prev + 1) % pillarDetails.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [pillarDetails.length]);

  // Auto-advance "Présentation" tabs every 6s
  useEffect(() => {
    const timer = setInterval(() => {
      setActivePresTab((prev) => (prev + 1) % 4);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "25%"]);

  const currentPillar = pillarDetails[activePillarIdx];

  return (
    <>
      {/* Barre de progression fluviale lumineuse tout en haut de l'écran */}
      <motion.div
        style={{ scaleX: smoothPageProgress }}
        className="fixed top-0 left-0 right-0 h-1 bg-linear-to-r from-primary via-sky-400 to-cyan-300 origin-left z-60 pointer-events-none shadow-[0_0_16px_rgba(56,189,248,0.8)]"
      />

      {/* ──────────────────── HERO CINÉMA ÉPURÉ & VIDÉO D'ARRIÈRE-PLAN UNIQUE ──────────────────── */}
      <section
        ref={heroRef}
        className="relative min-h-[92vh] flex flex-col justify-between overflow-hidden bg-[#030d18]"
      >
        {/* Une seule vidéo en arrière-plan (la vidéo officielle d'origine IHAWprBOmzs, sans superposition) */}
        <motion.div style={{ y: bgY }} className="absolute inset-0 bg-[#030d18] overflow-hidden">
          <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
            <iframe
              src="https://www.youtube-nocookie.com/embed/IHAWprBOmzs?autoplay=1&mute=1&loop=1&playlist=IHAWprBOmzs&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&disablekb=1&fs=0"
              title="Les Blues du Fleuve — Vidéo d'arrière-plan officielle"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[max(100vw,56.25vh)] h-[max(177.78vw,100vh)] scale-115 border-0 pointer-events-none"
            />
          </div>

          {/* Voile cinématique sobre pour une lisibilité parfaite sans alourdir l'image */}
          <div className="absolute inset-0 bg-linear-to-r from-[#030d18]/80 via-[#04111f]/40 to-transparent" />
          <div className="absolute inset-0 bg-linear-to-b from-[#030d18]/50 via-transparent to-[#030d18]" />
        </motion.div>

        {/* Contenu Principal Épuré & Respirant */}
        <div className="container-page pt-28 sm:pt-36 pb-8 relative z-10 flex-1 flex flex-col justify-center">
          <div className="max-w-3xl min-w-0">
            {/* Logo officiel + Badge sobre */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex flex-wrap items-center gap-4 mb-6"
            >
              <img
                src="/logo-festival.webp"
                alt="Les Blues du Fleuve — Logo officiel"
                className="h-14 sm:h-20 w-auto object-contain rounded-xl shadow-[0_12px_35px_rgba(0,0,0,0.45)]"
              />
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/35 bg-[#04111f]/70 backdrop-blur-xl px-4 py-2 text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.22em] text-sky-200">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                <span>Rétrospective · 18ème Édition (04–06 Déc 2026)</span>
              </div>
            </motion.div>

            {/* Titre Monumental */}
            <AnimatedText
              el="h1"
              text={t("festival.title")}
              className="luxury-text text-5xl sm:text-7xl md:text-8xl leading-[0.94] mb-5 text-white uppercase tracking-tighter drop-shadow-[0_10px_35px_rgba(0,0,0,0.65)]"
              delay={0.1}
            />

            {/* Une seule phrase d'accroche claire et lisible */}
            <p className="text-base sm:text-xl text-white/90 font-serif leading-relaxed max-w-xl drop-shadow">
              Retour en images sur trois jours inoubliables entre{" "}
              <strong className="font-bold text-sky-300">Podor</strong> et{" "}
              <strong className="font-bold text-sky-300">Ndioum</strong> autour de{" "}
              <strong className="font-bold text-white">Baaba Maal</strong>. Cap sur la 19ème édition
              !
            </p>

            {/* Deux boutons d'action clairs */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5"
            >
              <MagneticButton>
                <a
                  href="#galerie"
                  onClick={(e) => {
                    e.preventDefault();
                    setGalleryFilter("2026");
                    document.getElementById("galerie")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="inline-flex items-center justify-center gap-2.5 w-full sm:w-fit bg-sky-500 hover:bg-sky-400 px-7 py-4 rounded-full text-white font-black uppercase tracking-[0.18em] text-xs shadow-[0_12px_35px_rgba(14,165,233,0.45)] transition-all cursor-pointer"
                >
                  <Camera size={15} className="shrink-0" />
                  <span>Photos Édition 2026</span>
                </a>
              </MagneticButton>

              <MagneticButton>
                <button
                  type="button"
                  onClick={() => setTrailerOpen(true)}
                  className="inline-flex items-center justify-center gap-2.5 w-full sm:w-fit bg-[#04111f]/70 hover:bg-[#04111f]/90 backdrop-blur-xl border border-white/25 px-7 py-4 rounded-full text-white font-bold uppercase tracking-[0.18em] text-xs transition-all cursor-pointer"
                >
                  <Play size={15} className="shrink-0 text-sky-300 fill-current" />
                  <span>Film &amp; Bande-Annonce</span>
                </button>
              </MagneticButton>
            </motion.div>
          </div>
        </div>

        {/* ── BARRE BASSE COMPACTE : BILAN PODOR · NDIOUM + CAP 2027 ── */}
        <div className="container-page pb-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="rounded-3xl border border-sky-400/25 bg-[#04111f]/80 backdrop-blur-2xl p-4 sm:p-5 shadow-[0_20px_60px_rgba(0,0,0,0.6)] overflow-hidden"
          >
            <div className="grid lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-6 flex flex-wrap items-center justify-between sm:justify-start gap-4 sm:gap-6 px-2">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-2xl bg-sky-500/15 border border-sky-400/35 flex items-center justify-center text-sky-300 shrink-0">
                    <MapPin size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-sky-300">
                      18e Édition · 04–06 Déc. 2026
                    </p>
                    <p className="font-display text-lg sm:text-2xl font-black text-white leading-tight">
                      Podor &amp; Ndioum
                    </p>
                  </div>
                </div>

                <a
                  href="https://lesbluesdufleuve.com/"
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/8 hover:bg-white/15 border border-white/15 text-[11px] font-bold text-sky-200 transition-colors"
                >
                  <Globe size={13} className="text-sky-400" />
                  <span>lesbluesdufleuve.com</span>
                </a>
              </div>

              <div className="lg:col-span-6">
                <Countdown
                  targetDate={FESTIVAL_CONFIG.startDate}
                  className="!bg-white/[0.04] !border-white/12"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ──────────────────── BANDEAU DÉFILANT CONTINU (MARQUEE STYLE CJS) ──────────────────── */}
      <div className="relative z-20 bg-[#071c33] text-white py-4 overflow-hidden border-y border-sky-400/25 shadow-lg select-none">
        <motion.div
          className="flex whitespace-nowrap items-center gap-10 w-max"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 32, ease: "linear", repeat: Infinity }}
        >
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-10">
              {[
                "MERCI À TOUS · 18ÈME ÉDITION COURONNÉE DE SUCCÈS",
                "NOUVELLES PHOTOS OFFICIELLES 2026 DISPONIBLES",
                "PODOR & NDIOUM · VALLÉE DU FLEUVE SÉNÉGAL",
                "CO-PRODUCTION MARVA GROUP & BAABA MAAL",
                "CAP SUR LA 19ÈME ÉDITION EN DÉCEMBRE 2027",
              ].map((item) => (
                <span
                  key={`${dup}-${item}`}
                  className="inline-flex items-center gap-4 text-xs font-extrabold uppercase tracking-[0.25em] text-white/95"
                >
                  <span className="h-2 w-2 rounded-full bg-sky-400" />
                  {item}
                </span>
              ))}
            </div>
          ))}
        </motion.div>
      </div>

      {/* ──────────────────── LES RIVES DE L'HARMONIE : SLIDER INTERACTIF (STYLE BOKK | JANG | LIGEEY) ──────────────────── */}
      <section className="relative border-b border-border bg-background overflow-hidden">
        <div className="container-page py-20 md:py-28 relative z-10">
          {/* En-tête de section */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/25 bg-primary/10 mb-4">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="text-xs uppercase tracking-[0.35em] text-primary font-bold">
                  {t("festival.theme17")}
                </span>
              </div>
              <h2 className="luxury-text text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tighter text-foreground">
                {t("festival.themeTitle1")}{" "}
                <span className="text-primary">{t("festival.themeTitle2")}</span>
              </h2>
            </div>
            <p className="text-base sm:text-lg text-muted-foreground font-serif italic max-w-xl">
              {t("festival.themeSubtitle")}
            </p>
          </div>

          {/* Barre d'onglets interactifs avec jauge de défilement automatique (Bokk | Jang | Ligeey style) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-8">
            {pillarDetails.map((item, idx) => {
              const active = idx === activePillarIdx;
              const PillarIcon = item.Icon;
              return (
                <button
                  key={item.titre}
                  type="button"
                  onClick={() => setActivePillarIdx(idx)}
                  className={`group relative text-left p-5 rounded-2xl border transition-all duration-300 overflow-hidden cursor-pointer ${
                    active
                      ? "bg-primary text-white border-primary shadow-xl shadow-primary/15"
                      : "bg-card hover:bg-muted/60 text-foreground border-border"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <span
                      className={`text-[11px] font-extrabold uppercase tracking-[0.25em] ${
                        active ? "text-sky-200" : "text-primary"
                      }`}
                    >
                      0{idx + 1} · {item.wolofPulaar}
                    </span>
                    <PillarIcon
                      size={18}
                      className={active ? "text-sky-200" : "text-muted-foreground"}
                    />
                  </div>
                  <div className="font-display text-xl sm:text-2xl font-black uppercase tracking-tight">
                    {item.titre}
                  </div>
                  <p
                    className={`text-xs mt-1 line-clamp-1 ${
                      active ? "text-white/80" : "text-muted-foreground"
                    }`}
                  >
                    {item.tag}
                  </p>

                  {/* Barre de progression animée en bas de l'onglet actif */}
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/10">
                    {active && (
                      <motion.div
                        key={`progress-${activePillarIdx}`}
                        className="h-full bg-sky-300"
                        initial={{ width: "0%" }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 5.5, ease: "linear" }}
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Grand panneau animé ( Texte qui glisse à gauche + Photos qui glissent à droite ) */}
          <div className="rounded-3xl border border-border bg-card shadow-xl overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentPillar.titre}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="grid lg:grid-cols-12 items-stretch"
              >
                {/* Texte & Points Clés (6 cols) */}
                <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-between">
                  <div>
                    <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.25em] text-primary mb-3">
                      <span>Pilier 0{activePillarIdx + 1}</span>
                      <span>•</span>
                      <span>{currentPillar.tag}</span>
                    </div>

                    <h3 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-foreground mb-4">
                      {currentPillar.titre}
                    </h3>

                    <p className="text-base sm:text-lg text-muted-foreground font-serif leading-relaxed mb-8">
                      {currentPillar.desc}
                    </p>

                    <div className="space-y-3.5">
                      {currentPillar.highlights.map((pt, i) => (
                        <motion.div
                          key={pt}
                          initial={{ opacity: 0, x: -15 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.1 + 0.15 }}
                          className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-muted/50 border border-border/60"
                        >
                          <span className="h-6 w-6 rounded-full bg-primary text-white text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                            {i + 1}
                          </span>
                          <span className="text-sm sm:text-base text-foreground font-medium">
                            {pt}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-border flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-baseline gap-3">
                      <span className="font-display text-3xl sm:text-4xl font-black text-primary">
                        {currentPillar.statValue}
                      </span>
                      <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-muted-foreground">
                        {currentPillar.statLabel}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setActivePillarIdx(
                            (prev) => (prev - 1 + pillarDetails.length) % pillarDetails.length,
                          )
                        }
                        aria-label="Pilier précédent"
                        className="h-10 w-10 rounded-full border border-border hover:bg-primary hover:text-white hover:border-primary flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActivePillarIdx((prev) => (prev + 1) % pillarDetails.length)
                        }
                        aria-label="Pilier suivant"
                        className="h-10 w-10 rounded-full border border-border hover:bg-primary hover:text-white hover:border-primary flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Composition Photo Dynamique (6 cols) */}
                <div className="lg:col-span-6 relative min-h-80 sm:min-h-105 bg-slate-950 overflow-hidden">
                  <OptimizedImage
                    src={currentPillar.img}
                    alt={currentPillar.titre}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 scale-105"
                    objectPosition="center"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-[#04111f]/90 via-transparent to-black/20" />

                  {/* Mini-galerie flottante en bas de l'image */}
                  <div className="absolute bottom-5 left-5 right-5 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl overflow-hidden border-2 border-white/30 shadow-2xl h-28 sm:h-32 relative group">
                      <OptimizedImage
                        src={currentPillar.secondaryImg}
                        alt={currentPillar.titre}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>
                    <div className="rounded-2xl overflow-hidden border-2 border-white/30 shadow-2xl h-28 sm:h-32 relative group">
                      <OptimizedImage
                        src={currentPillar.thirdImg}
                        alt={currentPillar.titre}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* ── RUBAN PHOTOGRAPHIE EN DÉFILEMENT CONTINU + SWIPE MOBILE ── */}
        <div className="pb-16">
          <div className="container-page mb-4 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-[0.25em] text-primary">
              Instantanés du Fleuve · Défilement en continu
            </span>
            <span className="text-xs text-muted-foreground font-serif italic">
              Glissez ou touchez une photo pour l&apos;agrandir
            </span>
          </div>
          <AutoScrollStrip direction="left" speed={42} className="px-4">
            {[...galleryImages.slice(0, 13), ...galleryImages.slice(0, 13)].map((img, i) => (
              <button
                key={`strip-${i}-${img.id}`}
                type="button"
                onClick={() => openLightbox(i % 13)}
                className="relative h-52 sm:h-60 w-auto rounded-2xl overflow-hidden border border-border shadow-md group cursor-pointer shrink-0 bg-[#04111f]"
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  loading="lazy"
                  className="h-full w-auto block transition-transform duration-700 group-hover:scale-105"
                />
                {img.edition === "2026" && (
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-sky-500/90 backdrop-blur-md text-[9px] font-black uppercase tracking-widest text-white shadow">
                    Édition 2026
                  </span>
                )}
                <div className="absolute inset-0 bg-linear-to-t from-black/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                  <span className="text-xs font-semibold text-white line-clamp-1">{img.alt}</span>
                </div>
              </button>
            ))}
          </AutoScrollStrip>
        </div>
      </section>

      {/* ──────────────────── PRÉSENTATION : CARROUSEL INTERACTIF PODOR & NDIOUM ──────────────────── */}
      <section
        id="presentation-podor"
        className="relative border-b border-border bg-muted/25 overflow-hidden"
      >
        <div className="container-page py-20 md:py-28">
          <div className="max-w-6xl mx-auto">
            {/* Header + Chiffres clés animés */}
            <div className="grid lg:grid-cols-12 gap-8 items-end mb-12">
              <div className="lg:col-span-7">
                <p className="text-xs uppercase tracking-[0.3em] text-primary font-bold mb-2.5">
                  {t("festival.presentation")}
                </p>
                <h2 className="luxury-text text-3xl sm:text-5xl md:text-6xl uppercase tracking-tighter text-foreground mb-4">
                  {t("festival.presentationTitle1")}{" "}
                  <span className="text-primary">Podor et Ndioum</span>
                </h2>
                <p className="text-muted-foreground font-serif text-base sm:text-lg leading-relaxed">
                  {t("festival.presentationDesc")} <strong>Baaba Maal</strong>
                  {t("festival.presentationDesc2")}
                </p>
              </div>

              {/* Compteurs d'impact style CJS */}
              <div className="lg:col-span-5 grid grid-cols-3 gap-3">
                {[
                  { num: "2006", label: "Création" },
                  { num: "18", label: "Éditions" },
                  { num: "04", label: "Pays Unis" },
                ].map((st) => (
                  <div
                    key={st.label}
                    className="rounded-2xl bg-card border border-border p-4 text-center shadow-sm"
                  >
                    <div className="luxury-text text-2xl sm:text-3xl md:text-4xl text-primary">
                      {st.num}
                    </div>
                    <div className="text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground mt-1">
                      {st.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Navigation par onglets glissants (Objectifs | Retombées | Activités Phares | Bénéficiaires) */}
            <div className="flex flex-wrap items-center gap-2 mb-6">
              {[
                {
                  id: 0,
                  label: t("festival.objectives"),
                  sub: "04 Axes Stratégiques",
                  icon: Target,
                },
                { id: 1, label: t("festival.outcomes"), sub: "Impact Territorial", icon: Sparkles },
                {
                  id: 2,
                  label: t("festival.keyActivities"),
                  sub: "Programmation",
                  icon: Mic,
                },
                {
                  id: 3,
                  label: t("festival.beneficiaries"),
                  sub: "08 Communautés",
                  icon: Users,
                },
              ].map((tab) => {
                const TabIcon = tab.icon;
                const isSelected = activePresTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActivePresTab(tab.id)}
                    className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? "bg-primary text-white border-primary shadow-lg shadow-primary/20"
                        : "bg-card hover:bg-muted text-foreground border-border"
                    }`}
                  >
                    <TabIcon size={18} className={isSelected ? "text-sky-200" : "text-primary"} />
                    <div>
                      <div className="text-xs sm:text-sm font-extrabold uppercase tracking-wider">
                        {tab.label}
                      </div>
                      <div
                        className={`text-[10px] ${
                          isSelected ? "text-sky-200" : "text-muted-foreground"
                        }`}
                      >
                        {tab.sub}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Contenu glissant selon l'onglet actif */}
            <div className="rounded-3xl border border-border bg-card p-6 sm:p-10 shadow-xl min-h-85 flex flex-col justify-between">
              <AnimatePresence mode="wait">
                {activePresTab === 0 && (
                  <motion.div
                    key="tab-objectifs"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.4 }}
                    className="grid md:grid-cols-2 gap-4"
                  >
                    {[
                      {
                        icon: Globe,
                        text: t("festival.obj1"),
                        sub: "Rapprocher les peuples riverains du Sénégal, de la Mauritanie, du Mali et de la Guinée",
                        img: "/gal11.webp",
                      },
                      {
                        icon: Music2,
                        text: t("festival.obj2"),
                        sub: "Créer des résidences et des scènes partagées entre jeunes talents et légendes",
                        img: "/gal13.webp",
                      },
                      {
                        icon: Palette,
                        text: t("festival.obj3"),
                        sub: "Faire rayonner la musique, les contes et l'artisanat du Fouta Toro à l'international",
                        img: "/gal15.webp",
                      },
                      {
                        icon: Award,
                        text: t("festival.obj4"),
                        sub: "Bâtir des infrastructures culturelles pérennes à Podor et Ndioum",
                        img: "/gal18.webp",
                      },
                    ].map(({ icon: Icon, text, sub, img }, i) => (
                      <div
                        key={text}
                        className="group flex items-center gap-4 p-4 rounded-2xl border border-border bg-muted/30 hover:border-primary/40 transition-all"
                      >
                        <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 relative">
                          <OptimizedImage
                            src={img}
                            alt={text}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-primary mb-1">
                            <Icon size={12} /> Objectif 0{i + 1}
                          </div>
                          <h4 className="font-display text-base font-bold text-foreground leading-snug">
                            {text}
                          </h4>
                          <p className="text-xs text-muted-foreground font-serif mt-1">{sub}</p>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}

                {activePresTab === 1 && (
                  <motion.div
                    key="tab-retombees"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.4 }}
                    className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4"
                  >
                    {[
                      {
                        icon: Heart,
                        label: t("festival.outcome1"),
                        sub: "Dialogue interculturel et cohésion sociale dans le bassin du fleuve",
                        img: "/gal22.webp",
                      },
                      {
                        icon: Target,
                        label: t("festival.outcome2"),
                        sub: "Dynamisation de l'économie locale, de l'hôtellerie et des transports",
                        img: "/gal23.webp",
                      },
                      {
                        icon: MapPin,
                        label: t("festival.outcome3"),
                        sub: "Mise en valeur touristique des quais historiques de Podor et de Ndioum",
                        img: "/gal24.webp",
                      },
                      {
                        icon: TreePine,
                        label: t("festival.outcome4"),
                        sub: "Sensibilisation écologique et promotion des artisans de la vallée",
                        img: "/gal25.webp",
                      },
                    ].map(({ icon: Icon, label, sub, img }) => (
                      <div
                        key={label}
                        className="rounded-2xl border border-border overflow-hidden bg-muted/20 flex flex-col justify-between group"
                      >
                        <div className="h-36 relative overflow-hidden">
                          <OptimizedImage
                            src={img}
                            alt={label}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          />
                          <div className="absolute inset-0 bg-linear-to-t from-black/70 to-transparent" />
                          <div className="absolute bottom-3 left-3 h-9 w-9 rounded-xl bg-primary text-white flex items-center justify-center">
                            <Icon size={16} />
                          </div>
                        </div>
                        <div className="p-4 flex-1">
                          <h4 className="font-display text-base font-bold text-foreground">
                            {label}
                          </h4>
                          <p className="text-xs text-muted-foreground font-serif mt-1.5 leading-relaxed">
                            {sub}
                          </p>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}

                {activePresTab === 2 && (
                  <motion.div
                    key="tab-activites"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.4 }}
                    className="grid md:grid-cols-3 gap-5"
                  >
                    {[
                      {
                        icon: Music2,
                        label: t("festival.activity1"),
                        desc: "Grands concerts populaires sur les berges du fleuve à Podor et Ndioum, avec Baaba Maal et les voix du Fouta.",
                        img: "/gal19.webp",
                      },
                      {
                        icon: Palette,
                        label: t("festival.activity2"),
                        desc: "Foires artisanales, régates de pirogues sur le fleuve Sénégal et défilés de mode traditionnelle.",
                        img: "/gal12.webp",
                      },
                      {
                        icon: Users,
                        label: t("festival.activity3"),
                        desc: "Forums citoyens, ateliers de formation NANN-K et caravanes de sensibilisation.",
                        img: "/gal15.webp",
                      },
                    ].map(({ icon: Icon, label, desc, img }, i) => (
                      <div
                        key={label}
                        className="rounded-2xl border border-border overflow-hidden bg-muted/20 group"
                      >
                        <div className="h-44 relative overflow-hidden">
                          <OptimizedImage
                            src={img}
                            alt={label}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-primary text-white text-[10px] font-black uppercase tracking-widest">
                            0{i + 1}
                          </div>
                        </div>
                        <div className="p-5">
                          <div className="inline-flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-wider mb-1">
                            <Icon size={14} /> Activité Phare
                          </div>
                          <h4 className="font-display text-lg font-bold text-foreground">
                            {label}
                          </h4>
                          <p className="text-xs sm:text-sm text-muted-foreground font-serif mt-2 leading-relaxed">
                            {desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}

                {activePresTab === 3 && (
                  <motion.div
                    key="tab-beneficiaires"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.4 }}
                    className="space-y-6"
                  >
                    <p className="text-sm sm:text-base text-muted-foreground font-serif max-w-3xl">
                      Le Festival Les Blues du Fleuve agit directement au bénéfice des forces vives
                      de la Vallée du Fleuve Sénégal :
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                      {[
                        t("festival.benMusicians"),
                        t("festival.benArtisans"),
                        t("festival.benWomen"),
                        t("festival.benYouth"),
                        t("festival.benHerders"),
                        t("festival.benFishermen"),
                        t("festival.benFarmers"),
                        t("festival.benLocal"),
                      ].map((tag, idx) => (
                        <div
                          key={tag}
                          className="p-4 rounded-2xl border border-border bg-muted/30 flex items-center gap-3 hover:border-primary/50 transition-colors"
                        >
                          <span className="h-8 w-8 rounded-xl bg-primary/10 text-primary font-display text-xs font-black flex items-center justify-center shrink-0">
                            0{idx + 1}
                          </span>
                          <span className="text-xs sm:text-sm font-bold text-foreground">
                            {tag}
                          </span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Pied du carrousel de présentation */}
              <div className="mt-8 pt-5 border-t border-border flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                    <Award size={18} />
                  </div>
                  <div className="text-xs sm:text-sm">
                    <span className="text-muted-foreground">
                      {t("festival.enRoutePatronLabel")} :{" "}
                    </span>
                    <strong className="text-foreground">{t("festival.enRoutePatronValue")}</strong>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {[0, 1, 2, 3].map((idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActivePresTab(idx)}
                      aria-label={`Onglet ${idx + 1}`}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        activePresTab === idx ? "w-8 bg-primary" : "w-2 bg-border"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────────── MOT DU PRODUCTEUR EXÉCUTIF (STYLE MAGAZINE ÉDITORIAL BLEU FLEUVE) ──────────────────── */}
      <section className="relative border-b border-border bg-background overflow-clip">
        <div className="container-page py-20 md:py-28 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className="max-w-6xl mx-auto"
          >
            <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* LEFT / TOP (5 cols) — Portrait Officiel Sticky d'Oumar WADE */}
              <div className="lg:col-span-5 lg:sticky lg:top-28 rounded-3xl border border-border bg-[#04111f] shadow-2xl overflow-hidden relative">
                <div className="h-1.5 w-full bg-linear-to-r from-primary via-sky-500 to-cyan-400" />
                <div className="p-6 sm:p-8 relative overflow-hidden">
                  <div className="absolute -top-20 -left-20 w-72 h-72 bg-sky-500/15 rounded-full blur-3xl pointer-events-none" />
                  <div className="absolute -bottom-20 -right-20 w-72 h-72 bg-primary/25 rounded-full blur-3xl pointer-events-none" />

                  <div className="relative z-10 flex items-center justify-between gap-2 mb-6">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/15 border border-sky-400/35 text-sky-300 text-[10px] font-extrabold uppercase tracking-[0.2em]">
                      <Award size={13} className="text-sky-400" />
                      <span>{t("festival.producerWord")}</span>
                    </div>
                    <span className="text-[11px] font-display font-bold text-white/70 uppercase tracking-widest">
                      18ème Édition
                    </span>
                  </div>

                  <div className="relative z-10">
                    <div className="relative aspect-3/4 w-full max-w-sm mx-auto rounded-2xl overflow-hidden border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.6)] group">
                      <img
                        src="/oumar-wade-2026.webp"
                        alt="Oumar WADE — Producteur Exécutif du Festival Les Blues du Fleuve"
                        className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-linear-to-t from-[#04111f] via-[#04111f]/15 to-transparent" />

                      <div className="absolute bottom-0 left-0 right-0 p-5">
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-sky-300 mb-1">
                          {t("festival.executiveProducer")}
                        </p>
                        <h3 className="font-display text-2xl sm:text-3xl font-black text-white tracking-tight">
                          Oumar WADE
                        </h3>
                        <p className="text-xs text-white/80 font-serif mt-0.5">
                          Festival International Les Blues du Fleuve
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="relative z-10 mt-6 pt-5 border-t border-white/10 flex items-center justify-between text-[11px] text-white/70 font-semibold uppercase tracking-wider">
                    <span>Culture &amp; Patrimoine</span>
                    <span className="text-sky-400">•</span>
                    <span>Podor &amp; Ndioum</span>
                    <span className="text-sky-400">•</span>
                    <span>Fouta Toro</span>
                  </div>
                </div>
              </div>

              {/* RIGHT (7 cols) — Tribune Intégrale du Producteur Exécutif */}
              <div className="lg:col-span-7 rounded-3xl border border-border bg-card shadow-xl overflow-hidden">
                <div className="h-1.5 w-full bg-linear-to-r from-primary via-sky-500 to-cyan-400" />
                <div className="p-6 sm:p-10 lg:p-12 flex flex-col justify-between">
                  <div>
                    <div className="mb-8">
                      <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-primary mb-2">
                        Tribune Officielle · 18ème Édition
                      </p>
                      <h2 className="luxury-text text-3xl sm:text-4xl lg:text-5xl font-black text-foreground uppercase tracking-tighter leading-tight">
                        {t("festival.producerTitle")}
                      </h2>
                      <p className="font-display text-lg sm:text-xl font-bold text-primary mt-2">
                        Oumar WADE
                      </p>
                      <div className="h-1 w-20 rounded-full bg-primary mt-4" />
                    </div>

                    <div className="space-y-5 font-serif text-base sm:text-lg leading-relaxed text-muted-foreground">
                      <p className="text-foreground font-medium border-l-4 border-primary pl-4 sm:pl-5 py-2 bg-primary/[0.04] rounded-r-xl">
                        {t("festival.producerMsg1")}
                      </p>
                      <p className={!showFullProducerMsg ? "line-clamp-3" : ""}>
                        {t("festival.producerMsg2")}
                      </p>

                      <AnimatePresence initial={false}>
                        {showFullProducerMsg && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                            className="overflow-hidden space-y-5"
                          >
                            <p>{t("festival.producerMsg3")}</p>
                            <p>{t("festival.producerMsg4")}</p>
                            <p className="text-foreground/90 font-medium">
                              {t("festival.producerMsg5")}
                            </p>

                            {/* Encadré spécial : Ndioum & Hommage à Birom Diop dit Baye Fall */}
                            <div className="my-6 rounded-2xl border border-primary/20 bg-primary/[0.04] p-5 sm:p-6 space-y-4">
                              <div className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-primary">
                                <Heart size={13} className="text-primary" />
                                <span>Ndioum &amp; Hommage à Birom Diop dit Baye Fall</span>
                              </div>
                              <p className="text-foreground/90">{t("festival.producerMsg6")}</p>
                              <p className="text-foreground/90">{t("festival.producerMsg7")}</p>
                              <p className="italic text-foreground">{t("festival.producerMsg8")}</p>
                            </div>

                            <p>{t("festival.producerMsg9")}</p>
                            <p>{t("festival.producerMsg10")}</p>
                            <p className="text-foreground font-semibold">
                              {t("festival.producerMsg11")}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => setShowFullProducerMsg((prev) => !prev)}
                          className="inline-flex items-center gap-2 rounded-full bg-primary/10 hover:bg-primary text-primary hover:text-white border border-primary/25 px-6 py-2.5 text-xs font-black uppercase tracking-[0.2em] transition-all cursor-pointer"
                        >
                          {showFullProducerMsg ? (
                            <>
                              <span>Réduire</span>
                              <ChevronUp size={15} />
                            </>
                          ) : (
                            <>
                              <span>Lire tout</span>
                              <ChevronDown size={15} />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Carte de Signature Officielle */}
                  <div className="mt-10 relative rounded-2xl overflow-hidden border border-primary/25 bg-[#04111f] p-6 sm:p-8 text-white shadow-xl">
                    <div className="absolute -right-10 -top-10 w-40 h-40 bg-sky-500/15 rounded-full blur-2xl pointer-events-none" />
                    <div className="absolute top-3 right-6 text-7xl text-sky-400/15 font-serif leading-none select-none pointer-events-none">
                      &rdquo;
                    </div>

                    <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                      <div>
                        <p className="font-display text-xl sm:text-2xl md:text-3xl font-black tracking-wide text-sky-300 leading-snug">
                          {t("festival.producerQuote")}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 pt-4 sm:pt-0 border-t sm:border-t-0 border-white/15 shrink-0">
                        <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-sky-300">
                          <Award size={18} />
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-widest text-sky-300 font-bold">
                            {t("festival.executiveProducer")}
                          </p>
                          <p className="font-display font-black text-base text-white leading-tight mt-0.5">
                            Oumar WADE
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ──────────────────── PROGRAMME OFFICIEL : 3 JOURS AU RYTHME DU FLEUVE ──────────────────── */}
      <section
        id="programme"
        className="relative border-b border-border bg-muted/20 overflow-hidden"
      >
        <div className="container-page py-24 md:py-28 relative z-10">
          {/* En-tête du Programme */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <div className="inline-flex flex-wrap items-center justify-center gap-2.5 px-4 py-2 rounded-full border border-primary/30 bg-primary/10 backdrop-blur-sm mb-6">
              <Calendar size={14} className="text-primary" />
              <span className="text-xs uppercase tracking-[0.28em] text-primary font-extrabold">
                Rétrospective · 04 au 06 décembre 2026 · Podor &amp; Ndioum · 18ème édition
              </span>
            </div>
            <h2 className="luxury-text text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-foreground uppercase tracking-tighter mb-4">
              Retour sur 3 jours au rythme du <span className="text-primary">fleuve</span>
            </h2>
            <p className="text-lg sm:text-xl text-muted-foreground font-serif max-w-2xl mx-auto">
              Revivez le programme complet qui a uni Podor et Ndioum autour de la musique, du
              patrimoine et de l&apos;intégration.
            </p>
          </motion.div>

          {/* Bande-annonce Officielle en Vedette */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-5xl mx-auto mb-16 rounded-3xl overflow-hidden border border-sky-400/35 bg-[#04111f] text-white shadow-2xl"
          >
            <div className="px-5 py-4 sm:px-7 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-400/35 flex items-center justify-center text-sky-300">
                  <Play size={15} className="fill-current ml-0.5" />
                </span>
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-sky-300 block">
                    Film &amp; Bande-Annonce Officielle · 18ème Édition
                  </span>
                  <h3 className="font-display text-base sm:text-lg font-bold text-white">
                    Les Blues du Fleuve 2026 — De Podor à Ndioum
                  </h3>
                </div>
              </div>
              <a
                href="#galerie"
                onClick={(e) => {
                  e.preventDefault();
                  setGalleryFilter("2026");
                  document.getElementById("galerie")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sky-500 hover:bg-sky-400 text-white text-[11px] font-extrabold uppercase tracking-wider transition cursor-pointer"
              >
                <Camera size={13} />
                <span>Voir l&apos;Album Photo 2026</span>
              </a>
            </div>
            <div className="aspect-video w-full bg-black relative">
              <iframe
                className="absolute inset-0 w-full h-full border-0"
                src="https://www.youtube-nocookie.com/embed/YPC6-s_Bxw8?rel=0&modestbranding=1"
                title="Bande-Annonce Officielle — Les Blues du Fleuve 2026"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </motion.div>

          {/* ──── LE PARCOURS : DE PODOR À NDIOUM (01 · 02 · 03) ──── */}
          <div className="mb-14">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-[0.3em] text-primary block mb-1">
                  Le parcours
                </span>
                <h3 className="font-display text-2xl sm:text-4xl font-black uppercase tracking-tight text-foreground">
                  De Podor à <span className="text-primary">Ndioum</span>
                </h3>
              </div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground font-bold">
                Cliquez sur une journée pour afficher ses horaires
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-5">
              {[
                {
                  num: "01",
                  date: "Vendredi 04 décembre",
                  place: "Le Village & Le Quai",
                  summary:
                    "Exposition, ouverture officielle, régates sur le fleuve, animations et soirées.",
                },
                {
                  num: "02",
                  date: "Samedi 05 décembre",
                  place: "Podor & Ndioum",
                  summary: "Forum, caravane, reboisement, pétanque et deux mégaconcerts.",
                },
                {
                  num: "03",
                  date: "Dimanche 06 décembre",
                  place: "Podor & Ndioum",
                  summary: "Conférence, carnaval et grands concerts de clôture.",
                },
              ].map((step, idx) => {
                const isSelected = activeDay === idx;
                return (
                  <button
                    key={step.num}
                    type="button"
                    onClick={() => setActiveDay(idx)}
                    className={`group text-left rounded-3xl p-6 sm:p-7 border transition-all duration-300 cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? "bg-[#04111f] text-white border-sky-400 shadow-xl shadow-sky-500/15 -translate-y-1"
                        : "bg-card text-foreground border-border hover:border-primary/40 hover:-translate-y-0.5 shadow-sm"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <span
                          className={`font-display text-4xl font-black leading-none ${
                            isSelected ? "text-sky-400" : "text-primary/25 group-hover:text-primary"
                          }`}
                        >
                          {step.num}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                            isSelected
                              ? "bg-sky-500/20 text-sky-300 border border-sky-400/30"
                              : "bg-primary/10 text-primary"
                          }`}
                        >
                          <MapPin size={11} />
                          {step.place}
                        </span>
                      </div>
                      <h4 className="font-display text-xl font-black uppercase tracking-tight mb-2">
                        {step.date}
                      </h4>
                      <p
                        className={`text-sm font-serif leading-relaxed ${
                          isSelected ? "text-white/80" : "text-muted-foreground"
                        }`}
                      >
                        {step.summary}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ──── JOUR APRÈS JOUR : LE PROGRAMME DÉTAILLÉ ──── */}
          {(() => {
            const detailedDays = [
              {
                dayName: "Vendredi",
                dayNum: "04",
                month: "déc.",
                headerLabel: "Jour 1 · Vendredi 04 décembre",
                title: "Le fleuve en fête",
                subtitle: "Ouverture officielle, régates sur le fleuve et premières soirées.",
                slots: [
                  {
                    time: "10h00",
                    title: "Exposition",
                    venue: "Le Village",
                    period: "Journée",
                    desc: "Ouverture des expositions d'artisanat, d'art et de savoir-faire de la vallée.",
                  },
                  {
                    time: "16h00",
                    title: "Ouverture officielle, régates & animations folkloriques",
                    venue: "Le Quai",
                    period: "Après-midi",
                    desc: "Allocutions officielles, régates traditionnelles de pirogues sur le fleuve et animations folkloriques.",
                  },
                  {
                    time: "22h00",
                    title: "Musique urbaine & talents locaux",
                    venue: "Le Quai",
                    period: "Soirée",
                    desc: "Scène ouverte aux jeunes talents et sonorités urbaines de la vallée.",
                  },
                  {
                    time: "22h00",
                    title: "Soirée avec le groupe Africa Star",
                    venue: "Le Village",
                    period: "Soirée",
                    desc: "Concert live festif dans l'enceinte du centre culturel The Village à Podor.",
                  },
                  {
                    time: "22h00",
                    title: "Projection de film",
                    venue: "Ndioum",
                    period: "Soirée",
                    desc: "Séance cinéma en plein air pour lancer les festivités à Ndioum.",
                  },
                ],
              },
              {
                dayName: "Samedi",
                dayNum: "05",
                month: "déc.",
                headerLabel: "Jour 2 · Samedi 05 décembre",
                title: "La vallée danse",
                subtitle: "Forum, caravane, reboisement, pétanque et deux mégaconcerts.",
                slots: [
                  {
                    time: "10h00",
                    title: "Forum des cellules NANN-K",
                    venue: "Ndioum",
                    period: "Matinée",
                    desc: "Échanges citoyens autour de l'agriculture, l'élevage, la pêche, la culture et le numérique.",
                  },
                  {
                    time: "15h00",
                    title: "Caravane Podor – Ndioum",
                    venue: "De Podor vers Ndioum",
                    period: "Après-midi",
                    desc: "Grande mobilisation populaire et culturelle reliant Podor à Ndioum.",
                  },
                  {
                    time: "16h00",
                    title: "Activité de reboisement",
                    venue: "Ndioum",
                    period: "Après-midi",
                    desc: "Action écologique citoyenne pour un Fouta vert et durable.",
                  },
                  {
                    time: "16h00",
                    title: "Tournoi de pétanque",
                    venue: "Le Quai · Podor",
                    period: "Après-midi",
                    desc: "Rencontre conviviale sur les berges historiques du fleuve à Podor.",
                  },
                  {
                    time: "22h00",
                    title: "Mégaconcert à Podor",
                    venue: "Terrain HLM · Podor",
                    period: "Soirée",
                    desc: "Grande scène urbaine et populaire réunissant les têtes d'affiche invitées et les talents de la vallée.",
                  },
                  {
                    time: "22h00",
                    title: "Mégaconcert à Ndioum",
                    venue: "Stade de Ndioum",
                    period: "Soirée",
                    desc: "Grand concert exceptionnel autour de Baaba Maal, Waly Seck, Ngaaka Blindé, Safari, les musiciens du terroir et invités.",
                  },
                ],
              },
              {
                dayName: "Dimanche",
                dayNum: "06",
                month: "déc.",
                headerLabel: "Jour 3 · Dimanche 06 décembre",
                title: "Le chant de l'intégration",
                subtitle: "Conférence, carnaval et grands concerts de clôture à Podor et Ndioum.",
                slots: [
                  {
                    time: "10h00",
                    title: "Conférence thématique",
                    venue: "Podor",
                    period: "Matinée",
                    desc: "Panel de réflexion sur la culture, l'intégration des peuples du fleuve et le développement.",
                  },
                  {
                    time: "16h00",
                    title: "Carnaval Les Blues du Fleuve",
                    venue: "Podor",
                    period: "Après-midi",
                    desc: "Grand défilé de troupes traditionnelles, danses, masques et couleurs du Fouta.",
                  },
                  {
                    time: "22h00",
                    title: "Concert de l'Intégration avec Baaba Maal",
                    venue: "Podor",
                    period: "Soirée · Clôture",
                    desc: "Apothéose sur le fleuve réunissant Baaba Maal et des artistes du Sénégal, du Mali, de la Guinée et de la Mauritanie.",
                  },
                  {
                    time: "22h00",
                    title: "Mégaconcert de clôture à Ndioum",
                    venue: "Ndioum",
                    period: "Soirée · Clôture",
                    desc: "Grande soirée de clôture festive réunissant Waly Seck, Ngaaka Blindé, Safari, Africa Star, Demba Guissé et les artistes invités.",
                  },
                ],
              },
            ];

            const currentDay = detailedDays[activeDay] ?? detailedDays[0];

            return (
              <div className="bg-card border border-border rounded-3xl p-6 sm:p-10 shadow-xl">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-border">
                  <div>
                    <span className="text-xs font-extrabold uppercase tracking-[0.3em] text-primary block mb-1.5">
                      Jour après jour
                    </span>
                    <h3 className="font-display text-2xl sm:text-4xl font-black uppercase tracking-tight text-foreground">
                      Le programme <span className="text-primary">détaillé</span>
                    </h3>
                  </div>

                  {/* Sélecteur de dates : Vendredi 04 déc. | Samedi 05 déc. | Dimanche 06 déc. */}
                  <div className="grid grid-cols-3 gap-2.5 sm:gap-3 w-full lg:w-auto">
                    {detailedDays.map((d, idx) => {
                      const active = idx === activeDay;
                      return (
                        <button
                          key={d.dayNum}
                          type="button"
                          onClick={() => setActiveDay(idx)}
                          className={`px-4 py-3 sm:px-6 rounded-2xl text-center transition-all cursor-pointer border ${
                            active
                              ? "bg-[#04111f] text-white border-sky-400 shadow-lg shadow-sky-500/20"
                              : "bg-muted/40 text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
                          }`}
                        >
                          <span
                            className={`block text-[10px] font-bold uppercase tracking-widest ${
                              active ? "text-sky-300" : "opacity-75"
                            }`}
                          >
                            {d.dayName}
                          </span>
                          <span className="font-display text-2xl sm:text-3xl font-black leading-tight block">
                            {d.dayNum}
                          </span>
                          <span className="block text-[10px] uppercase tracking-widest opacity-75">
                            {d.month}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentDay.headerLabel}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.25 }}
                    className="pt-8"
                  >
                    <div className="mb-8">
                      <span className="inline-block px-3.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-extrabold uppercase tracking-widest mb-2">
                        {currentDay.headerLabel}
                      </span>
                      <h4 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-foreground">
                        {currentDay.title}
                      </h4>
                      <p className="text-sm sm:text-base text-muted-foreground font-serif mt-1">
                        {currentDay.subtitle}
                      </p>
                    </div>

                    {/* Timeline Horaire */}
                    <div className="space-y-4">
                      {currentDay.slots.map((slot, sIdx) => {
                        const isNight = slot.period.startsWith("Soirée");
                        return (
                          <div
                            key={`${slot.time}-${slot.title}-${sIdx}`}
                            className={`rounded-2xl p-5 sm:p-6 border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                              isNight
                                ? "bg-[#04111f] text-white border-sky-400/30 shadow-md"
                                : "bg-muted/35 text-foreground border-border/80"
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
                              <div className="flex items-center gap-3 shrink-0 sm:w-28">
                                <Clock
                                  size={16}
                                  className={isNight ? "text-sky-400" : "text-primary"}
                                />
                                <span
                                  className={`font-display text-xl sm:text-2xl font-black ${
                                    isNight ? "text-sky-300" : "text-primary"
                                  }`}
                                >
                                  {slot.time}
                                </span>
                              </div>

                              <div>
                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                  <h5 className="font-display text-base sm:text-lg font-bold">
                                    {slot.title}
                                  </h5>
                                  {isNight && (
                                    <span className="px-2.5 py-0.5 rounded-full bg-sky-500/20 border border-sky-400/35 text-sky-300 text-[10px] font-extrabold uppercase tracking-wider">
                                      {slot.period}
                                    </span>
                                  )}
                                </div>
                                <p
                                  className={`text-xs sm:text-sm font-serif leading-relaxed ${
                                    isNight ? "text-white/75" : "text-muted-foreground"
                                  }`}
                                >
                                  {slot.desc}
                                </p>
                              </div>
                            </div>

                            <div className="shrink-0 self-start sm:self-center">
                              <span
                                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                                  isNight
                                    ? "bg-white/10 text-white border border-white/15"
                                    : "bg-card text-primary border border-primary/20"
                                }`}
                              >
                                <MapPin size={12} />
                                {slot.venue}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            );
          })()}

          {/* ──── MOMENTS FORTS 2026 : L'ALBUM DE LA 18ÈME ÉDITION ──── */}
          <div className="mt-14 rounded-3xl bg-[#04111f] text-white border border-sky-400/25 p-6 sm:p-10 shadow-xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-[0.3em] text-sky-300 block mb-1">
                  Moments Forts · Édition 2026
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight">
                  Le Fouta a <span className="text-sky-400">vibré</span>
                </h3>
                <p className="text-sm sm:text-base text-white/75 font-serif mt-1">
                  Allocutions, régates des Soubalbés, danses, masques et carnaval entre Podor et
                  Ndioum.
                </p>
              </div>
              <span className="text-[11px] uppercase tracking-widest text-sky-300/80 font-bold">
                Photos officielles 18ème édition · NANN-K Media
              </span>
            </div>

            {(() => {
              const ambianceShots = [
                {
                  src: "/gal40.webp",
                  caption: "Baaba Maal lors de l'allocution officielle 2026",
                  lightboxIdx: 0,
                },
                {
                  src: "/gal41.webp",
                  caption: "Les Soubalbés au cœur des Blues du Fleuve — Quai de Podor",
                  lightboxIdx: 1,
                },
                {
                  src: "/gal42.webp",
                  caption: "Femmes du Fouta en tenues traditionnelles et calebasses",
                  lightboxIdx: 2,
                },
                {
                  src: "/gal44.webp",
                  caption: "Danse traditionnelle devant la tribune officielle",
                  lightboxIdx: 4,
                },
                {
                  src: "/gal47.webp",
                  caption: "Masques traditionnels et percussions sur les berges",
                  lightboxIdx: 7,
                },
              ];

              return (
                <>
                  {/* Mobile & Tablette : défilement fluide automatique + swipe tactile */}
                  <div className="lg:hidden -mx-2">
                    <AutoScrollStrip direction="left" speed={36} className="px-2">
                      {[...ambianceShots, ...ambianceShots].map((shot, idx) => (
                        <button
                          key={`${shot.caption}-${idx}`}
                          type="button"
                          onClick={() => openLightbox(shot.lightboxIdx)}
                          className="group relative text-left rounded-2xl overflow-hidden border border-white/12 bg-black w-56 sm:w-64 aspect-4/5 shrink-0 cursor-pointer"
                        >
                          <img
                            src={shot.src}
                            alt={shot.caption}
                            loading="lazy"
                            className="w-full h-full object-cover object-top"
                          />
                          <div className="absolute inset-0 bg-linear-to-t from-[#04111f]/90 via-[#04111f]/20 to-transparent flex items-end p-3.5">
                            <p className="text-xs font-medium text-white/95 leading-snug">
                              {shot.caption}
                            </p>
                          </div>
                        </button>
                      ))}
                    </AutoScrollStrip>
                  </div>

                  {/* Desktop : grille panoramique 5 colonnes */}
                  <div className="hidden lg:grid lg:grid-cols-5 gap-3.5">
                    {ambianceShots.map((shot) => (
                      <button
                        key={shot.caption}
                        type="button"
                        onClick={() => openLightbox(shot.lightboxIdx)}
                        className="group relative text-left rounded-2xl overflow-hidden border border-white/12 bg-black aspect-4/5 cursor-pointer"
                      >
                        <img
                          src={shot.src}
                          alt={shot.caption}
                          loading="lazy"
                          className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-[#04111f]/90 via-[#04111f]/20 to-transparent flex items-end p-3.5">
                          <p className="text-xs font-medium text-white/95 leading-snug">
                            {shot.caption}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      </section>

      {/* ──────────────────── ARTISTES : SCÈNE PANORAMIQUE ACCORDÉON INTERACTIF ──────────────────── */}
      <section className="relative border-b border-border bg-[#04111f] text-white overflow-hidden">
        <div className="absolute -top-32 right-1/4 w-[32rem] h-[32rem] bg-sky-500/12 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute -bottom-32 left-1/4 w-[28rem] h-[28rem] bg-primary/20 rounded-full blur-[140px] pointer-events-none" />

        <div className="container-page py-24 md:py-28 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14"
          >
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-sky-400/35 bg-sky-500/15 backdrop-blur-sm mb-5">
                <Music2 size={14} className="text-sky-300" />
                <span className="text-xs uppercase tracking-[0.35em] text-sky-300 font-bold">
                  {t("festival.lineup")} · 18ème Édition
                </span>
              </div>
              <h2 className="luxury-text text-4xl sm:text-5xl lg:text-7xl font-black text-white uppercase tracking-tighter mb-3">
                {t("festival.artists")}
              </h2>
              <p className="text-base sm:text-lg text-white/75 font-serif">
                {t("festival.artistsSubtitle")} Survolez ou touchez un artiste pour déployer son
                univers.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/8 border border-white/15 text-xs sm:text-sm text-sky-300 font-bold self-start md:self-auto">
              <Star size={15} className="text-sky-400 fill-sky-400" />
              <span>{t("festival.confirmedArtists")}</span>
            </div>
          </motion.div>

          {/* DESKTOP : Accordéon Panoramique Cinoramas (5 panneaux extensibles) */}
          <div className="hidden lg:flex gap-3.5 h-[540px]">
            {artistes.map((a, idx) => {
              const isExpanded = activeArtistIdx === idx;
              return (
                <div
                  key={a.nom}
                  onMouseEnter={() => setActiveArtistIdx(idx)}
                  onClick={() => setSelectedArtist(a)}
                  style={{ flex: isExpanded ? 3.4 : 1 }}
                  className={`group relative rounded-3xl overflow-hidden border cursor-pointer transition-[flex,border-color,box-shadow] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isExpanded
                      ? "border-sky-400/60 shadow-[0_25px_70px_rgba(14,165,233,0.28)]"
                      : "border-white/15 hover:border-white/35"
                  }`}
                >
                  <OptimizedImage
                    src={a.img}
                    alt={a.nom}
                    className={`absolute inset-0 w-full h-full object-cover transition-transform duration-1000 ${
                      isExpanded ? "scale-105" : "scale-100 grayscale-[30%]"
                    }`}
                    objectPosition={a.objectPosition}
                  />
                  <div
                    className={`absolute inset-0 transition-opacity duration-500 ${
                      isExpanded
                        ? "bg-linear-to-t from-[#030d18] via-[#030d18]/40 to-transparent"
                        : "bg-linear-to-t from-[#030d18]/95 via-[#030d18]/50 to-[#030d18]/25"
                    }`}
                  />

                  {/* Numéro d'affiche en haut */}
                  <div className="absolute top-5 left-5 right-5 flex items-center justify-between z-10">
                    <span
                      className={`h-9 w-9 rounded-full flex items-center justify-center font-display text-xs font-black backdrop-blur-md border transition-colors ${
                        isExpanded
                          ? "bg-sky-500 text-white border-sky-300"
                          : "bg-black/40 text-white/75 border-white/20"
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    {isExpanded && (
                      <span className="px-3.5 py-1 rounded-full bg-[#04111f]/80 backdrop-blur-md border border-sky-400/40 text-[10px] font-black uppercase tracking-widest text-sky-300">
                        {a.role}
                      </span>
                    )}
                  </div>

                  {/* Contenu bas : vertical condensé si fermé, panoramique riche si ouvert */}
                  {isExpanded ? (
                    <div className="absolute bottom-0 left-0 right-0 p-7 z-10">
                      <div className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300 mb-1.5">
                        <MapPin size={13} className="text-sky-400" />
                        <span>{a.origine}</span>
                      </div>
                      <h3 className="font-display text-3xl xl:text-4xl font-black text-white tracking-tight">
                        {a.nom}
                      </h3>
                      <p className="mt-2.5 text-sm text-white/85 font-serif leading-relaxed line-clamp-3 max-w-xl">
                        {a.desc}
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedArtist(a);
                        }}
                        className="mt-5 inline-flex items-center gap-2 rounded-full bg-sky-500 hover:bg-sky-400 px-5 py-2.5 text-xs font-black uppercase tracking-widest text-white shadow-lg transition-all cursor-pointer"
                      >
                        <span>{t("festival.readMore")}</span>
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  ) : (
                    <div className="absolute bottom-6 left-0 right-0 flex flex-col items-center z-10 px-2">
                      <span
                        className="font-display text-lg font-black uppercase tracking-widest text-white/90 whitespace-nowrap"
                        style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                      >
                        {a.nom}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* MOBILE & TABLETTE : Sélecteur d'avatars tactile + Grande Carte Spotlight */}
          <div className="lg:hidden space-y-5">
            <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-none">
              {artistes.map((a, idx) => {
                const active = activeArtistIdx === idx;
                return (
                  <button
                    key={a.nom}
                    type="button"
                    onClick={() => setActiveArtistIdx(idx)}
                    className={`flex items-center gap-2.5 pr-4 pl-1.5 py-1.5 rounded-full border shrink-0 transition-all cursor-pointer ${
                      active
                        ? "bg-sky-500 border-sky-300 text-white shadow-lg shadow-sky-500/25"
                        : "bg-white/6 border-white/15 text-white/75"
                    }`}
                  >
                    <img
                      src={a.img}
                      alt={a.nom}
                      className="h-8 w-8 rounded-full object-cover object-top"
                    />
                    <span className="text-xs font-bold whitespace-nowrap">{a.nom}</span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.article
                key={artistes[activeArtistIdx].nom}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.35 }}
                onClick={() => setSelectedArtist(artistes[activeArtistIdx])}
                className="rounded-3xl overflow-hidden border border-sky-400/40 bg-[#071c33] shadow-2xl cursor-pointer"
              >
                <div className="relative aspect-4/5 sm:aspect-16/10">
                  <OptimizedImage
                    src={artistes[activeArtistIdx].img}
                    alt={artistes[activeArtistIdx].nom}
                    className="w-full h-full object-cover"
                    objectPosition={artistes[activeArtistIdx].objectPosition}
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-[#071c33] via-[#071c33]/25 to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5">
                    <span className="inline-block px-3 py-1 rounded-full bg-sky-500 text-white text-[10px] font-black uppercase tracking-widest mb-2">
                      {artistes[activeArtistIdx].role}
                    </span>
                    <h3 className="font-display text-3xl font-black text-white">
                      {artistes[activeArtistIdx].nom}
                    </h3>
                    <p className="text-xs text-sky-200 flex items-center gap-1 mt-1">
                      <MapPin size={12} /> {artistes[activeArtistIdx].origine}
                    </p>
                  </div>
                </div>
                <div className="p-5 sm:p-6">
                  <p className="text-sm text-white/85 font-serif leading-relaxed line-clamp-4">
                    {artistes[activeArtistIdx].desc}
                  </p>
                  <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between text-xs font-black uppercase tracking-widest text-sky-300">
                    <span>{t("festival.readMore")}</span>
                    <ArrowRight size={15} />
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>

          {/* ──── ÉGALEMENT À L'AFFICHE EN 2026 (SANS PHOTO REQUISE · STYLE AFFICHE DE FESTIVAL) ──── */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6 }}
            className="mt-12 rounded-3xl border border-sky-400/25 bg-white/[0.04] backdrop-blur-xl p-6 sm:p-8 lg:p-10"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-white/10 mb-7">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-[0.28em] text-sky-300 block mb-1.5">
                  Scènes de Podor &amp; Ndioum · 04 au 06 Décembre 2026
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
                  Ils ont fait vibrer <span className="text-sky-400">cette 18e édition</span>
                </h3>
              </div>
              <span className="text-xs text-white/65 font-serif italic">
                Mégaconcerts nocturnes · Talents urbains, orchestres &amp; voix de
                l&apos;intégration
              </span>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {[
                {
                  name: "Waly Seck",
                  stage: "Invité d'Honneur · Mégaconcert",
                  day: "Édition 2026",
                },
                {
                  name: "Ngaaka Blindé",
                  stage: "Scène Urbaine & Mégaconcert",
                  day: "Édition 2026",
                },
                {
                  name: "Safari",
                  stage: "Concert Live · Scènes du Festival",
                  day: "Édition 2026",
                },
                {
                  name: "Africa Star",
                  stage: "Le Village (Podor) & Scènes Live",
                  day: "Édition 2026",
                },
                {
                  name: "Baaba Maal & Daande Lenol",
                  stage: "Fondateur · Concerts Phares Podor & Ndioum",
                  day: "Édition 2026",
                },
                {
                  name: "Ensemble Lyrique Traditionnel",
                  stage: "Orchestre & Patrimoine Musical",
                  day: "Édition 2026",
                },
                {
                  name: "Musiciens du Terroir & Voix du Fouta",
                  stage: "Scènes de Podor & Ndioum",
                  day: "04–06 Déc",
                },
                {
                  name: "Voix du Mali, de Guinée & Mauritanie",
                  stage: "Concert de l'Intégration · Podor",
                  day: "Dim. 06 Déc",
                },
                {
                  name: "Talents Urbains de la Vallée",
                  stage: "Scène Ouverte · Le Quai de Podor",
                  day: "Ven. 04 Déc",
                },
              ].map((guest) => (
                <div
                  key={guest.name}
                  className="group rounded-2xl border border-white/12 bg-[#04111f]/70 hover:bg-sky-500/12 hover:border-sky-400/45 p-4 sm:p-5 transition-all flex flex-col justify-between gap-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-display text-lg sm:text-xl font-bold text-white group-hover:text-sky-300 transition-colors leading-snug">
                      {guest.name}
                    </h4>
                    <span className="px-2.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 text-[10px] font-extrabold uppercase tracking-wider shrink-0">
                      {guest.day}
                    </span>
                  </div>
                  <p className="text-xs text-white/65 flex items-center gap-1.5">
                    <Music2 size={12} className="text-sky-400 shrink-0" />
                    <span className="truncate">{guest.stage}</span>
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ──────────────────── GALERIE : NOUVEAUTÉS 2026 + BENTO ICONIQUE + DOUBLE PELLICULE ──────────────────── */}
      <section
        id="galerie"
        className="relative border-b border-border bg-background overflow-hidden py-24 md:py-28"
      >
        {(() => {
          const all2026 = galleryImages
            .map((img, globalIdx) => ({ img, globalIdx }))
            .filter(({ img }) => img.edition === "2026");
          const new2026Count = all2026.length;
          const archiveCount = galleryImages.length - new2026Count;
          const regatesCount = all2026.filter(({ img }) => img.category2026 === "regates").length;
          const traditionsCount = all2026.filter(
            ({ img }) => img.category2026 === "traditions",
          ).length;
          const scenesCount = all2026.filter(({ img }) => img.category2026 === "scenes").length;

          const masonryItems =
            galleryFilter === "2026"
              ? subFilter2026 === "all2026"
                ? all2026
                : all2026.filter(({ img }) => img.category2026 === subFilter2026)
              : galleryFilter === "archive"
                ? galleryImages
                    .map((img, globalIdx) => ({ img, globalIdx }))
                    .filter(({ img }) => img.edition !== "2026")
                    .slice(0, 12)
                : galleryImages.slice(0, 12).map((img, globalIdx) => ({ img, globalIdx }));

          return (
            <div className="container-page relative z-10 mb-14">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.8 }}
                className="flex flex-col md:flex-row md:items-end justify-between gap-6"
              >
                <div>
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/10 backdrop-blur-sm mb-5">
                    <Camera size={14} className="text-primary" />
                    <span className="text-xs uppercase tracking-[0.3em] text-primary font-bold">
                      Nouveaux clichés officiels 2026 ajoutés
                    </span>
                  </div>
                  <h2 className="luxury-text text-4xl sm:text-5xl lg:text-6xl font-black text-foreground uppercase tracking-tighter mb-2">
                    {t("festival.imageGallery")}
                  </h2>
                  <p className="text-base sm:text-lg text-muted-foreground font-serif">
                    Explorez les photos inédites de la 18ème édition (Podor &amp; Ndioum 2026) et
                    les archives historiques du festival.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openLightbox(0)}
                  className="inline-flex items-center gap-2 rounded-full bg-primary text-white px-6 py-3 text-xs font-black uppercase tracking-widest hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 self-start md:self-auto cursor-pointer"
                >
                  <Sparkles size={14} />
                  <span>Ouvrir le Diaporama ({galleryImages.length} photos)</span>
                </button>
              </motion.div>

              {/* Filtres d'album : Tout voir | Nouveautés 2026 | Archives */}
              <div className="mt-8 flex flex-wrap items-center gap-2.5">
                {[
                  { id: "all" as const, label: `Tout l'album (${galleryImages.length})` },
                  { id: "2026" as const, label: `Nouveautés · Édition 2026 (${new2026Count})` },
                  { id: "archive" as const, label: `Archives du Fleuve (${archiveCount})` },
                ].map((tab) => {
                  const active = galleryFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setGalleryFilter(tab.id);
                        if (tab.id !== "2026") setSubFilter2026("all2026");
                      }}
                      className={`px-4 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-wider border transition-all cursor-pointer ${
                        active
                          ? "bg-primary text-white border-primary shadow-md shadow-primary/20"
                          : "bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Sous-filtres thématiques de l'Édition 2026 */}
              {galleryFilter === "2026" && (
                <div className="mt-3.5 flex flex-wrap items-center gap-2">
                  {[
                    { id: "all2026" as const, label: `Tous (${new2026Count})` },
                    { id: "regates" as const, label: `Régates & Fleuve (${regatesCount})` },
                    {
                      id: "traditions" as const,
                      label: `Carnaval & Traditions (${traditionsCount})`,
                    },
                    {
                      id: "scenes" as const,
                      label: `Scènes & Artistes (${scenesCount} · suite à venir)`,
                    },
                  ].map((sub) => {
                    const activeSub = subFilter2026 === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => setSubFilter2026(sub.id)}
                        className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                          activeSub
                            ? "bg-[#04111f] text-sky-300 border-sky-400 shadow-sm"
                            : "bg-muted/50 text-muted-foreground border-border hover:text-foreground"
                        }`}
                      >
                        {sub.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Mosaïque Masonry sans aucune coupure (proportions 100% respectées) */}
              <div className="mt-8 columns-1 sm:columns-2 lg:columns-4 gap-4 space-y-4">
                {masonryItems.map(({ img, globalIdx }, idx) => (
                  <motion.div
                    key={`bento-${galleryFilter}-${subFilter2026}-${img.id}`}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: Math.min(idx * 0.04, 0.35) }}
                    onClick={() => openLightbox(globalIdx)}
                    className="group relative break-inside-avoid rounded-2xl overflow-hidden border border-border cursor-pointer shadow-lg bg-[#04111f]"
                  >
                    <img
                      src={img.src}
                      alt={img.alt}
                      loading="lazy"
                      className="w-full h-auto block transition-transform duration-700 group-hover:scale-105"
                    />
                    {img.edition === "2026" && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-sky-500/90 backdrop-blur-md border border-sky-300/40 text-[9px] font-black uppercase tracking-widest text-white shadow">
                        Édition 2026
                      </span>
                    )}
                    <div className="absolute inset-0 bg-linear-to-t from-[#04111f]/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between gap-3 p-4">
                      <span className="text-xs font-bold text-white line-clamp-2">{img.alt}</span>
                      <span className="h-8 w-8 rounded-full bg-sky-500/90 text-white flex items-center justify-center shrink-0">
                        <Zap size={14} />
                      </span>
                    </div>
                  </motion.div>
                ))}

                {/* Carte d'annonce des prochaines photos de concerts (Baaba Maal & Artistes) */}
                {galleryFilter === "2026" &&
                  (subFilter2026 === "scenes" || subFilter2026 === "all2026") && (
                    <div className="break-inside-avoid rounded-2xl border border-sky-400/35 bg-[#04111f] text-white p-6 shadow-lg space-y-3">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/20 border border-sky-400/35 text-[10px] font-black uppercase tracking-widest text-sky-300">
                        <Camera size={12} />
                        <span>Prochain arrivage HD</span>
                      </div>
                      <h3 className="font-display text-lg font-bold leading-snug">
                        Concerts Live de Baaba Maal &amp; Artistes Invités
                      </h3>
                      <p className="text-xs text-white/75 font-serif leading-relaxed">
                        Les clichés officiels des mégaconcerts nocturnes de Podor et Ndioum sont en
                        cours de sélection par <strong>NANN-K Media</strong> et seront ajoutés très
                        bientôt.
                      </p>
                      <a
                        href="#cap-2027"
                        onClick={(e) => {
                          e.preventDefault();
                          document
                            .getElementById("cap-2027")
                            ?.scrollIntoView({ behavior: "smooth" });
                        }}
                        className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-sky-300 hover:text-white transition"
                      >
                        <span>Être notifié de la mise en ligne</span>
                        <ArrowRight size={13} />
                      </a>
                    </div>
                  )}
              </div>
            </div>
          );
        })()}

        {/* Double Pellicule Cinéma en Mouvement Contraire + Swipe Tactile sur Mobile */}
        <div className="space-y-4">
          {/* Ruban 1 : glissement fluide vers la gauche */}
          <AutoScrollStrip direction="left" speed={42} className="px-4">
            {[...galleryImages.slice(12, 32), ...galleryImages.slice(12, 32)].map((img, i) => (
              <button
                key={`row1-${i}-${img.id}`}
                type="button"
                onClick={() => openLightbox(12 + (i % 20))}
                className="group relative h-52 sm:h-64 w-auto rounded-2xl overflow-hidden border border-border shrink-0 cursor-pointer shadow-md bg-[#04111f]"
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  loading="lazy"
                  className="h-full w-auto block transition-transform duration-700 group-hover:scale-105"
                />
                {img.edition === "2026" && (
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-sky-500/90 backdrop-blur-md text-[9px] font-black uppercase tracking-widest text-white shadow">
                    Édition 2026
                  </span>
                )}
                <div className="absolute inset-0 bg-linear-to-t from-[#04111f]/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3.5">
                  <span className="text-xs font-bold text-white line-clamp-1">{img.alt}</span>
                </div>
              </button>
            ))}
          </AutoScrollStrip>

          {/* Ruban 2 : glissement fluide en sens inverse (vers la droite) */}
          <AutoScrollStrip direction="right" speed={38} className="px-4">
            {[...galleryImages.slice(32), ...galleryImages.slice(32)].map((img, i) => {
              const sliceLen = Math.max(1, galleryImages.length - 32);
              return (
                <button
                  key={`row2-${i}-${img.id}`}
                  type="button"
                  onClick={() => openLightbox(32 + (i % sliceLen))}
                  className="group relative h-52 sm:h-64 w-auto rounded-2xl overflow-hidden border border-border shrink-0 cursor-pointer shadow-md bg-[#04111f]"
                >
                  <img
                    src={img.src}
                    alt={img.alt}
                    loading="lazy"
                    className="h-full w-auto block transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-[#04111f]/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3.5">
                    <span className="text-xs font-bold text-white line-clamp-1">{img.alt}</span>
                  </div>
                </button>
              );
            })}
          </AutoScrollStrip>
        </div>
      </section>

      {/* ──────────────────── ARCHIVES VIDÉO : LA CINÉMATHÈQUE DU FLEUVE ──────────────────── */}
      <section className="relative border-b border-border bg-[#04111f] text-white overflow-hidden">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[42rem] h-[24rem] bg-sky-500/15 rounded-full blur-[150px] pointer-events-none" />

        <div className="container-page py-24 md:py-28 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
          >
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-sky-400/35 bg-sky-500/15 backdrop-blur-sm mb-5">
                <Play size={14} className="text-sky-300" fill="currentColor" />
                <span className="text-xs uppercase tracking-[0.35em] text-sky-300 font-bold">
                  {t("festival.liveArchives")}
                </span>
              </div>
              <h2 className="luxury-text text-4xl sm:text-5xl lg:text-6xl font-black text-white uppercase tracking-tighter mb-2">
                {t("festival.mediaArchives")}
              </h2>
              <p className="text-base sm:text-lg text-white/75 font-serif">
                {t("festival.mediaArchivesSubtitle")} — Sélectionnez une archive dans la salle de
                projection.
              </p>
            </div>
            <span className="text-xs font-black uppercase tracking-[0.25em] text-sky-300">
              Vidéo {String(activeVideoIdx + 1).padStart(2, "0")} /{" "}
              {String(videos.length).padStart(2, "0")}
            </span>
          </motion.div>

          {/* Grand Écran Cinéma (8 cols) + Playlist Interactive (4 cols) */}
          <div className="grid lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-8 rounded-3xl overflow-hidden border border-sky-400/35 bg-black shadow-[0_25px_80px_rgba(14,165,233,0.22)] flex flex-col">
              <div className="aspect-video w-full relative bg-black">
                <iframe
                  key={videos[activeVideoIdx].id}
                  className="absolute inset-0 w-full h-full"
                  src={`https://www.youtube-nocookie.com/embed/${videos[activeVideoIdx].id}?rel=0&modestbranding=1`}
                  title={videos[activeVideoIdx].title}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <div className="p-5 sm:p-6 bg-[#071c33] border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-[0.24em] text-sky-300 block mb-1">
                    En projection · Archive Officielle
                  </span>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                    {videos[activeVideoIdx].title}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveVideoIdx((prev) => (prev - 1 + videos.length) % videos.length)
                    }
                    aria-label="Vidéo précédente"
                    className="h-10 w-10 rounded-full bg-white/10 hover:bg-sky-500 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveVideoIdx((prev) => (prev + 1) % videos.length)}
                    aria-label="Vidéo suivante"
                    className="h-10 w-10 rounded-full bg-white/10 hover:bg-sky-500 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </div>

            {/* Playlist Latérale Défilante */}
            <div className="lg:col-span-4 rounded-3xl border border-white/15 bg-[#071c33]/80 backdrop-blur-xl p-4 flex flex-col max-h-[500px]">
              <div className="px-2 pb-3 mb-3 border-b border-white/10 flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-[0.22em] text-sky-300">
                  Playlist du Festival
                </span>
                <span className="text-[11px] text-white/60 font-semibold">
                  {videos.length} vidéos
                </span>
              </div>

              <div className="space-y-2.5 overflow-y-auto pr-1 flex-1">
                {videos.map((v, idx) => {
                  const isPlaying = idx === activeVideoIdx;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setActiveVideoIdx(idx)}
                      className={`w-full flex items-center gap-3.5 p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        isPlaying
                          ? "bg-sky-500/20 border-sky-400 shadow-md"
                          : "bg-white/[0.04] hover:bg-white/10 border-white/8"
                      }`}
                    >
                      <div className="relative w-24 aspect-video rounded-xl overflow-hidden shrink-0 bg-black">
                        <img
                          src={`https://img.youtube.com/vi/${v.id}/mqdefault.jpg`}
                          alt={v.title}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                          <div
                            className={`h-7 w-7 rounded-full flex items-center justify-center ${
                              isPlaying ? "bg-sky-500 text-white" : "bg-black/60 text-white/90"
                            }`}
                          >
                            <Play size={12} fill="currentColor" />
                          </div>
                        </div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <span
                          className={`text-[10px] font-black uppercase tracking-wider block ${
                            isPlaying ? "text-sky-300" : "text-white/50"
                          }`}
                        >
                          {isPlaying
                            ? "● En lecture"
                            : `Archive 0${idx + 1}`.replace("010", "10").replace("011", "11")}
                        </span>
                        <p className="text-xs sm:text-sm font-bold text-white line-clamp-2 mt-0.5">
                          {v.title}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Encart : Aftermovie Officiel & Concerts Live 2026 en salle de montage */}
          <div className="mt-8 rounded-3xl border border-sky-400/30 bg-white/[0.04] backdrop-blur-xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-2xl bg-sky-500/15 border border-sky-400/35 flex items-center justify-center text-sky-300 shrink-0">
                <Film size={22} />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-[0.24em] text-sky-300 block mb-1">
                  En salle de montage · NANN-K Media
                </span>
                <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                  Aftermovie Officiel 2026 &amp; Concerts Live de Baaba Maal
                </h3>
                <p className="text-xs sm:text-sm text-white/75 font-serif mt-1 max-w-2xl leading-relaxed">
                  Les vidéos intégrales des mégaconcerts de Ndioum et Podor ainsi que le film
                  officiel de la 18ème édition arrivent très prochainement.
                </p>
              </div>
            </div>
            <a
              href="#cap-2027"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("cap-2027")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-sky-500 hover:bg-sky-400 text-white text-xs font-extrabold uppercase tracking-widest transition shrink-0 cursor-pointer"
            >
              <span>Être alerté dès la sortie</span>
              <ArrowRight size={14} />
            </a>
          </div>
        </div>
      </section>

      {/* ──────────────────── MERCI AU FOUTA & CAP SUR LA 19ÈME ÉDITION (2027) ──────────────────── */}
      <section
        id="cap-2027"
        className="relative py-20 md:py-24 bg-background border-b border-border overflow-hidden"
      >
        <div className="container-page relative z-10">
          <div className="rounded-3xl border border-sky-400/30 bg-[#04111f] text-white p-6 sm:p-10 lg:p-12 shadow-2xl relative overflow-hidden">
            <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-sky-500/15 blur-3xl pointer-events-none" />
            <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center relative z-10">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[10px] font-extrabold uppercase tracking-[0.24em]">
                  <CheckCircle2 size={13} />
                  <span>Remerciements Officiels · 18ème Édition</span>
                </div>
                <h2 className="luxury-text text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-white">
                  Merci au Fouta · <span className="text-sky-400">Cap sur 2027</span>
                </h2>
                <p className="text-sm sm:text-base text-white/80 font-serif leading-relaxed">
                  <strong>Baaba Maal</strong>, le producteur exécutif <strong>Oumar Wade</strong>,{" "}
                  <strong>MARVA Group</strong> et le centre culturel <strong>The Village</strong>{" "}
                  remercient chaleureusement les populations de <strong>Podor</strong> et{" "}
                  <strong>Ndioum</strong>, la communauté des pêcheurs <strong>Soubalbés</strong>, le
                  parrain <strong>Dr. Cheikh Oumar Anne</strong>, les artistes venus du Sénégal, de
                  la Mauritanie, du Mali et de la Guinée, ainsi que tous les festivaliers et médias.
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-bold text-sky-300">
                  <span className="px-3 py-1 rounded-full bg-white/8 border border-white/12">
                    Podor &amp; Ndioum unis
                  </span>
                  <span className="px-3 py-1 rounded-full bg-white/8 border border-white/12">
                    4 Pays du Fleuve
                  </span>
                  <span className="px-3 py-1 rounded-full bg-white/8 border border-white/12">
                    Rendez-vous en Décembre 2027 (19e Édition)
                  </span>
                </div>
              </div>

              {/* Alerte Aftermovie 2026 & 19e Édition 2027 */}
              <div className="lg:col-span-5 rounded-2xl border border-white/15 bg-white/[0.05] backdrop-blur-xl p-5 sm:p-6 space-y-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-sky-500/20 border border-sky-400/35 flex items-center justify-center text-sky-300 shrink-0">
                    <Mail size={16} />
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-sky-300 block">
                      Alerte Avant-Première
                    </span>
                    <h3 className="font-display text-base sm:text-lg font-bold text-white">
                      Aftermovie 2026 &amp; Dates 2027
                    </h3>
                  </div>
                </div>
                <p className="text-xs text-white/75 font-serif leading-relaxed">
                  Laissez votre email pour être averti dès l&apos;ajout des nouvelles photos de
                  concerts, de l&apos;Aftermovie officiel et de l&apos;ouverture de la 19ème édition
                  :
                </p>
                <form onSubmit={handleAlertSubscribe} className="space-y-3">
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="email"
                      required
                      value={alertEmail}
                      onChange={(e) => setAlertEmail(e.target.value)}
                      placeholder="votre@email.com"
                      className="flex-1 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-white/45 outline-none focus:border-sky-400"
                    />
                    <button
                      type="submit"
                      disabled={alertStatus === "loading"}
                      className="rounded-full bg-sky-500 hover:bg-sky-400 px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white transition disabled:opacity-50 cursor-pointer shrink-0"
                    >
                      {alertStatus === "loading" ? "Envoi..." : "M'alerter"}
                    </button>
                  </div>
                  <label className="flex items-start gap-2 text-[11px] text-white/70 leading-snug cursor-pointer select-none">
                    <input
                      type="checkbox"
                      required
                      checked={alertConsent}
                      onChange={(e) => setAlertConsent(e.target.checked)}
                      className="mt-0.5 h-3.5 w-3.5 rounded border-white/30 accent-sky-400 shrink-0 cursor-pointer"
                    />
                    <span>
                      J&apos;accepte de recevoir ces actualités conformément à la{" "}
                      <Link to="/confidentialite" className="text-sky-300 hover:underline">
                        Politique de confidentialité
                      </Link>{" "}
                      (Loi n° 2008-12, Art. 33). *
                    </span>
                  </label>
                </form>
                {alertMsg && (
                  <p
                    className={`text-xs font-semibold ${
                      alertStatus === "success" ? "text-emerald-400" : "text-red-400"
                    }`}
                  >
                    {alertMsg}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────────── INFOS PRATIQUES : PRÉPARER SA VENUE À PODOR & NDIOUM ──────────────────── */}
      <section
        id="infos-pratiques"
        className="relative py-24 bg-[#04111f] text-white border-t border-white/10 overflow-hidden"
      >
        <div className="absolute -top-32 left-1/4 w-96 h-96 rounded-full bg-sky-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full bg-primary/20 blur-3xl pointer-events-none" />

        <div className="container-page relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-sky-400/35 bg-sky-500/10 text-sky-300 text-xs font-extrabold uppercase tracking-[0.3em] mb-4">
                <MapPin size={14} className="text-sky-400" />
                <span>{t("festival.practicalBadge", "Guide du Festivalier")}</span>
              </div>
              <h2 className="font-display text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight">
                {t("festival.practicalTitle1", "Venir à")}{" "}
                <span className="text-sky-400">
                  {t("festival.practicalTitle2", "Podor & Ndioum")}
                </span>
              </h2>
            </div>
            <p className="text-base sm:text-lg text-white/75 font-serif max-w-xl leading-relaxed">
              {t(
                "festival.practicalSubtitle",
                "Tout ce qu'il faut savoir pour rejoindre le Fouta Toro, loger au bord du fleuve Sénégal et visiter le centre culturel The Village.",
              )}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Globe,
                tag: t("festival.practicalCard1Tag", "Accès & Route RN2"),
                title: t("festival.practicalCard1Title", "Rejoindre le Fouta"),
                desc: t(
                  "festival.practicalCard1Desc",
                  "Depuis Dakar (~480 km), empruntez l'autoroute puis la Route Nationale 2 via Saint-Louis et Richard-Toll jusqu'à Ndioum et Podor. Des liaisons régulières (cars climatisés et sept-places) partent quotidiennement.",
                ),
              },
              {
                icon: Heart,
                tag: t("festival.practicalCard2Tag", "Séjour & Teranga"),
                title: t("festival.practicalCard2Title", "Où loger sur place"),
                desc: t(
                  "festival.practicalCard2Desc",
                  "Maisons d'hôtes historiques sur les quais de Podor, hôtels et campements à Podor et Ndioum, ainsi que l'accueil traditionnel chez l'habitant toute l'année et lors de la prochaine édition en décembre 2027.",
                ),
              },
              {
                icon: Clock,
                tag: t("festival.practicalCard3Tag", "Ouvert toute l'année"),
                title: t("festival.practicalCard3Title", "Visiter The Village"),
                desc: t(
                  "festival.practicalCard3Desc",
                  "Au cœur de Podor, découvrez le musée du patrimoine Haalpulaar, les studios de création, les salles de formation NANN-K et les expositions d'artisanat de la vallée du fleuve.",
                ),
              },
              {
                icon: Shield,
                tag: t("festival.practicalCard4Tag", "Conseils pratiques"),
                title: t("festival.practicalCard4Title", "Bien vivre le Festival"),
                desc: t(
                  "festival.practicalCard4Desc",
                  "Journées ensoleillées et soirées fraîches au bord du fleuve en décembre : prévoyez une tenue légère en journée et une étole ou veste douce pour les concerts nocturnes en plein air.",
                ),
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-3xl p-6 sm:p-7 bg-white/[0.04] border border-white/12 hover:border-sky-400/50 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center mb-5">
                    <card.icon size={22} className="text-sky-400" />
                  </div>
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-sky-300 block mb-1.5">
                    {card.tag}
                  </span>
                  <h3 className="font-display text-xl font-bold text-white mb-3">{card.title}</h3>
                  <p className="text-sm text-white/75 font-serif leading-relaxed">{card.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Espace Presse, Kit Média Post-Festival & Actions Rapides */}
          <div className="mt-10 p-6 sm:p-8 rounded-3xl bg-white/[0.05] border border-sky-400/25 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.24em] text-sky-300">
                <FileText size={13} className="text-sky-400" />
                <span>Espace Presse &amp; Médias · Crédit officiel : NANN-K Media</span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                Journalistes, médias ou partenaires de la 19ème édition ?
              </h3>
              <p className="text-sm text-white/70 font-serif">
                Demandez le dossier bilan de la 18ème édition, les photos HD officielles sous crédit{" "}
                <strong>NANN-K Media</strong> ou préparez votre partenariat 2027 avec notre équipe à
                Podor.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href="mailto:contact@levillagepodor.com?subject=Demande%20Kit%20Presse%20%2F%20M%C3%A9dias%20-%20Les%20Blues%20du%20Fleuve"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold uppercase tracking-widest transition"
              >
                <Mail size={14} className="text-sky-400" />
                <span>Kit Presse HD</span>
              </a>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Podor+Senegal"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold uppercase tracking-widest transition"
              >
                <MapPin size={14} className="text-sky-400" />
                <span>{t("festival.practicalMaps", "Itinéraire Maps")}</span>
                <ExternalLink size={13} />
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-sky-500 hover:bg-sky-400 text-white text-xs font-extrabold uppercase tracking-widest shadow-lg shadow-sky-500/25 transition"
              >
                <span>{t("festival.practicalContact", "Contacter l'équipe")}</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────────── PARTENAIRES AVEC RUBAN DÉFILANT CONTINU ──────────────────── */}
      <section className="relative py-24 border-y border-border overflow-hidden bg-muted/20">
        <div className="container-page relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-2xl mx-auto mb-14"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/10 backdrop-blur-sm mb-6">
              <Heart size={14} className="text-primary" />
              <span className="text-xs uppercase tracking-[0.4em] text-primary font-bold">
                {t("festival.theySupportUs")}
              </span>
            </div>
            <h2 className="luxury-text text-4xl md:text-6xl lg:text-7xl font-black text-foreground uppercase tracking-tighter mb-4">
              {t("festival.our")} <span className="text-primary">{t("festival.partners")}</span>
            </h2>
            <p className="text-lg text-muted-foreground font-serif">
              {t("festival.partnersSubtitle")}
            </p>
          </motion.div>

          {/* Partenaires Stratégiques (MARVA Group, Sorano, Ndioum) */}
          <div className="grid md:grid-cols-2 gap-6 mb-12 max-w-4xl mx-auto">
            {[
              {
                name: "MARVA GROUP",
                role: "Partenaire Officiel & Co-Producteur",
                desc: "Partenaire stratégique et co-producteur de la 18ème édition du festival",
                icon: Diamond,
                highlight: true,
              },
              {
                name: "MAIRIE DE NDIOUM",
                role: "Ville Hôte & Parrainage 2026",
                desc: "Sous le haut parrainage du Dr. Cheikh Oumar Anne, Maire de Ndioum",
                icon: Award,
                highlight: false,
              },
            ].map((item, idx) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className={`group relative rounded-3xl p-6 sm:p-7 border transition-all duration-500 hover:-translate-y-2 overflow-hidden ${
                  item.highlight
                    ? "border-primary bg-primary text-white shadow-xl shadow-primary/20"
                    : "border-border bg-card hover:border-primary/40"
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 ${
                      item.highlight
                        ? "bg-white text-primary shadow-md"
                        : "bg-primary/10 text-primary"
                    }`}
                  >
                    <item.icon size={22} />
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                      item.highlight
                        ? "bg-white/15 text-sky-200 border border-white/25"
                        : "bg-primary/10 text-primary border border-primary/20"
                    }`}
                  >
                    {item.role}
                  </span>
                </div>
                <h3
                  className={`font-display text-xl font-black uppercase tracking-wider mb-1.5 ${
                    item.highlight ? "text-white" : "text-foreground"
                  }`}
                >
                  {item.name}
                </h3>
                <p
                  className={`text-xs sm:text-sm font-serif leading-relaxed ${
                    item.highlight ? "text-white/85" : "text-muted-foreground"
                  }`}
                >
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Défilement continu des partenaires institutionnels (Marquee Style CJS) */}
        <div className="relative overflow-hidden py-4">
          <motion.div
            className="flex gap-6 w-max px-4"
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 28, ease: "linear", repeat: Infinity }}
          >
            {[0, 1].map((dup) => (
              <div key={dup} className="flex gap-6">
                {[
                  { name: "MARVA GROUP", icon: Diamond },
                  { name: "MAIRIE DE NDIOUM", icon: Award },
                  { name: "MAIRIE DE PODOR", icon: MapPin },
                  { name: "MINISTÈRE DE LA CULTURE", icon: Award },
                  { name: "NANN-K MEDIA", icon: Globe },
                  { name: "THE VILLAGE PODOR", icon: Crown },
                  { name: "ELYDIA", icon: Diamond },
                  { name: "FLEUVE CULTURE", icon: Shield },
                ].map((partner) => (
                  <div
                    key={`${dup}-${partner.name}`}
                    className="flex items-center gap-3.5 px-7 py-5 rounded-2xl border border-border bg-card shadow-sm shrink-0"
                  >
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                      <partner.icon size={18} />
                    </div>
                    <span className="font-display text-sm font-black uppercase tracking-widest text-foreground">
                      {partner.name}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ──────────────────── MODAL ARTISTE ──────────────────── */}
      <AnimatePresence>
        {selectedArtist && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedArtist(null)}
            className="fixed inset-0 z-100 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-card border border-border rounded-3xl p-6 md:p-8 max-w-2xl w-full relative overflow-hidden shadow-2xl"
            >
              <button
                onClick={() => setSelectedArtist(null)}
                className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-muted hover:bg-primary/20 text-muted-foreground hover:text-primary transition-colors cursor-pointer"
                aria-label="Fermer"
              >
                <X size={16} />
              </button>
              <div className="flex flex-col md:flex-row gap-6 items-start">
                <div className="w-full md:w-1/3 aspect-square rounded-2xl overflow-hidden bg-muted">
                  {selectedArtist.img ? (
                    <img
                      src={selectedArtist.img}
                      alt={selectedArtist.nom}
                      className="w-full h-full object-cover"
                      style={{ objectPosition: selectedArtist.objectPosition || "top" }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-display text-6xl text-primary/20">
                      {selectedArtist.nom.charAt(0)}
                    </div>
                  )}
                </div>
                <div className="md:w-2/3">
                  <h3 className="font-display text-3xl font-bold text-foreground mb-1">
                    {selectedArtist.nom}
                  </h3>
                  <p className="text-sm uppercase tracking-wider text-primary font-semibold mb-4">
                    {selectedArtist.role} · {selectedArtist.origine}
                  </p>
                  <div className="h-px w-full bg-border mb-4" />
                  <p className="text-muted-foreground font-serif leading-relaxed">
                    {selectedArtist.desc}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ──────────────────── MODALE BANDE-ANNONCE OFFICIELLE 2026 ──────────────────── */}
      <AnimatePresence>
        {trailerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setTrailerOpen(false)}
            className="fixed inset-0 z-100 flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl rounded-3xl overflow-hidden border border-sky-400/35 bg-[#04111f] shadow-2xl"
            >
              <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between text-white">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-sky-300 block">
                    Bande-Annonce Officielle · 18ème Édition
                  </span>
                  <h3 className="font-display text-base sm:text-lg font-bold">
                    Les Blues du Fleuve 2026 — Podor &amp; Ndioum
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setTrailerOpen(false)}
                  aria-label="Fermer la bande-annonce"
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="aspect-video w-full bg-black relative">
                <iframe
                  className="absolute inset-0 w-full h-full border-0"
                  src="https://www.youtube-nocookie.com/embed/YPC6-s_Bxw8?autoplay=1&rel=0"
                  title="Bande-Annonce Officielle — Les Blues du Fleuve 2026"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Lightbox
        images={galleryImages.map((img) => ({
          src: img.src,
          alt: img.alt,
          badge: img.edition === "2026" ? "Édition 2026 · NANN-K Media" : undefined,
        }))}
        initialIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />
    </>
  );
}
