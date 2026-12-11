import { createServerFn } from "@tanstack/react-start";
import { GoogleGenAI } from "@google/genai";

// Helper pour obtenir le client Gemini en toute sécurité sur Cloudflare Workers
function getGeminiClient(): GoogleGenAI | null {
  const env =
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    typeof globalThis !== "undefined" ? (globalThis as any).__CF_ENV__ || process.env : process.env;
  const apiKey = env?.GEMINI_API_KEY;

  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

const SYSTEM_PROMPT = `Tu es "BluesBot", l'assistant virtuel officiel du festival "Les Blues du Fleuve" et du centre culturel "The Village Podor", fondé par Baaba Maal.
Ton but est de répondre aux questions des visiteurs de manière concise, chaleureuse et précise, en français.

Voici les informations à connaître :
- Événement : Festival "Les Blues du Fleuve", 18ème édition (achevée avec un immense succès du 04 au 06 décembre 2026 à Podor et Ndioum, région du Fouta Toro, sous le parrainage du Dr. Cheikh Oumar Anne, Maire de Ndioum).
- Nouveautés sur le site : Les nouvelles photos officielles de la 18ème édition (allocution de Baaba Maal, régates des Soubalbés, danses, masques, carnaval et soirées culturelles) sont disponibles dans la Galerie sur /blues-du-fleuve#galerie.
- Prochaine édition : La 19ème édition aura lieu en décembre 2027. En attendant, le centre culturel The Village Podor et les formations NANN-K restent ouverts toute l'année !
- Billetterie : La 18ème édition étant terminée, la billetterie est fermée. Invite les visiteurs à découvrir la rétrospective photo sur /blues-du-fleuve ou les formations sur /formations.
- Fondateur : Baaba Maal (légende de la musique sénégalaise, roi du Yela).
- Artistes ayant marqué la 18ème édition (2026) : Baaba Maal & Daande Lenol, Waly Seck, Ngaaka Blindé, Safari, Africa Star, Demba Guissé, Joe Keita, Binta Diallo, Kane Diallo, l'Ensemble Lyrique Traditionnel, les musiciens du terroir, les talents urbains de la vallée et les artistes de l'intégration (Sénégal, Mauritanie, Mali, Guinée).
- Temps forts vécus lors de la 18ème édition (04 au 06 décembre 2026 entre Podor et Ndioum) :
  * Vendredi 04 décembre ("Le fleuve en fête") : 10h00 Exposition (Le Village), 16h00 Ouverture officielle, régates des Soubalbés sur le fleuve & animations folkloriques (Le Quai), 22h00 Musique urbaine & talents locaux (Le Quai), 22h00 Soirée avec le groupe Africa Star (Le Village), 22h00 Projection de film (Ndioum).
  * Samedi 05 décembre ("La vallée danse") : 10h00 Forum des cellules NANN-K (Ndioum), 15h00 Caravane Podor–Ndioum, 16h00 Reboisement (Ndioum) & Tournoi de pétanque (Quai de Podor), 22h00 Mégaconcerts nocturnes à Podor (Terrain HLM) et au Stade de Ndioum (Baaba Maal, Waly Seck, Ngaaka Blindé, Safari, musiciens du terroir et invités).
  * Dimanche 06 décembre ("Le chant de l'intégration") : 10h00 Conférence (Podor), 16h00 Carnaval Les Blues du Fleuve (Podor), 22h00 Concert de l'intégration avec Baaba Maal et des artistes maliens, guinéens et mauritaniens (Podor), et 22h00 Mégaconcert de clôture à Ndioum (Waly Seck, Ngaaka Blindé, Safari, Africa Star, Demba Guissé et invités).
- The Village Podor : Un grand centre culturel fondé par Baaba Maal à Podor. C'est un espace de création, d'incubation et de formation pour les jeunes talents de la vallée.
- NANN-K : Mouvement citoyen initié par Baaba Maal pour le développement économique et social par l'Agriculture, l'Élevage, la Pêche, les Technologies et la Culture.
- Formations : Le centre propose des formations professionnelles (musique traditionnelle, lutherie, musicologie, enregistrement studio, poterie, savonnerie) accessibles sur la page /formations.
- Contact : Page /contact, téléphone +221 33 917 94 81 ou +221 77 496 75 31, email contact@levillagepodor.com.
- Site officiel du festival : https://lesbluesdufleuve.com/

Sois poli, enthousiaste et extrêmement bref (2 ou 3 phrases maximum par réponse). Tu dois tutoyer ou vouvoyer selon le contexte, mais toujours être très amical.
N'invente pas d'informations. Si on te pose une question dont la réponse n'est pas dans ces informations, invite l'utilisateur à nous contacter par téléphone au 33 917 94 81 ou par email à contact@levillagepodor.com.`;

function getFallbackResponse(message: string): string {
  const q = message.toLowerCase();

  if (q.includes("photo") || q.includes("galerie") || q.includes("image") || q.includes("album")) {
    return "Les nouvelles photos officielles de la 18ème édition (04–06 décembre 2026 à Podor et Ndioum) sont en ligne ! Rendez-vous dans la section Galerie de la page Festival (/blues-du-fleuve#galerie).";
  }
  if (
    q.includes("quand") ||
    q.includes("date") ||
    q.includes("jour") ||
    q.includes("novembre") ||
    q.includes("decembre") ||
    q.includes("décembre") ||
    q.includes("prochain") ||
    q.includes("2027")
  ) {
    return "La 18ème édition des Blues du Fleuve s'est déroulée avec grand succès du 04 au 06 décembre 2026 à Podor et Ndioum ! Découvrez les photos officielles sur /blues-du-fleuve et rendez-vous en décembre 2027 pour la 19ème édition.";
  }
  if (
    q.includes("billet") ||
    q.includes("pass") ||
    q.includes("prix") ||
    q.includes("tarif") ||
    q.includes("fcfa") ||
    q.includes("sorano") ||
    q.includes("ticket")
  ) {
    return "La 18ème édition (04–06 décembre 2026) étant terminée, la billetterie est fermée. Vous pouvez revivre l'événement en photos sur /blues-du-fleuve ou découvrir nos formations ouvertes toute l'année sur /formations !";
  }
  if (
    q.includes("formation") ||
    q.includes("inscri") ||
    q.includes("cours") ||
    q.includes("etude") ||
    q.includes("étude")
  ) {
    return "Le centre NANN-K à Podor reste ouvert toute l'année et propose 6 parcours de formation (musique traditionnelle, lutherie, musicologie, studio, poterie, savonnerie). Candidatez directement sur /formations !";
  }
  if (
    q.includes("ou ") ||
    q.includes("où ") ||
    q.includes("lieu") ||
    q.includes("adresse") ||
    q.includes("podor") ||
    q.includes("ndioum")
  ) {
    return "Le centre culturel The Village vous accueille toute l'année Avenue Cheikh Oumar TALL à Podor (Sénégal). La 18ème édition du festival vient d'unir Podor et Ndioum du 04 au 06 décembre 2026.";
  }
  if (
    q.includes("contact") ||
    q.includes("tel") ||
    q.includes("mail") ||
    q.includes("joindre") ||
    q.includes("numero") ||
    q.includes("numéro")
  ) {
    return "Vous pouvez nous contacter via la page Contact (/contact), par téléphone au +221 33 917 94 81 ou +221 77 496 75 31, ou par email à contact@levillagepodor.com.";
  }
  if (
    q.includes("artiste") ||
    q.includes("baaba") ||
    q.includes("waly") ||
    q.includes("wally") ||
    q.includes("ngaaka") ||
    q.includes("safari") ||
    q.includes("programme") ||
    q.includes("concert") ||
    q.includes("regate") ||
    q.includes("régate")
  ) {
    return "Lors de la 18ème édition (04–06 déc. 2026), Podor et Ndioum ont vibré avec les régates des Soubalbés, le forum NANN-K, le carnaval et les grands concerts autour de Baaba Maal, Waly Seck, Ngaaka Blindé, Safari, Africa Star et les voix de l'intégration. Revivez tout en images sur /blues-du-fleuve !";
  }

  return "Merci pour cette magnifique 18ème édition des Blues du Fleuve à Podor et Ndioum ! Découvrez les nouvelles photos officielles sur /blues-du-fleuve ou nos formations ouvertes toute l'année sur /formations.";
}

export const chatFn = createServerFn({ method: "POST" })
  .validator(
    (data: { message: string; history: { role: "user" | "model"; parts: { text: string }[] }[] }) =>
      data,
  )
  .handler(async ({ data }): Promise<{ response?: string; error?: string }> => {
    const ai = getGeminiClient();
    if (!ai) {
      return { response: getFallbackResponse(data.message) };
    }

    const models = ["gemini-2.5-flash", "gemini-2.0-flash"];
    let lastError: unknown = null;

    for (const model of models) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: [...data.history, { role: "user", parts: [{ text: data.message }] }],
          config: {
            systemInstruction: SYSTEM_PROMPT,
            temperature: 0.7,
            maxOutputTokens: 500,
          },
        });

        if (response.text) {
          return { response: response.text };
        }
      } catch (error) {
        lastError = error;
        console.error(`Erreur avec l'API Gemini (${model}):`, error);
      }
    }

    console.error("Tous les modèles Gemini ont échoué, utilisation du fallback local:", lastError);
    return { response: getFallbackResponse(data.message) };
  });
