# Akustika OB — Design System (Pure Neutral Architectural Palette)

## Brand Direction
Serious European B2B sheet-metal & spring manufacturer (Ovčar Banja, est. 1986). Zero bluish-gray (`slate-*`) undertones, zero neon or glowing buttons, zero decorative mesh grids. Every page alternates cleanly between deep matte black/graphite, pure white, and neutral light gray with crisp `1.5px` neutral card borders.

## Color Architecture
- **Deep Black / Dark Graphite (Hero, dark sections):**
  - Subtle matte metallic gradient: `linear-gradient(160deg, #18181B 0%, #0C0C0E 100%)`
  - Dark sections & Catalog gallery: `#121215` / `#18181B`
  - Dark cards & elevated panels: `#1C1C20` / `#242429` (`border-[1.5px] border-[#34343B]`, hover `#8E8E98`)
  - Text on dark: `#F4F4F5` / `#FFFFFF` headings, `#A1A1AA` / `#D4D4D8` body copy
- **Pure White (light sections & light cards):**
  - Subtle architectural transition: `linear-gradient(180deg, #FFFFFF 0%, #F4F4F5 100%)`
  - Light cards: `#FFFFFF` (`border-[1.5px] border-[#C8C8CE]`, hover `#1B2475`)
- **Neutral Light Gray (contrast sections & Header):**
  - Contrast sections: `#ECECEF` / `#E4E4E7` (`border-[#C8C8CE]`, headings `#111113`, body `#4A4A52`)
  - Sticky Header: `bg-[#F1F1F3]/95 backdrop-blur-md border-b border-[#D1D1D6]` — keeps the 100% untouched original transparent dark-blue logo (`akustika-logo.webp`) crisp with zero box and zero filter.
- **Single Brand Accent (Exact Untouched Logo Navy):**
  - `#1B2475` (hover `#131A57`) — the ONLY blue on the entire site.
- **Unified 4-Column Dark Footer:**
  - `linear-gradient(180deg, #1E1E22 0%, #111114 100%)`, `border-t border-[#323238]`, zero top gray strip, untouched dark-blue logo directly on dark graphite, bold white phone & email with icons, `#1B2475` Call button, `#25252A` (`border-[#45454E]`) Viber/WhatsApp buttons.

## 3D Studio Rotation Policy
- **Home (`/`) `HeroThreeStudio.tsx`:** `autoRotate = true` (`autoRotateSpeed = 0.85`), `enableZoom = false`, neutral dark graphite stage (`#18181B` -> `#0C0C0E`) with CC0 HDRI reflections.
- **Production (`/proizvodnja/`) `RalConfigurator.tsx`:** `autoRotate = false` strictly — rotates ONLY on user drag, preserving bare chrome lock, brushed stainless hardware, and black EPDM gasket.
