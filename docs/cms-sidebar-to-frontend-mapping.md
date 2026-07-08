# CMS Sidebar → Public Website Mapping

> Version: 2026-07-07  
> CMS repo: `Midearth-CMS/`  
> Public website repo: `Midearth-Travel/`

This document maps each Midearth CMS sidebar entry to the corresponding location on the public MidEarth Travel website.

**Current integration status:** CMS is UI + mock seed data. The public site still reads local files under `Midearth-Travel/src/data/*`. The mappings below describe **intended content ownership**, not live API wiring.

---

## Overview

```mermaid
flowchart LR
  subgraph CMS["Midearth CMS Sidebar"]
    HC[Homepage Content]
    TL[Tour Library]
    BK[Bookings]
    ML[Media Library]
    GS[Global Settings]
  end

  subgraph Web["Midearth-Travel"]
    HP["/ Homepage"]
    TP["/tours"]
    TD["/tours/slug"]
    CP["/tours/category/slug"]
    CT["Contact / booking touchpoints"]
  end

  HC --> HP
  TL --> TP
  TL --> TD
  TL --> CP
  ML --> HP
  ML --> TD
  GS --> HP
  GS --> TD
  BK -.->|"future API"| CT
```

---

## Content Group

### Homepage Content → `/` (Homepage)

Source: `Midearth-Travel/src/app/page.tsx`

The homepage renders **10 fixed modules** in a fixed order. CMS sidebar items 1–10 map one-to-one:

| # | CMS menu | Module ID | Public component | Page location |
|---|----------|-----------|------------------|---------------|
| 1 | Navigation | `navbar` | `components/navbar.tsx` | Site-wide top navigation (homepage, tour pages, etc.) |
| 2 | Hero | `hero` | `components/hero.tsx` | Homepage hero: background, headline, primary CTAs |
| 3 | Featured Tours | `toursSection` | `components/tours-section.tsx` | Homepage “Our Top Picks” tour grid |
| 4 | Destination Categories | `categoryGrid` | `components/category-grid.tsx` | Homepage “Where to Go” category grid |
| 5 | Explore By Month | `exploreByMonth` | `components/explore-by-month-section.tsx` | Homepage “When to Go” monthly destinations |
| 6 | Travel Services | `aboutSection` | `components/about-section.tsx` | Homepage “Travel Service” section |
| 7 | Testimonials | `testimonials` | `components/testimonials-section.tsx` | Homepage reviews / ratings |
| 8 | Final CTA | `finalCta` | `components/final-cta.tsx` | Homepage “Start a booking” gold button block |
| 9 | Quote Request | `newsletter` | `components/newsletter.tsx` | Homepage quote form + WeChat / WhatsApp QR |
| 10 | Footer | `footer` | `components/footer.tsx` | Site-wide footer |

**Render order on homepage:**

```tsx
<Navbar />
<Hero />
<ToursSection />
<CategoryGrid />
<ExploreByMonthSection />
<AboutSection />
<TestimonialsSection />
<FinalCta />
<Newsletter />
<Footer />
```

#### What each homepage module controls

| Module | CMS-editable content (examples) | Public appearance |
|--------|--------------------------------|-------------------|
| **Navigation** | Logo alt, nav labels (Home, Destinations, Services, Contact), Book Now label + link | Top bar + “Book Now” (currently `tel:+16132365226`) |
| **Hero** | Background image, title, subtitle, primary/secondary button text + links | Full-width hero; service cards (Flight Booking, etc.) live inside Hero |
| **Featured Tours** | Section title, “See all” link; 4 featured tour slugs | 4 tour cards on homepage |
| **Destination Categories** | 6 fixed category slots (title, image, link) | 6 destination tiles |
| **Explore By Month** | Section copy, 12 months × destinations, visibility toggle | Monthly destination explorer |
| **Travel Services** | Section copy, fixed service cards | “Beyond tours” services block |
| **Testimonials** | Heading, rating summary, review entries | Google-style review section |
| **Final CTA** | Image, title, description, “Start a booking” button | Penultimate homepage block with gold CTA |
| **Quote Request** | Form title, mail recipient, QR images | Email form + social QR codes |
| **Footer** | Brand name, description, copyright, column link labels | Footer on all pages |

#### Homepage layout (top → bottom)

```
┌─────────────────────────────────────────┐
│ ① Navigation          [Book Now]        │  navbar
├─────────────────────────────────────────┤
│ ② Hero (image + headline + buttons)     │  hero
├─────────────────────────────────────────┤
│ ③ Featured Tours (4 cards)              │  toursSection
├─────────────────────────────────────────┤
│ ④ Destination Categories (6 tiles)       │  categoryGrid
├─────────────────────────────────────────┤
│ ⑤ Explore By Month                      │  exploreByMonth
├─────────────────────────────────────────┤
│ ⑥ Travel Services                       │  aboutSection
├─────────────────────────────────────────┤
│ ⑦ Testimonials                          │  testimonials
├─────────────────────────────────────────┤
│ ⑧ Final CTA  [Start a booking]          │  finalCta
├─────────────────────────────────────────┤
│ ⑨ Quote Request (email + QR)            │  newsletter
├─────────────────────────────────────────┤
│ ⑩ Footer                                │  footer
└─────────────────────────────────────────┘
```

