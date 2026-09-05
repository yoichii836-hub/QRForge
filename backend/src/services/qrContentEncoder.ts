/**
 * Converts structured, type-specific QR content (from the QR creator form)
 * into the actual raw string that gets encoded into the QR code. Each
 * function here produces a real, standards-compliant payload (vCard 3.0,
 * WIFI: URI scheme, mailto:, tel:, sms:, geo:, etc.) so generated QR codes
 * are genuinely scannable by any standard QR reader / phone camera.
 */

type ContentMap = Record<string, any>;

function escapeVCard(value: string): string {
  return String(value || "").replace(/([,;\\])/g, "\\$1");
}

function escapeWifi(value: string): string {
  return String(value || "").replace(/([\\;,":])/g, "\\$1");
}

export function encodeQrContent(type: string, content: ContentMap): string {
  switch (type) {
    case "URL": {
      const url = content.url?.trim() || "";
      if (!/^https?:\/\//i.test(url)) return `https://${url}`;
      return url;
    }

    case "TEXT":
      return content.text || "";

    case "EMAIL": {
      const params = new URLSearchParams();
      if (content.subject) params.set("subject", content.subject);
      if (content.body) params.set("body", content.body);
      const qs = params.toString();
      return `mailto:${content.email || ""}${qs ? `?${qs}` : ""}`;
    }

    case "PHONE":
      return `tel:${content.phone || ""}`;

    case "SMS": {
      const body = content.message ? `?body=${encodeURIComponent(content.message)}` : "";
      return `sms:${content.phone || ""}${body}`;
    }

    case "WIFI": {
      const security = content.security === "none" ? "nopass" : (content.security || "WPA").toUpperCase();
      const hidden = content.hidden ? "H:true;" : "";
      const pass = security === "NOPASS" ? "" : `P:${escapeWifi(content.password || "")};`;
      return `WIFI:T:${security};S:${escapeWifi(content.ssid || "")};${pass}${hidden};`;
    }

    case "VCARD": {
      const lines = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `N:${escapeVCard(content.lastName || "")};${escapeVCard(content.firstName || content.name || "")};;;`,
        `FN:${escapeVCard(content.name || `${content.firstName || ""} ${content.lastName || ""}`.trim())}`,
      ];
      if (content.company) lines.push(`ORG:${escapeVCard(content.company)}`);
      if (content.jobTitle) lines.push(`TITLE:${escapeVCard(content.jobTitle)}`);
      if (content.phone) lines.push(`TEL;TYPE=CELL:${escapeVCard(content.phone)}`);
      if (content.email) lines.push(`EMAIL:${escapeVCard(content.email)}`);
      if (content.website) lines.push(`URL:${escapeVCard(content.website)}`);
      if (content.address) lines.push(`ADR;TYPE=WORK:;;${escapeVCard(content.address)};;;;`);
      lines.push("END:VCARD");
      return lines.join("\n");
    }

    case "MECARD": {
      const parts = [
        `N:${content.name || ""}`,
        content.phone ? `TEL:${content.phone}` : "",
        content.email ? `EMAIL:${content.email}` : "",
        content.address ? `ADR:${content.address}` : "",
      ].filter(Boolean);
      return `MECARD:${parts.join(";")};;`;
    }

    case "EVENT": {
      const fmt = (d: string) => (d ? d.replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z") : "");
      const lines = [
        "BEGIN:VEVENT",
        `SUMMARY:${content.eventName || ""}`,
        content.startDate ? `DTSTART:${fmt(content.startDate)}` : "",
        content.endDate ? `DTEND:${fmt(content.endDate)}` : "",
        content.location ? `LOCATION:${content.location}` : "",
        content.description ? `DESCRIPTION:${content.description}` : "",
        "END:VEVENT",
      ].filter(Boolean);
      return lines.join("\n");
    }

    case "SOCIAL":
      return content.profileUrl || content.url || "";

    case "MAPS": {
      if (content.lat && content.lng) return `geo:${content.lat},${content.lng}`;
      return content.mapsUrl || `https://maps.google.com/?q=${encodeURIComponent(content.address || "")}`;
    }

    case "PAYMENT":
      return content.paymentUrl || content.url || "";

    case "MENU": {
      const table = content.tableNumber ? `?table=${encodeURIComponent(content.tableNumber)}` : "";
      return `${content.menuUrl || ""}${table}`;
    }

    case "PDF":
    case "IMAGE":
    case "VIDEO":
    case "LANDING":
    case "PRODUCT":
    case "BUSINESS":
      return content.url || content.fileUrl || "";

    default:
      return content.text || content.url || "";
  }
}
