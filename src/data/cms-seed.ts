import { HOME_MODULES } from "../lib/content-rules.ts";
import {
  buildMediaSeedsFromTravel,
  mapTravelSiteSettings,
  mapTravelToursToRecords,
} from "../lib/travel-data-mapper.ts";
import type {
  AuditLogEntry,
  FieldDefinition,
  HomeModuleRecord,
  MediaAsset,
  SiteSettings,
  TourRecord,
} from "../types/cms.ts";

/**
 * Snapshot aligned with Midearth-Travel production content (2026-07-06).
 * Source of truth: ../Midearth-Travel/src/data/* and homepage components.
 */

const commonUpdatedAt = "2026-07-06T09:00:00Z";

function createModule(
  id: HomeModuleRecord["id"],
  index: number,
  description: string,
  status: HomeModuleRecord["status"],
  fields: FieldDefinition[],
  data: HomeModuleRecord["data"],
): HomeModuleRecord {
  const definition = HOME_MODULES.find((homeModule) => homeModule.id === id);

  if (!definition) {
    throw new Error(`Unknown homepage module: ${id}`);
  }

  return {
    id,
    index,
    name: definition.name,
    description,
    status,
    publishedVersion: status === "unpublished" ? 0 : 1,
    draftVersion: status === "draft" ? 2 : null,
    updatedAt: commonUpdatedAt,
    fields,
    data,
  };
}

