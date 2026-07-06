import { HOME_MODULES } from "../lib/content-rules.ts";
import type {
  AuditLogEntry,
  FieldDefinition,
  HomeModuleRecord,
  MediaAsset,
  SiteSettings,
  TourRecord,
} from "../types/cms.ts";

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
    publishedVersion: status === "unpublished" ? 0 : index + 4,
    draftVersion: status === "draft" ? index + 5 : null,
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
      { key: "bookNowLink", label: "Book now link", type: "link", required: true },
    ],
    {
      logoAlt: "MidEarth Travel logo",
      homeLabel: "Home",
      destinationsLabel: "Destinations",
      bookNowLink: "tel:+16132365226",
    },
  ),
  createModule(
    "hero",
    2,
    "Manage the fixed hero background, headline, broadcasts, and primary calls to action.",
    "draft",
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
    ],
    {
      backgroundImage: "/hero/hero1.jpg",
      titleMain: "Midearth Travel",
      subtitle: "Your one-stop travel solution",
      primaryButtonText: "Explore Tours",
      primaryButtonLink: "/tours",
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
      { key: "seeAllLink", label: "See all link", type: "link", required: true },
    ],
    {
      eyebrow: "Featured Tours",
      sectionTitle: "Curated journeys",
      seeAllLink: "/tours",
    },
  ),
  createModule(
    "categoryGrid",
    4,
    "Edit the six fixed destination category slots.",
    "published",
    [
      { key: "sectionTitle", label: "Section title", type: "text", required: true, maxLength: 40 },
      { key: "subtitle", label: "Subtitle", type: "text", maxLength: 60 },
      { key: "deck", label: "Deck", type: "textarea", maxLength: 220 },
    ],
    {
      sectionTitle: "Travel by destination",
      subtitle: "Choose your region",
      deck: "Fixed category cards keep the public site layout stable.",
    },
  ),
  createModule(
    "exploreByMonth",
    5,
    "Manage copy and fixed monthly destination content.",
    "draft",
    [
      { key: "eyebrowEn", label: "English eyebrow", type: "text", required: true, maxLength: 40 },
      { key: "titleEn", label: "English title", type: "text", required: true, maxLength: 40 },
      { key: "isVisible", label: "Visible on public site", type: "toggle" },
    ],
    {
      eyebrowEn: "Month by month",
      titleEn: "Explore by season",
      isVisible: true,
    },
  ),
  createModule(
    "aboutSection",
    6,
    "Edit travel service copy and fixed service cards.",
    "published",
    [
      { key: "sectionTitle", label: "Section title", type: "text", required: true, maxLength: 40 },
      { key: "subtitle", label: "Subtitle", type: "text", maxLength: 80 },
      { key: "isVisible", label: "Visible on public site", type: "toggle" },
    ],
    {
      sectionTitle: "Travel services",
      subtitle: "Flights, bus tours, custom trips, and support.",
      isVisible: true,
    },
  ),
  createModule(
    "testimonials",
    7,
    "Manage review heading, rating summary, and review entries.",
    "published",
    [
      { key: "sectionTitle", label: "Section title", type: "text", required: true, maxLength: 80 },
      { key: "ratingSummary", label: "Rating summary", type: "text", required: true, maxLength: 60 },
      { key: "isVisible", label: "Visible on public site", type: "toggle" },
    ],
    {
      sectionTitle: "Trusted by travelers",
      ratingSummary: "4.9 average rating",
      isVisible: true,
    },
  ),
  createModule(
    "finalCta",
    8,
    "Manage the fixed final contact call to action.",
    "unpublished",
    [
      { key: "image", label: "CTA image", type: "image", required: true },
      { key: "title", label: "Title", type: "text", required: true, maxLength: 80 },
      { key: "primaryButtonLink", label: "Primary button link", type: "link", required: true },
    ],
    {
      image: "/final-cta-travel-flatlay.jpg",
      title: "Plan your next journey",
      primaryButtonLink: "tel:+16132365226",
    },
  ),
  createModule(
    "newsletter",
    9,
    "Manage quote request copy, email target, and QR images.",
    "published",
    [
      { key: "titlePrefix", label: "Title prefix", type: "text", required: true, maxLength: 30 },
      { key: "titleEmphasis", label: "Title emphasis", type: "text", required: true, maxLength: 30 },
      { key: "mailtoRecipient", label: "Mail recipient", type: "text", required: true },
      { key: "wechatQrImage", label: "WeChat QR image", type: "image" },
    ],
    {
      titlePrefix: "Request a",
      titleEmphasis: "Travel Quote",
      mailtoRecipient: "info@midearthtravel.example",
      wechatQrImage: "/contact/wechat-qr.jpg",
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
      brandTitle: "MidEarth Travel",
      brandDescription: "Local travel experts for thoughtful trips and reliable service.",
      copyrightText: "Copyright 2026 MidEarth Travel. All rights reserved.",
    },
  ),
];

export const tourSeeds: TourRecord[] = [
  {
    slug: "vancouver-rockies-lake-louise",
    title: "Vancouver, Rockies and Lake Louise",
    region: "Canada",
    duration: "7 days",
    tourType: "Group Tour",
    status: "published",
    updatedAt: "2026-07-05T14:20:00Z",
  },
  {
    slug: "american-east-coast-new-york",
    title: "American East Coast and New York",
    region: "United States",
    duration: "5 days",
    tourType: "Bus Tour",
    status: "draft",
    updatedAt: "2026-07-04T16:10:00Z",
  },
  {
    slug: "southern-france-italy-venice",
    title: "Southern France, Italy and Venice",
    region: "Europe",
    duration: "10 days",
    tourType: "Group Tour",
    status: "published",
    updatedAt: "2026-07-03T11:45:00Z",
  },
];

export const mediaSeeds: MediaAsset[] = [
  {
    id: "media_hero_001",
    fileName: "hero-coast.jpg",
    type: "image",
    url: "/hero/hero-coast.jpg",
    sizeLabel: "2.4 MB",
    usedBy: ["Hero"],
    uploadedAt: "2026-07-01T10:00:00Z",
  },
  {
    id: "media_qr_001",
    fileName: "wechat-qr.jpg",
    type: "qr",
    url: "/contact/wechat-qr.jpg",
    sizeLabel: "420 KB",
    usedBy: ["Quote Request"],
    uploadedAt: "2026-07-01T10:15:00Z",
  },
  {
    id: "media_cta_001",
    fileName: "final-cta-travel-flatlay.jpg",
    type: "image",
    url: "/final-cta-travel-flatlay.jpg",
    sizeLabel: "1.8 MB",
    usedBy: ["Final CTA"],
    uploadedAt: "2026-07-01T10:30:00Z",
  },
];

export const settingsSeed: SiteSettings = {
  siteName: "MidEarth Travel",
  primaryPhone: "+1 613 236 5226",
  email: "info@midearthtravel.example",
  officeAddress: "Ottawa, Ontario",
};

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
