import {
  Link2,
  Type,
  Mail,
  Phone,
  MessageSquare,
  Wifi,
  UserSquare2,
  IdCard,
  CalendarDays,
  Share2,
  MapPin,
  CreditCard,
  UtensilsCrossed,
  FileText,
  Image,
  Video,
  Layout,
  Package,
  Building2,
} from "lucide-react";

export interface QrTypeField {
  name: string;
  label: string;
  type: "text" | "textarea" | "url" | "email" | "tel" | "date" | "select" | "checkbox";
  placeholder?: string;
  options?: { value: string; label: string }[];
  required?: boolean;
}

export interface QrTypeDef {
  value: string;
  label: string;
  category: "Basic" | "Contact" | "Social" | "Business" | "Content" | "Utility";
  icon: any;
  fields: QrTypeField[];
}

export const QR_TYPE_DEFS: QrTypeDef[] = [
  {
    value: "URL",
    label: "Website URL",
    category: "Basic",
    icon: Link2,
    fields: [{ name: "url", label: "URL", type: "url", placeholder: "https://example.com", required: true }],
  },
  {
    value: "TEXT",
    label: "Plain Text",
    category: "Basic",
    icon: Type,
    fields: [{ name: "text", label: "Text", type: "textarea", placeholder: "Enter any text...", required: true }],
  },
  {
    value: "EMAIL",
    label: "Email",
    category: "Basic",
    icon: Mail,
    fields: [
      { name: "email", label: "Email address", type: "email", placeholder: "hello@example.com", required: true },
      { name: "subject", label: "Subject", type: "text", placeholder: "Optional subject" },
      { name: "body", label: "Message", type: "textarea", placeholder: "Optional message" },
    ],
  },
  {
    value: "PHONE",
    label: "Phone Call",
    category: "Basic",
    icon: Phone,
    fields: [{ name: "phone", label: "Phone number", type: "tel", placeholder: "+1 555 123 4567", required: true }],
  },
  {
    value: "SMS",
    label: "SMS",
    category: "Basic",
    icon: MessageSquare,
    fields: [
      { name: "phone", label: "Phone number", type: "tel", placeholder: "+1 555 123 4567", required: true },
      { name: "message", label: "Pre-filled message", type: "textarea", placeholder: "Optional message" },
    ],
  },
  {
    value: "WIFI",
    label: "WiFi Network",
    category: "Utility",
    icon: Wifi,
    fields: [
      { name: "ssid", label: "Network name (SSID)", type: "text", required: true },
      { name: "password", label: "Password", type: "text" },
      {
        name: "security",
        label: "Security",
        type: "select",
        options: [
          { value: "WPA", label: "WPA/WPA2" },
          { value: "WPA3", label: "WPA3" },
          { value: "WEP", label: "WEP" },
          { value: "none", label: "None (open network)" },
        ],
      },
      { name: "hidden", label: "Hidden network", type: "checkbox" },
    ],
  },
  {
    value: "VCARD",
    label: "vCard Contact",
    category: "Contact",
    icon: UserSquare2,
    fields: [
      { name: "name", label: "Full name", type: "text", required: true },
      { name: "company", label: "Company", type: "text" },
      { name: "jobTitle", label: "Job title", type: "text" },
      { name: "phone", label: "Phone", type: "tel" },
      { name: "email", label: "Email", type: "email" },
      { name: "website", label: "Website", type: "url" },
      { name: "address", label: "Address", type: "text" },
    ],
  },
  {
    value: "MECARD",
    label: "MeCard Contact",
    category: "Contact",
    icon: IdCard,
    fields: [
      { name: "name", label: "Full name", type: "text", required: true },
      { name: "phone", label: "Phone", type: "tel" },
      { name: "email", label: "Email", type: "email" },
      { name: "address", label: "Address", type: "text" },
    ],
  },
  {
    value: "EVENT",
    label: "Calendar Event",
    category: "Utility",
    icon: CalendarDays,
    fields: [
      { name: "eventName", label: "Event name", type: "text", required: true },
      { name: "startDate", label: "Start date/time", type: "date" },
      { name: "endDate", label: "End date/time", type: "date" },
      { name: "location", label: "Location", type: "text" },
      { name: "description", label: "Description", type: "textarea" },
    ],
  },
  {
    value: "SOCIAL",
    label: "Social Profile",
    category: "Social",
    icon: Share2,
    fields: [{ name: "profileUrl", label: "Profile URL", type: "url", placeholder: "https://instagram.com/you", required: true }],
  },
  {
    value: "MAPS",
    label: "Google Maps",
    category: "Business",
    icon: MapPin,
    fields: [
      { name: "address", label: "Address", type: "text", placeholder: "123 Main St, City" },
      { name: "mapsUrl", label: "Or paste a Maps link", type: "url" },
    ],
  },
  {
    value: "PAYMENT",
    label: "Payment Link",
    category: "Business",
    icon: CreditCard,
    fields: [{ name: "paymentUrl", label: "Payment URL", type: "url", required: true }],
  },
  {
    value: "MENU",
    label: "Restaurant Menu",
    category: "Business",
    icon: UtensilsCrossed,
    fields: [
      { name: "menuUrl", label: "Menu URL", type: "url", required: true },
      { name: "tableNumber", label: "Table number", type: "text", placeholder: "Optional — e.g. 12" },
    ],
  },
  {
    value: "PDF",
    label: "PDF Document",
    category: "Content",
    icon: FileText,
    fields: [{ name: "url", label: "PDF URL", type: "url", required: true }],
  },
  {
    value: "IMAGE",
    label: "Image",
    category: "Content",
    icon: Image,
    fields: [{ name: "url", label: "Image URL", type: "url", required: true }],
  },
  {
    value: "VIDEO",
    label: "Video",
    category: "Content",
    icon: Video,
    fields: [{ name: "url", label: "Video URL", type: "url", required: true }],
  },
  {
    value: "LANDING",
    label: "Landing Page",
    category: "Content",
    icon: Layout,
    fields: [{ name: "url", label: "Landing page URL", type: "url", required: true }],
  },
  {
    value: "PRODUCT",
    label: "Product Info",
    category: "Business",
    icon: Package,
    fields: [{ name: "url", label: "Product page URL", type: "url", required: true }],
  },
  {
    value: "BUSINESS",
    label: "Business Info",
    category: "Business",
    icon: Building2,
    fields: [{ name: "url", label: "Business page URL", type: "url", required: true }],
  },
];

export const QR_TYPE_CATEGORIES = ["Basic", "Contact", "Social", "Business", "Content", "Utility"] as const;

export function getQrTypeDef(type: string): QrTypeDef {
  return QR_TYPE_DEFS.find((t) => t.value === type) || QR_TYPE_DEFS[0];
}