export const homeModuleSeeds: HomeModuleRecord[] = [
  createModule(
    "navbar",
    1,
    "Manage logo text, fixed navigation labels, and booking link.",
    "published",
    [
      { key: "logoAlt", label: "Logo alt text", type: "text", required: true, maxLength: 60 },
      { key: "homeLabel", label: "Home label", type: "text", required: true, maxLength: 20 },
      {
        key: "destinationsLabel",
        label: "Destinations label",
        type: "text",
        required: true,
        maxLength: 20,
      },
      {
        key: "servicesLabel",
        label: "Services label",
        type: "text",
        required: true,
        maxLength: 20,
      },
      { key: "contactLabel", label: "Contact label", type: "text", required: true, maxLength: 20 },
      { key: "bookNowLabel", label: "Book now label", type: "text", required: true, maxLength: 20 },
      { key: "bookNowLink", label: "Book now link", type: "link", required: true },
    ],
    {
      logoAlt: "MidEarth Travel logo",
      homeLabel: "Home",
      destinationsLabel: "Destinations",
      servicesLabel: "Services",
      contactLabel: "Contact",
      bookNowLabel: "Book Now",
      bookNowLink: "tel:+16132365226",
    },
  ),
  createModule(
    "hero",
    2,
    "Manage the fixed hero background, headline, broadcasts, and primary calls to action.",
    "published",
    [
      { key: "backgroundImage", label: "Background image", type: "image", required: true },
      { key: "titleMain", label: "Main title", type: "text", required: true, maxLength: 40 },
      { key: "subtitle", label: "Subtitle", type: "text", required: true, maxLength: 80 },
      {
        key: "primaryButtonText",
        label: "Primary button text",
        type: "text",
        required: true,
        maxLength: 20,
      },
      { key: "primaryButtonLink", label: "Primary button link", type: "link", required: true },
      {
        key: "secondaryButtonText",
        label: "Secondary button text",
        type: "text",
        maxLength: 20,
      },
      { key: "secondaryButtonLink", label: "Secondary button link", type: "link" },
    ],
    {
      backgroundImage: "/hero/hero-coast.jpg",
      titleMain: "Midearth Travel",
      subtitle: "Your One-Stop Travel Solution",
      primaryButtonText: "Explore Tours",
      primaryButtonLink: "#tours",
      secondaryButtonText: "Request Quote",
      secondaryButtonLink: "#contact",
    },
  ),
  createModule(
    "toursSection",
    3,
    "Select exactly four published tours for the fixed homepage tour grid.",
    "published",
    [
      { key: "eyebrow", label: "Eyebrow", type: "text", maxLength: 30 },
      { key: "sectionTitle", label: "Section title", type: "text", required: true, maxLength: 40 },
      { key: "seeAllLabel", label: "See all label", type: "text", maxLength: 40 },
      { key: "seeAllLink", label: "See all link", type: "link", required: true },
    ],
    {
      eyebrow: "Featured",
      sectionTitle: "Our Top Picks",
      seeAllLabel: "See all 8 tours",
      seeAllLink: "/tours",
    },
  ),
  createModule(
    "categoryGrid",
    4,
    "Edit the six fixed destination category slots.",
    "published",
    [
      { key: "eyebrow", label: "Eyebrow", type: "text", maxLength: 40 },
      { key: "sectionTitle", label: "Section title", type: "text", required: true, maxLength: 40 },
      { key: "subtitle", label: "Subtitle", type: "text", maxLength: 60 },
      { key: "deck", label: "Deck", type: "textarea", maxLength: 220 },
    ],
    {
      eyebrow: "Explore Destinations",
      sectionTitle: "Where to Go",
      subtitle: "Explore Destinations",
      deck: "Six broad strokes — pick one and we'll narrow it down. From a weekend in Niagara to nine days winding the Mediterranean, every category below has a real itinerary behind it.",
    },
  ),
  createModule(
    "exploreByMonth",
    5,
    "Manage copy and fixed monthly destination content.",
    "published",
    [
      { key: "eyebrowEn", label: "English eyebrow", type: "text", required: true, maxLength: 40 },
      { key: "titleEn", label: "English title", type: "text", required: true, maxLength: 40 },
      { key: "subtitleEn", label: "English subtitle", type: "text", maxLength: 60 },
      { key: "isVisible", label: "Visible on public site", type: "toggle" },
    ],
    {
      eyebrowEn: "Explore by Month",
      titleEn: "When to Go",
      subtitleEn: "Explore by Month",
      isVisible: true,
    },
  ),
  createModule(
    "aboutSection",
    6,
    "Edit travel service copy and fixed service cards.",
    "published",
    [
      { key: "eyebrow", label: "Eyebrow", type: "text", maxLength: 40 },
      { key: "sectionTitle", label: "Section title", type: "text", required: true, maxLength: 40 },
      { key: "subtitle", label: "Subtitle", type: "text", maxLength: 80 },
      { key: "deck", label: "Deck", type: "textarea", maxLength: 220 },
      { key: "isVisible", label: "Visible on public site", type: "toggle" },
    ],
    {
      eyebrow: "Beyond tours",
      sectionTitle: "Travel Service",
      subtitle: "Everything else, handled.",
      deck: "Flights, hotels, charter coaches, travel insurance, visa paperwork. The unglamorous half of any trip — done by people who've done it ten thousand times.",
      isVisible: true,
    },
  ),
  createModule(
    "testimonials",
    7,
    "Manage review heading, rating summary, and review entries.",
    "published",
    [
      { key: "eyebrow", label: "Eyebrow", type: "text", maxLength: 40 },
      { key: "sectionTitle", label: "Section title", type: "text", required: true, maxLength: 80 },
      { key: "ratingSummary", label: "Rating summary", type: "text", required: true, maxLength: 60 },
      { key: "isVisible", label: "Visible on public site", type: "toggle" },
    ],
    {
      eyebrow: "Reviews",
      sectionTitle: "From people we've sent somewhere.",
      ratingSummary: "4.9 · 240+ Google reviews",
      isVisible: true,
    },
  ),
  createModule(
    "finalCta",
    8,
    "Manage the fixed final contact call to action.",
    "published",
    [
      { key: "image", label: "CTA image", type: "image", required: true },
      { key: "eyebrow", label: "Eyebrow", type: "text", maxLength: 40 },
      { key: "title", label: "Title", type: "text", required: true, maxLength: 80 },
      { key: "description", label: "Description", type: "textarea", maxLength: 160 },
      { key: "primaryButtonText", label: "Primary button text", type: "text", maxLength: 30 },
      { key: "primaryButtonLink", label: "Primary button link", type: "link", required: true },
    ],
    {
      image: "/final-cta-travel-flatlay.jpg",
      eyebrow: "Get in touch",
      title: "Tell us where, we'll figure out how.",
      description:
        "Use the form, or call the office. Either reaches a real desk in downtown Ottawa.",
      primaryButtonText: "Start a booking",
      primaryButtonLink: "tel:+16132365226",
    },
  ),
  createModule(
    "newsletter",
    9,
    "Manage quote request copy, email target, and QR images.",
    "published",
    [
      { key: "eyebrow", label: "Eyebrow", type: "text", maxLength: 30 },
      { key: "titlePrefix", label: "Title prefix", type: "text", required: true, maxLength: 30 },
      { key: "titleEmphasis", label: "Title emphasis", type: "text", required: true, maxLength: 30 },
      { key: "deck", label: "Deck", type: "textarea", maxLength: 160 },
      { key: "emailPlaceholder", label: "Email placeholder", type: "text", maxLength: 40 },
      { key: "mailtoRecipient", label: "Mail recipient", type: "text", required: true },
      { key: "wechatQrImage", label: "WeChat QR image", type: "image" },
      { key: "whatsappQrImage", label: "WhatsApp QR image", type: "image" },
    ],
    {
      eyebrow: "Get a Quote",
      titlePrefix: "Get a",
      titleEmphasis: "Quote",
      deck: "Contact us today for personalized travel quotes and the best deals on flights, hotels, and tour packages",
      emailPlaceholder: "Enter your email",
      mailtoRecipient: "info@midearth.ca",
      wechatQrImage: "/contact/wechat-qr.jpg",
      whatsappQrImage: "/contact/whatsapp-qr.jpg",
    },
  ),
  createModule(
    "footer",
    10,
    "Manage fixed footer column copy and link labels.",
    "published",
    [
      { key: "brandTitle", label: "Brand title", type: "text", required: true, maxLength: 40 },
      { key: "brandDescription", label: "Brand description", type: "textarea", required: true, maxLength: 220 },
      { key: "copyrightText", label: "Copyright text", type: "text", required: true, maxLength: 120 },
    ],
    {
      brandTitle: "Midearth Travel",
      brandDescription:
        "Your one-stop travel solution. TICO certified member serving the community with professionalism and competitive prices.",
      copyrightText: "© 2026 Midearth Travel Inc. All rights reserved.",
    },
  ),
];

export const tourSeeds: TourRecord[] = mapTravelToursToRecords();

export const mediaSeeds: MediaAsset[] = buildMediaSeedsFromTravel();

export const settingsSeed: SiteSettings = mapTravelSiteSettings();

export const auditLogSeeds: AuditLogEntry[] = [
  {
    id: "log_001",
    operator: "Admin",
    action: "publish",
    target: "Hero",
    createdAt: "2026-07-06T09:30:00Z",
  },
  {
    id: "log_002",
    operator: "Admin",
    action: "save_draft",
    target: "Explore By Month",
    createdAt: "2026-07-06T09:20:00Z",
  },
  {
    id: "log_003",
    operator: "Admin",
    action: "upload",
    target: "wechat-qr.jpg",
    createdAt: "2026-07-05T15:00:00Z",
  },
];
