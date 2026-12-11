import { createFileRoute, Link } from "@tanstack/react-router";
import { Play, Tv, Film, Sparkles, Camera, Clock } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import useEmblaCarousel from "embla-carousel-react";
import { createSeoMeta } from "@/lib/seo";
import fleuveImg from "@/assets/fleuve.webp";

export const Route = createFileRoute("/nannka-tv")({
  head: () => {
    const { meta, links } = createSeoMeta({
      title: "NANN-k TV | The Village Podor",
      description:
        "Chaîne média de The Village Podor : émissions culturelles, concerts live, archives festivals et documentaires de la vallée du fleuve.",
      ogTitle: "NANN-k TV — The Village Podor",
      ogDescription:
        "Archives et documentaires exclusifs de The Village retraçant l'histoire fascinante de la vallée du fleuve Sénégal.",
      ogImage: fleuveImg,
      keywords:
        "The Village, NANN-k TV, patrimoine, documentaires, archives, musique, Podor, vallée du fleuve, livestream, concerts",
      canonical: "https://levillagepodor.com/nannka-tv",
    });
    return { meta, links };
  },
  component: NannkaTV,
});

function VideoCarousel({
  category,
  activeId,
  onSelectVideo,
}: {
  category: { titre: string; items: { name: string; id: string }[] };
  activeId: string;
  onSelectVideo: (v: { name: string; id: string; category: string }) => void;
}) {
  const [emblaRef] = useEmblaCarousel({
    align: "start",
    dragFree: true,
    containScroll: "trimSnaps",
  });

  return (
    <div>
      <div className="flex items-end justify-between mb-6">
        <div className="flex items-center gap-3">
          <span className="w-1.5 h-7 rounded-full bg-sky-500" />
          <h2 className="font-display text-2xl md:text-3xl font-bold uppercase tracking-tight text-foreground">
            {category.titre}
          </h2>
        </div>
        <span className="text-xs uppercase tracking-widest font-bold text-primary hidden md:inline">
          {category.items.length} vidéos HD
        </span>
      </div>
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex gap-5">
          {category.items.map((item) => {
            const isSelected = activeId === item.id;
            return (
              <div
                key={`${category.titre}-${item.name}`}
                className="flex-[0_0_85%] sm:flex-[0_0_45%] lg:flex-[0_0_23.5%]"
              >
                <article
                  onClick={() =>
                    onSelectVideo({ name: item.name, id: item.id, category: category.titre })
                  }
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectVideo({ name: item.name, id: item.id, category: category.titre });
                    }
                  }}
                  className={`group h-full rounded-2xl overflow-hidden border transition-all duration-300 cursor-pointer flex flex-col ${
                    isSelected
                      ? "border-sky-400 bg-primary/5 shadow-xl shadow-sky-500/15 -translate-y-1"
                      : "border-border bg-card shadow-sm hover:shadow-xl hover:border-primary/50 hover:-translate-y-1"
                  }`}
                >
                  <div className="aspect-video relative overflow-hidden bg-[#04111f]">
                    <img
                      src={`https://img.youtube.com/vi/${item.id}/hqdefault.jpg`}
                      alt={item.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = fleuveImg;
                      }}
                      className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-[#04111f]/75 via-transparent to-transparent" />
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#04111f]/80 backdrop-blur-md border border-white/15 text-[10px] font-bold uppercase tracking-wider text-sky-300">
                      {isSelected ? "En lecture" : "HD"}
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center bg-[#04111f]/35 opacity-0 group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-[2px]">
                      <div className="w-12 h-12 rounded-full bg-sky-500 flex items-center justify-center shadow-lg shadow-sky-500/40 scale-90 group-hover:scale-100 transition-transform duration-300">
                        <Play size={20} className="text-white ml-0.5" fill="currentColor" />
                      </div>
                    </div>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                      {item.name}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1.5 flex items-center gap-1.5">
                      <Tv size={12} className="text-primary" />
                      <span>NANN-k TV · {category.titre}</span>
                    </p>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function NannkaTV() {
  const { t } = useTranslation();

  const categories = [
    {
      titre: t("tv.cat1", "Émissions Culturelles"),
      items: [
        { name: t("nannk.vid1Name", "Mémoires du fleuve"), id: "No0IoqGSiLw" },
        { name: t("nannk.vid2Name", "Paroles de griots"), id: "V5RcwQAl-_g" },
        { name: t("nannk.vid3Name", "Voix de Podor"), id: "JuBhFrMD-G0" },
        { name: t("nannk.vid4Name", "Récits pulaar"), id: "Mig1P7pQMh0" },
      ],
    },
    {
      titre: t("tv.cat2", "Concerts Live"),
      items: [
        { name: t("nannk.vid5Name", "Baaba Maal · Acoustique"), id: "cGUML8xR5UU" },
        { name: t("nannk.vid6Name", "Nuit Jolofbeats"), id: "Qtm-Wry-8cc" },
        { name: t("nannk.vid7Name", "Soirée Yéla"), id: "uHHKBJBvvPg" },
        { name: t("nannk.vid8Name", "Hommage à Mansour Seck"), id: "yNgDR1cTi_I" },
      ],
    },
    {
      titre: t("tv.cat3", "Instruments Traditionnels"),
      items: [
        { name: t("nannk.vid9Name", "Le Xalam"), id: "wl-zb8FPvzo" },
        { name: t("nannk.vid10Name", "Le Sabar"), id: "V5RcwQAl-_g" },
        { name: t("nannk.vid11Name", "La Tama"), id: "JuBhFrMD-G0" },
        { name: t("nannk.vid12Name", "La Kora"), id: "No0IoqGSiLw" },
      ],
    },
  ];

  const [featuredVideo, setFeaturedVideo] = useState<{
    name: string;
    id: string;
    category: string;
    autoPlay: boolean;
  }>({
    name: t("tv.featuredTitle", "Mémoires du fleuve"),
    id: "No0IoqGSiLw",
    category: t("tv.featured", "À la une"),
    autoPlay: false,
  });

  const handleSelectVideo = (v: { name: string; id: string; category: string }) => {
    setFeaturedVideo({ ...v, autoPlay: true });
    document
      .getElementById("cinema-player")
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className="bg-background min-h-screen">
      {/* ──────────────── HERO CINÉMA BLEU FLEUVE ──────────────── */}
      <section className="relative overflow-hidden bg-[#04111f] text-white pt-28 pb-16 md:pt-36 md:pb-20 border-b border-white/10">
        <div className="absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-sky-500/15 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full bg-primary/20 blur-3xl pointer-events-none" />

        <div className="container-page relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-sky-400/30 bg-sky-500/10 text-sky-300 text-xs uppercase tracking-[0.25em] font-bold mb-5">
            <Film size={14} />
            <span>{t("tv.heritage", "Patrimoine & Archives")}</span>
          </div>
          <h1 className="font-display text-5xl md:text-7xl font-black uppercase tracking-tight">
            {t("tv.title", "NANN-k")}{" "}
            <span className="text-sky-400">{t("tv.titleAccent", "TV")}</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-white/80 font-serif leading-relaxed">
            {t(
              "tv.subtitle",
              "Retrouvez les concerts mythiques de Baaba Maal, les documentaires du Fouta Toro et les récits des maîtres griots en haute définition.",
            )}
          </p>
        </div>
      </section>

      {/* ──────────────── SALLE DE PROJECTION PRINCIPALE ──────────────── */}
      <section id="cinema-player" className="container-page -mt-8 relative z-20 pb-16">
        <div className="rounded-3xl overflow-hidden border border-sky-400/30 bg-[#04111f] shadow-2xl p-2 sm:p-3">
          <div className="aspect-video relative flex items-center justify-center overflow-hidden rounded-2xl bg-black">
            {featuredVideo.autoPlay ? (
              <iframe
                key={featuredVideo.id}
                className="absolute inset-0 w-full h-full border-0"
                src={`https://www.youtube-nocookie.com/embed/${featuredVideo.id}?autoplay=1&rel=0`}
                title={featuredVideo.name}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <>
                <img
                  src={`https://img.youtube.com/vi/${featuredVideo.id}/maxresdefault.jpg`}
                  onError={(e) => {
                    e.currentTarget.src = fleuveImg;
                  }}
                  alt={featuredVideo.name}
                  className="absolute inset-0 h-full w-full object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-linear-to-t from-[#04111f] via-[#04111f]/35 to-transparent" />
                <button
                  onClick={() => setFeaturedVideo((prev) => ({ ...prev, autoPlay: true }))}
                  aria-label={t("common.play", "Lire la vidéo")}
                  className="relative inline-flex h-20 w-20 items-center justify-center rounded-full bg-sky-500 hover:bg-sky-400 text-white shadow-[0_0_40px_rgba(14,165,233,0.55)] hover:scale-105 transition-all cursor-pointer"
                >
                  <Play size={30} className="ml-1" fill="currentColor" />
                </button>
                <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10 pointer-events-none">
                  <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-sky-300 font-bold mb-2">
                    <Sparkles size={13} />
                    {featuredVideo.category}
                  </span>
                  <h2 className="font-display text-2xl md:text-4xl font-bold text-white">
                    {featuredVideo.name}
                  </h2>
                  <p className="text-sm text-white/75 mt-1 font-serif">
                    {t("tv.featuredMeta", "Production originale NANN-k Média · Vallée du Fleuve")}
                  </p>
                </div>
              </>
            )}
          </div>
          {featuredVideo.autoPlay && (
            <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-white">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-sky-400">
                  En cours de diffusion · {featuredVideo.category}
                </span>
                <h2 className="font-display text-lg md:text-xl font-bold">{featuredVideo.name}</h2>
              </div>
              <span className="text-xs text-white/60 font-serif">
                Cliquez sur une autre vignette ci-dessous pour changer de programme
              </span>
            </div>
          )}
        </div>
      </section>

      {/* ──────────────── EN SALLE DE MONTAGE : ÉDITION 2026 ──────────────── */}
      <section className="container-page pb-14">
        <div className="rounded-3xl border border-sky-400/30 bg-[#04111f] text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
          <div className="absolute -top-20 right-10 w-72 h-72 rounded-full bg-sky-500/12 blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sky-500/15 border border-sky-400/35 text-[10px] font-black uppercase tracking-[0.22em] text-sky-300">
                <Clock size={12} className="text-sky-400" />
                <span>En salle de montage · NANN-K Media</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight">
                Aftermovie &amp; Concerts Live <span className="text-sky-400">Édition 2026</span>
              </h2>
              <p className="text-sm sm:text-base text-white/80 font-serif leading-relaxed">
                Les captations HD des mégaconcerts de <strong>Baaba Maal</strong> et des artistes
                invités à <strong>Podor</strong> et <strong>Ndioum</strong> (04–06 décembre 2026)
                sont actuellement en cours de post-production. En attendant, découvrez l&apos;album
                photo officiel déjà en ligne !
              </p>
            </div>
            <Link
              to="/blues-du-fleuve"
              hash="galerie"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-sky-500 hover:bg-sky-400 text-white text-xs font-extrabold uppercase tracking-widest shadow-lg shadow-sky-500/25 transition shrink-0"
            >
              <Camera size={15} />
              <span>Voir les Photos 2026</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ──────────────── CATALOGUE PAR CATÉGORIE ──────────────── */}
      <section className="container-page pb-24 space-y-16 overflow-hidden">
        {categories.map((cat) => (
          <VideoCarousel
            key={cat.titre}
            category={cat}
            activeId={featuredVideo.id}
            onSelectVideo={handleSelectVideo}
          />
        ))}
      </section>
    </div>
  );
}
