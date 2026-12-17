import { useState, useMemo } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useTranslation } from "react-i18next";
import { Calendar, Music, GraduationCap, Tv, Compass, Phone } from "lucide-react";

interface SearchEntry {
  id: string;
  title: string;
  subtitle: string;
  category: "Pages" | "Programme & Infos" | "Artistes & Patrimoine" | "Formations & NANN-K";
  path: string;
  hash?: string;
  externalUrl?: string;
  keywords: string;
}

const SEARCH_INDEX: SearchEntry[] = [
  // Pages principales
  {
    id: "page-home",
    title: "Accueil · The Village Podor",
    subtitle: "Centre culturel initié par Baaba Maal à Podor",
    category: "Pages",
    path: "/",
    keywords: "accueil home village centre culturel podor musée fleuve sénégal",
  },
  {
    id: "page-festival",
    title: "Festival Les Blues du Fleuve (Rétrospective 18e édition)",
    subtitle: "Photos officielles 2026 · Podor & Ndioum · Cap sur 2027",
    category: "Pages",
    path: "/blues-du-fleuve",
    keywords:
      "festival blues du fleuve podor ndioum décembre oumar wade cheikh oumar anne galerie photos 2026",
  },
  {
    id: "galerie-2026",
    title: "Album Photo Officiel · 18e Édition (Décembre 2026)",
    subtitle: "Nouveaux clichés des régates, concerts, carnaval et danses du Fouta",
    category: "Programme & Infos",
    path: "/blues-du-fleuve",
    hash: "galerie",
    keywords: "photos galerie images album 2026 régates soubalbés pirogues baaba maal carnaval",
  },
  {
    id: "page-formations",
    title: "Formations Gratuites NANN-K",
    subtitle: "Inscription en ligne aux métiers créatifs et numériques",
    category: "Pages",
    path: "/formations",
    keywords: "formations gratuites inscription étudier cours certificat podor jeunes",
  },
  {
    id: "page-nannk",
    title: "Mouvement NANN-K & Piliers",
    subtitle: "Agriculture, Pêche, Élevage, Culture & Technologies",
    category: "Pages",
    path: "/nann-k-media",
    keywords: "nann-k nannk agriculture pêche élevage reboisement podor vert mouvement",
  },
  {
    id: "page-tv",
    title: "NANN-k TV · Vidéos & Concerts HD",
    subtitle: "Émissions culturelles, lives et archives du Fouta",
    category: "Pages",
    path: "/nannka-tv",
    keywords: "nannka tv vidéos youtube concerts live documentaires archives",
  },
  {
    id: "page-contact",
    title: "Contact & Localisation",
    subtitle: "Contacter l'équipe de The Village Podor",
    category: "Pages",
    path: "/contact",
    keywords: "contact téléphone email adresse carte localisation faq",
  },

  // Programme & Infos
  {
    id: "programme-festival",
    title: "Programme Jour par Jour · 04 au 06 Décembre 2026",
    subtitle: "Temps forts à Podor et Ndioum · Concerts, régates & conférences",
    category: "Programme & Infos",
    path: "/blues-du-fleuve",
    hash: "programme",
    keywords: "programme calendrier dates horaires décembre podor ndioum",
  },
  {
    id: "producer-word",
    title: "Mot du Producteur Exécutif · Oumar Wade",
    subtitle: "Hommage à Birom Diop (Baye Fall) & étape historique à Ndioum",
    category: "Programme & Infos",
    path: "/blues-du-fleuve",
    keywords: "oumar wade producteur exécutif mot discours ndioum birom diop baye fall marva",
  },
  {
    id: "practical-guide",
    title: "Venir à Podor & Ndioum · Infos Pratiques, Route & Hébergement",
    subtitle: "Itinéraire RN2 depuis Dakar, logements du Fouta & visite du centre The Village",
    category: "Programme & Infos",
    path: "/blues-du-fleuve",
    hash: "infos-pratiques",
    keywords:
      "venir podor ndioum transport route rn2 hôtel hébergement logement visite musée pratique",
  },

  // Artistes & Patrimoine
  {
    id: "art-baaba",
    title: "Baaba Maal",
    subtitle: "Fondateur de The Village & des Blues du Fleuve · Roi du Yéla",
    category: "Artistes & Patrimoine",
    path: "/blues-du-fleuve",
    keywords: "baaba maal baba maal daande lenol yéla podor fondateur biographie",
  },
  {
    id: "art-lineup",
    title: "Artistes 18e Édition : Baaba Maal, Waly Seck, Ngaaka Blindé, Safari...",
    subtitle:
      "Et les voix du fleuve : Demba Guissé, Joe Keita, Binta Diallo, Kane Diallo, Africa Star",
    category: "Artistes & Patrimoine",
    path: "/blues-du-fleuve",
    keywords:
      "waly seck wally seck ngaaka blindé safari africa star joe keita jobalart demba guissé binta diallo laaly junior kane diallo welma artistes concerts",
  },
  {
    id: "patrimoine-instruments",
    title: "Instruments Traditionnels : Xalam, Sabar & Tama",
    subtitle: "Découvrir le patrimoine musical de la vallée du fleuve",
    category: "Artistes & Patrimoine",
    path: "/",
    hash: "instruments",
    keywords: "instruments traditionnels xalam hoddu sabar tama kora griots musique",
  },

  // Formations & Piliers NANN-K
  {
    id: "form-mao",
    title: "Formation MAO, Prise de Son & Musique",
    subtitle: "Production musicale assistée par ordinateur à The Village",
    category: "Formations & NANN-K",
    path: "/formations",
    hash: "inscription",
    keywords: "mao musique studio son mixage beatmaking enregistrement audio",
  },
  {
    id: "form-cinema",
    title: "Formation Audiovisuel, Cinéma & Montage Vidéo",
    subtitle: "Cadrage, réalisation documentaire et post-production",
    category: "Formations & NANN-K",
    path: "/formations",
    hash: "inscription",
    keywords: "audiovisuel cinéma vidéo caméra montage réalisation film photo",
  },
  {
    id: "form-design",
    title: "Formation Design Graphique, Bureautique & Digital",
    subtitle: "Infographie, outils numériques et gestion culturelle",
    category: "Formations & NANN-K",
    path: "/formations",
    hash: "inscription",
    keywords: "design graphique infographie informatique bureautique gestion culturelle marketing",
  },
  {
    id: "nannk-pillars",
    title: "Les 5 Piliers NANN-K : Ndemma, Awo, Ngaynaka, Nalankagal, Karalagal",
    subtitle: "Signification du sigle pulaar et actions terrain dans le Fouta",
    category: "Formations & NANN-K",
    path: "/nann-k-media",
    keywords: "ndemma awo ngaynaka nalankagal karalagal pulaar peulh signification sigle",
  },
  {
    id: "page-confidentialite",
    title: "Protection des Données Personnelles (Loi n° 2008-12 CDP)",
    subtitle: "Finalités, consentement, transferts cloud et exercice de vos droits",
    category: "Pages",
    path: "/confidentialite",
    keywords: "confidentialité cdp sénégal données personnelles droits suppression newsletter",
  },
  {
    id: "page-mentions-legales",
    title: "Mentions Légales (Loi n° 2008-08)",
    subtitle: "Éditeur The Village Podor, hébergement Cloudflare et droit sénégalais",
    category: "Pages",
    path: "/mentions-legales",
    keywords: "mentions légales éditeur hébergeur propriété intellectuelle droit sénégal",
  },
];