**CMS code references:**

- Module registry: `Midearth-CMS/src/lib/content-rules.ts`
- Seed / field definitions: `Midearth-CMS/src/data/cms-seed.ts`
- Editor UI: `Midearth-CMS/src/components/home-module-editor.tsx`

---

### Tour Library → Tour pages

| CMS entry | Public route | Public component |
|-----------|--------------|------------------|
| Tour Library | `/tours` | `app/tours/page.tsx` → `components/listing/tour-listing.tsx` |
| Tour Library | `/tours/category/[slug]` | Category listing pages |
| Tour Library | `/tours/[slug]` | `components/tour/tour-detail.tsx` |

**Controls:**

- Tour title, region, duration, type (Bus Tour / Group Tour / Sun Destinations)
- Publish status (Published / Draft / Unpublished)
- Detail content: description, departures, fares, policies, gallery (full model in design spec; current seed is a subset)

**Booking on tour detail:**

The “Book this tour” action opens a `mailto:` link built by `getBookingMailto(tour)` in `Midearth-Travel/src/data/tours.ts`. Subject includes tour title and code. There is no structured order payload today.

**CMS code references:**

- Workspace UI: `Midearth-CMS/src/components/tours-workspace.tsx`
- Seed: `Midearth-CMS/src/data/cms-seed.ts` → `tourSeeds`
- Mapper: `Midearth-CMS/src/lib/travel-data-mapper.ts`

---

### Bookings → No dedicated public page (operations)

Bookings is a **CMS-only workspace** for staff to view customer requests. It does not map to a standalone public URL.

| CMS entry | Public touchpoint | Mechanism |
|-----------|-------------------|-----------|
| Bookings | Final CTA “Start a booking” | `tel:` phone call |
| Bookings | Navbar “Book Now” | `tel:` phone call |
| Bookings | Tour detail “Book this tour” | `mailto:` email |
| Bookings | Quote Request form | `mailto:` email |

**Current status:** CMS shows mock records (`bookingSeeds` in `cms-seed.ts`). The public site does not submit structured orders to a backend yet.

**CMS code references:**

- Workspace UI: `Midearth-CMS/src/components/bookings-workspace.tsx`
- Types: `BookingRecord`, `BookingStatus`, `BookingSource` in `src/types/cms.ts`

---

### Media Library → Site-wide assets

Media manages **image and QR file references**, not layout.

| CMS entry | Typical public usage |
|-----------|------------------------|
| Media Library | Hero background `/hero/hero-coast.jpg` |
| Media Library | Final CTA image `/final-cta-travel-flatlay.jpg` |
| Media Library | Quote Request WeChat / WhatsApp QR |
| Media Library | Tour card covers, category images, detail galleries |
| Media Library | Any CMS field with `type: "image"` |

**CMS code references:**

- Workspace UI: `Midearth-CMS/src/components/media-library.tsx`
- Seed: `mediaSeeds` via `buildMediaSeedsFromTravel()`

---

## System Group

### Global Settings → Site-wide contact info

| CMS field | Public source | Appears on |
|-----------|---------------|------------|
| Site name | `Midearth-Travel/src/data/site.ts` → `site.name` | Navbar logo, footer |
| Primary phone | `site.phone` / `site.phoneTel` | Final CTA, footer, Book Now |
| Email | `site.email` | Final CTA, footer, quote mailto |
| Office address | CMS seed / design spec | Final CTA contact block |

**CMS code references:**

- Workspace UI: `Midearth-CMS/src/components/settings-panel.tsx`
- Seed: `settingsSeed` via `mapTravelSiteSettings()`

---

## Public pages without a CMS sidebar entry

| Public route | Notes |
|--------------|-------|
| `/routes/[slug]` | Regional routes page; mega-nav is commented out in navbar |
| `/booking` | Does not exist; booking uses `tel:` / `mailto:` only |

---

## Integration status

| CMS sidebar | Public UI exists | CMS API connected |
|-------------|:----------------:|:-----------------:|
| Homepage Content (10 modules) | Yes | No (mock seed) |
| Tour Library | Yes | No (mock seed) |
| Bookings | Touchpoints only; CMS list is mock | No |
| Media Library | Yes | No (mock seed) |
| Global Settings | Yes | No (mock seed) |

---

## Related files

| Purpose | Path |
|---------|------|
| CMS sidebar routes | `Midearth-CMS/src/lib/layout-routes.ts` |
| CMS navigation mirror | `Midearth-CMS/src/lib/sidebar-navigation.ts` |
| CMS shell / workspace switch | `Midearth-CMS/src/components/admin-shell.tsx` |
| Public homepage | `Midearth-Travel/src/app/page.tsx` |
| Public site config | `Midearth-Travel/src/data/site.ts` |
| Public tour data | `Midearth-Travel/src/data/tours.ts` |
| UI redesign spec | `Midearth-CMS/docs/design/2026-07-06-antd-ui-redesign-spec.md` |
