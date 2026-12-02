# Akustika OB — Industrial Web Platform & RFQ System

**Live Production:** [https://akustikaob.com](https://akustikaob.com) (Serbian `/` & English `/en/`)

## Overview

**Problem:** Traditional sheet-metal fabrication and industrial workshops often rely on static PDF brochures or outdated sites that fail to communicate technical capabilities, surface finishes, or accept engineering drawings cleanly online.

**Solution:** A bilingual (`SR` / `EN`) industrial web platform built for **Akustika OB** (Ovčar Banja, Serbia, established 1986). It combines static edge speed with interactive engineering tools: an interactive WebGL/PBR 3D RAL powder-coating studio, a 37-item searchable catalog with a 2-column specification modal and 120 ms PhotoSwipe lightbox, a local in-browser 2D/3D CAD previewer (`.dxf`, `.step`, `.stl`), and Cloudflare Workers SSR API routes for delivering quote requests and technical attachments directly via Resend.

## Tech Stack

| Layer | Technology | Role |
| :--- | :--- | :--- |
| Framework | **Astro** + **TypeScript** | Static prerendering for content pages + selective SSR for `/api/*` |
| Styling | **Tailwind CSS v4** | Neutral matte industrial design system with custom CSS tokens |
| Interactive Islands | **React 19** (`client:load` / `client:visible`) | Catalog explorer, 3D studios, multi-step RFQ & CAD preview |
| 3D & PBR Rendering | **Three.js** (`OrbitControls`, HDRI PBR) | Hero 19" enclosure showcase + 3D RAL powder-coating configurator |
| Motion | **GSAP 3.15** + desktop-only **Lenis** | ScrollTrigger reveals, SVG seam draws, reduced-motion support |
| Client Search | **Pagefind** | Static bilingual full-text search index generated at build time |
| Edge Runtime | **Cloudflare Workers** (`@astrojs/cloudflare`) | Global CDN assets, 301 redirects, edge SSR API execution |
| Transactional Email | **Resend REST API** | Live quote and attachment delivery via Web API Base64 encoding |

## Architecture Highlights

- **Edge SSR API Routes (`/api/rfq`, `/api/contact`):** Pure Web API implementation (`ArrayBuffer` / `Uint8Array` Base64 encoding, zero Node `fs` dependencies) supporting CAD/PDF/image attachments up to 20 MB, strict MIME/extension allowlists, and `reply_to` customer routing.
- **Defense-in-Depth Security:** Production `Origin` / `Sec-Fetch-Site` validation, early `Content-Length` payload caps (`24 MB` RFQ / `32 KB` contact), HTML & email-header sanitization, honeypot + optional Cloudflare Turnstile verification, strict HTTP security headers (`HSTS`, `nosniff`, `SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`), and a Cloudflare edge Rate Limiting rule (`2 req / 10s` per IP on `/api/*`).
- **SEO & GEO (Generative Engine Optimization):** Complete bilingual `hreflang` (`sr`, `en`, `x-default`), `1200x630` branded Open Graph card, XML sitemap, `site.webmanifest`, unified Schema.org `@graph` (`LocalBusiness`, `Organization`, `WebSite`, `OfferCatalog`, `FAQPage`, `BreadcrumbList`), plus AI crawler discovery via `public/robots.txt`, `public/llms.txt`, and `public/llms-full.txt`.
- **Bilingual Routing (`i18n`):** Native Serbian routes at `/` (`/proizvodi/`, `/proizvodnja/`, `/o-nama/`, `/upit/`, `/kontakt/`) paired with English routes at `/en/` (`/en/products/`, `/en/production/`, `/en/about/`, `/en/rfq/`, `/en/contact/`) and a 301 redirect map preserving legacy URLs.

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Configure local environment variables (gitignored)
cp .dev.vars.example .dev.vars
# Add your RESEND_API_KEY in .dev.vars for live email testing

# 3. Run local development server
npm run dev

# 4. Type-check, build production bundle, and generate Pagefind index
npm run build

# 5. Preview the production Cloudflare Workers build locally
npm run preview
```

### Required Production Secrets & Variables

| Name | Type | Description |
| :--- | :--- | :--- |
| `RESEND_API_KEY` | Worker Secret | Encrypted Resend API key (`npx wrangler secret put RESEND_API_KEY`) |
| `RESEND_FROM_EMAIL` | Variable | Verified sender address (e.g. `Akustika OB <upit@akustikaob.com>`) |
| `CONTACT_TO_EMAIL` | Variable | Destination workshop inbox |
| `TURNSTILE_SECRET_KEY` | Worker Secret (optional) | Enables server-side Cloudflare Turnstile verification when set |

## License

All rights reserved. Production site and brand assets belong to Akustika OB.
