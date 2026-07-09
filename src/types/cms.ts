export type ContentStatus = "published" | "draft" | "unpublished";

export type FieldType =
  | "text"
  | "textarea"
  | "image"
  | "link"
  | "toggle"
  | "number"
  | "select"
  | "readonly";

export type HomeModuleId =
  | "navbar"
  | "hero"
  | "toursSection"
  | "categoryGrid"
  | "exploreByMonth"
  | "aboutSection"
  | "testimonials"
  | "finalCta"
  | "newsletter"
  | "footer";

export type ContentValue = string | number | boolean;

export type FieldDefinition = {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  helper?: string;
  maxLength?: number;
  options?: string[];
  value?: ContentValue;
};

export type HomeModuleDefinition = {
  id: HomeModuleId;
  name: string;
};

export type HomeModuleRecord = {
  id: HomeModuleId;
  index: number;
  name: string;
  description: string;
  status: ContentStatus;
  publishedVersion: number;
  draftVersion: number | null;
  updatedAt: string;
  fields: FieldDefinition[];
  data: Record<string, ContentValue>;
};

export type TourRecord = {
  slug: string;
  title: string;
  region: string;
  duration: string;
  tourType: "Bus Tour" | "Group Tour" | "Sun Destinations";
  status: ContentStatus;
  updatedAt: string;
};

export type MediaAsset = {
  id: string;
  fileName: string;
  type: "image" | "qr";
  url: string;
  sizeLabel: string;
  usedBy: string[];
  uploadedAt: string;
};

export type SiteSettings = {
  siteName: string;
  primaryPhone: string;
  email: string;
  officeAddress: string;
};

export type BookingStatus = "new" | "contacted" | "confirmed" | "cancelled" | "completed";

export type BookingSource = "tour_email" | "phone" | "quote_request" | "manual";

export type BookingRecord = {
  id: string;
  reference: string;
  status: BookingStatus;
  source: BookingSource;
  tourSlug?: string;
  tourTitle?: string;
  tourCode?: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  departureDate?: string;
  partySize?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

export type PaymentStatus = "pending" | "paid" | "partial" | "refunded" | "failed";

export type PaymentMethod = "card" | "bank_transfer" | "e_transfer" | "cash" | "other";

export type PaymentType = "deposit" | "balance" | "full" | "refund";

export type PaymentRecord = {
  id: string;
  reference: string;
  bookingId: string;
  bookingReference: string;
  customerName: string;
  tourTitle?: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  method: PaymentMethod;
  type: PaymentType;
  transactionId?: string;
  description: string;
  paidAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
};
