# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro 7 + Tailwind CSS v4 (`@tailwindcss/vite`) + TypeScript + selective React 19 islands + Cloudflare Workers/Pages adapter (`@astrojs/cloudflare`), Pagefind static search, GSAP 3.15 (`ScrollTrigger`, `SplitText`, `DrawSVGPlugin`) synced with Lenis smooth scroll (`src/scripts/animations.ts`), PhotoSwipe v5 full-screen lightbox, and client-side `dxf-render` / `online-3d-viewer` local CAD previewers in the 3-step RFQ workflow.

## Users

- **B2B procurement engineers, OEM manufacturers, and industrial buyers** sourcing serial metal products, sheet-metal enclosures (electric heating boilers, industrial electronics, KDS/REK/electrical cabinets), DIN-standard springs (`Ø 0.2–12 mm`), municipal/commercial metal equipment, or contract CNC sheet-metal fabrication.
- **Design engineers and technical teams** reviewing JUS/DIN-to-EN material equivalences (`DC03`, `DC04`, `AISI 304`, `EN 10270-1`), inspecting chamber-cured RAL Classic powder-coating finishes on `/proizvodnja/`, and submitting `.dxf`/`.step`/`.pdf` drawings via `/upit/`.

## Product Purpose

Present **Akustika OB (Ovčar Banja, founded June 1, 1986)** as a high-precision, collaborative European B2B serial metal product and sheet-metal manufacturer across 6 focused bilingual (SR/EN) pages:
- `/` (`/en/`): 5 high-contrast architectural blocks with zero subpage repetition.
- `/proizvodi/` (`/en/products/`): Clean visual gallery of 36 verified catalog items with category filters, Pagefind search, and an on-click slide-over Detail Drawer with PhotoSwipe zoom and direct RFQ prefill.
- `/proizvodnja/` (`/en/production/`): Collaborative custom manufacturing showcase, 6 in-house technologies, interactive 11-shade / 5-finish RAL metal-panel studio, and JUS/DIN-to-EN material comparison matrix.
- `/o-nama/` (`/en/about/`): 1986–2026 engineering milestones, patents (`MP-026/03`, `P-2010/0435`), 54th Belgrade Technical Fair 2010 award, FTN Čačak `162/4` certificate, OEM cooperation, and Ovčar Banja plant map.
- `/kontakt/` (`/en/contact/`): Direct workshop channels (`065 55 38 498`, `akustikaob@mts.rs`, `Ovčar Banja, Blok 10, 32242 Čačak`), quick inquiry form, and interactive map.
- `/upit/` (`/en/rfq/`): Guided 3-step RFQ with URL parameter prefill (`?proizvod=`, `?ral=`) and 100% browser-local CAD preview up to 40 MB.

## Brand Commitments

- Strictly zero personal names, tax IDs (`PIB`/`MB`), activity codes, or residential legal-seat addresses anywhere on the site.
- Always lead with **serial metal product manufacturing and sheet-metal fabrication** (`Serijska proizvodnja metalnih proizvoda i obrada lima`) and chamber-cured electrostatic powder coating (`Elektrostatičko plastificiranje u prahu sa pečenjem u komori po RAL karti`).