export function GlobalSearch({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { t } = useTranslation();

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = !q
      ? SEARCH_INDEX.filter((item) => item.category === "Pages" || item.id === "programme-festival")
      : SEARCH_INDEX.filter(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.subtitle.toLowerCase().includes(q) ||
            item.keywords.toLowerCase().includes(q),
        );

    const groups = new Map<string, SearchEntry[]>();
    for (const item of matches) {
      const list = groups.get(item.category) ?? [];
      list.push(item);
      groups.set(item.category, list);
    }
    return Array.from(groups.entries());
  }, [query]);

  const handleSelect = (entry: SearchEntry) => {
    onOpenChange(false);
    setQuery("");
    if (entry.externalUrl) {
      window.open(entry.externalUrl, "_blank", "noopener,noreferrer");
      return;
    }
    navigate({ to: entry.path, hash: entry.hash });
  };

  const getCategoryIcon = (category: SearchEntry["category"]) => {
    switch (category) {
      case "Programme & Infos":
        return <Calendar className="w-4 h-4 text-sky-500 shrink-0" />;
      case "Artistes & Patrimoine":
        return <Music className="w-4 h-4 text-primary shrink-0" />;
      case "Formations & NANN-K":
        return <GraduationCap className="w-4 h-4 text-primary shrink-0" />;
      default:
        return <Compass className="w-4 h-4 text-primary shrink-0" />;
    }
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} shouldFilter={false}>
      <CommandInput
        placeholder={t(
          "nav.search_placeholder",
          "Rechercher une page, un artiste, une formation...",
        )}
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        {filteredGroups.length === 0 && (
          <CommandEmpty>Aucun résultat pour « {query} ».</CommandEmpty>
        )}

        {filteredGroups.map(([category, items]) => (
          <CommandGroup key={category} heading={category}>
            {items.map((entry) => (
              <CommandItem
                key={entry.id}
                value={entry.id}
                onSelect={() => handleSelect(entry)}
                className="flex items-start gap-3 py-2.5 cursor-pointer"
              >
                <div className="mt-0.5">
                  {entry.id === "page-tv" ? (
                    <Tv className="w-4 h-4 text-primary shrink-0" />
                  ) : entry.id === "page-contact" ? (
                    <Phone className="w-4 h-4 text-primary shrink-0" />
                  ) : (
                    getCategoryIcon(entry.category)
                  )}
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-semibold text-sm text-foreground truncate">
                    {entry.title}
                  </span>
                  <span className="text-xs text-muted-foreground truncate">{entry.subtitle}</span>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
    </CommandDialog>
  );
}
