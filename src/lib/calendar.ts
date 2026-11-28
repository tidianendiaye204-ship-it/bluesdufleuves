export interface CalendarEvent {
  title: string;
  description: string;
  location: string;
  startUtc: string;
  endUtc: string;
}

export const FESTIVAL_CALENDAR_EVENTS: Record<"sorano" | "podorNdioum", CalendarEvent> = {
  sorano: {
    title: "En route vers les Blues du Fleuve — Baaba Maal (Sorano)",
    description:
      "Grand concert d'avant-première avec Baaba Maal & l'Ensemble Lyrique Traditionnel, co-produit avec MARVA Group. Billetterie officielle : https://events.in-tickets-sn.com/evenements/les-blues-du-fleuves",
    location: "Théâtre National Daniel Sorano, Dakar, Sénégal",
    startUtc: "20261127T210000Z",
    endUtc: "20261127T235900Z",
  },
  podorNdioum: {
    title: "Festival Les Blues du Fleuve — 18ème Édition",
    description:
      "18ème édition du Festival International Les Blues du Fleuve initié par Baaba Maal à Podor et Ndioum (The Village Podor). Plus d'infos : https://levillagepodor.com/blues-du-fleuve",
    location: "Podor et Ndioum, Sénégal",
    startUtc: "20261204T100000Z",
    endUtc: "20261206T235900Z",
  },
};

export function buildGoogleCalendarUrl(event: CalendarEvent): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${event.startUtc}/${event.endUtc}`,
    details: event.description,
    location: event.location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

export function downloadIcsFile(event: CalendarEvent, filename: string): void {
  if (typeof window === "undefined") return;

  const uid = `${event.startUtc}-${filename.replace(/[^a-z0-9]/gi, "")}@levillagepodor.com`;
  const nowStamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//The Village Podor//Blues du Fleuve//FR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${event.startUtc}`,
    `DTEND:${event.endUtc}`,
    `SUMMARY:${escapeIcsText(event.title)}`,
    `DESCRIPTION:${escapeIcsText(event.description)}`,
    `LOCATION:${escapeIcsText(event.location)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".ics") ? filename : `${filename}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
