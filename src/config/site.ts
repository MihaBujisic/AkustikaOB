export type Locale = 'sr' | 'en';

export interface RalColor {
  code: string;
  hex: string;
  nameSr: string;
  nameEn: string;
  applicationSr: string;
  applicationEn: string;
  isDark: boolean;
}

export interface PowderFinish {
  id: 'mat' | 'polusjaj' | 'sjaj' | 'fina-struktura' | 'gruba-struktura';
  labelSr: string;
  labelEn: string;
  glossLabel: string;
  roughness: number;
  metalness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  normalScale: number;
  normalRepeat: number;
  grain: 'none' | 'fine' | 'coarse';
  descriptionSr: string;
  descriptionEn: string;
}

// ============================================================================
// LOKACIJA RADIONICE NA MAPI (VERIFIKOVANI GOOGLE BUSINESS PROFIL):
export const MAP_LAT = 43.8917201;
export const MAP_LNG = 20.1869769;
export const MAP_ZOOM = 16;
export const GOOGLE_MAPS_URL = 'https://maps.app.goo.gl/BCjZYvJQhfPnbW6v7';
// ============================================================================

export const SITE_CONFIG = {
  brandName: 'Akustika OB',
  brandOriginSr: 'Ovčar Banja',
  brandOriginEn: 'Ovčar Banja, Serbia',
  brandNavyHex: '#1B2475',
  brandNavyHoverHex: '#131A57',
  activityTitleSr: 'Izrada metalnih proizvoda i obrada lima po meri',
  activityTitleEn: 'Custom Metal Parts and Sheet Metal Work',
  powderCoatingSr: 'Elektrostatičko plastificiranje u prahu (sa pečenjem u komori po RAL karti)',
  powderCoatingEn: 'Electrostatic powder coating (baked in a curing oven to RAL Classic chart)',
  siteUrl: 'https://akustikaob.com',
  foundedDate: '1986-06-01',
  foundedYear: 1986,
  anniversaryYears: 40,
  anniversaryRange: '1986–2026',

  logoPath: '/brand/akustika-logo.png',
  logoWebpPath: '/brand/akustika-logo.webp',
  logoAltSr: 'Akustika OB, Ovčar Banja',
  logoAltEn: 'Akustika OB, Ovčar Banja',
  logoWidth: 2017,
  logoHeight: 411,
  faviconIcoPath: '/favicon.ico?v=6',
  faviconSvgPath: '/favicon.svg?v=6',
  faviconPngPath: '/favicon.png?v=6',
  favicon32Path: '/favicon-32x32.png?v=6',
  appleTouchIconPath: '/apple-touch-icon.png?v=6',

  contact: {
    phoneDisplay: '065 55 38 498',
    phoneInternational: '+381 65 55 38 498',
    phoneHref: 'tel:+381655538498',
    whatsappHref: 'https://wa.me/381655538498',
    viberHref: 'viber://chat?number=%2B381655538498',
    email: 'akustikaob@mts.rs',
    emailHref: 'mailto:akustikaob@mts.rs',
    workingHoursSr: 'Pon – Pet: 07:30 – 16:00 · Sub: 07:30 – 15:00',
    workingHoursEn: 'Mon – Fri: 07:30 – 16:00 · Sat: 07:30 – 15:00 CET',
    scheduleSr: [
      { days: 'Ponedeljak – Petak', hours: '07:30 – 16:00' },
      { days: 'Subota', hours: '07:30 – 15:00' },
      { days: 'Nedelja', hours: 'Zatvoreno' },
    ],
    scheduleEn: [
      { days: 'Monday – Friday', hours: '07:30 – 16:00' },
      { days: 'Saturday', hours: '07:30 – 15:00' },
      { days: 'Sunday', hours: 'Closed' },
    ],
  },

  workshop: {
    labelSr: 'Proizvodni pogon',
    labelEn: 'Workshop & Plant',
    street: 'Ovčar Banja',
    postalCode: '32242',
    city: 'Čačak',
    countrySr: 'Srbija',
    countryEn: 'Serbia',
    shortAddressSr: 'Ovčar Banja, 32242 Čačak',
    fullAddressSr: 'Ovčar Banja, 32242 Čačak, Srbija',
    fullAddressEn: 'Ovčar Banja, 32242 Čačak, Serbia',
    accessNoteSr:
      'Pogon se nalazi odmah uz magistralni put Čačak–Užice. Lako je prići autom, kombijem ili kamionom za preuzimanje robe i donošenje uzoraka.',
    accessNoteEn:
      'Located right off the Čačak–Užice main road in Ovčar Banja, with easy car, van, and truck access for pickup or dropping off samples.',
    coordinates: {
      lat: MAP_LAT,
      lng: MAP_LNG,
      zoom: MAP_ZOOM,
    },
    googleMapsEmbedUrlSr:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2875.267794054666!2d20.186976899999998!3d43.8917201!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x475771995d935c25%3A0xf62240385ef8a7be!2sAkustika%20OB!5e0!3m2!1ssr!2srs!4v1796217197842!5m2!1ssr!2srs',
    googleMapsEmbedUrlEn:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2875.267794054666!2d20.186976899999998!3d43.8917201!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x475771995d935c25%3A0xf62240385ef8a7be!2sAkustika%20OB!5e0!3m2!1sen!2srs!4v1796217197842!5m2!1sen!2srs',
    googleMapsDirectUrl: GOOGLE_MAPS_URL,
  },

  credentials: [
    {
      id: 'patent-kds',
      code: 'MP-026/03',
      codeEn: 'MP-026/03',
      badgeSr: 'MALI PATENT',
      badgeEn: 'UTILITY PATENT',
      titleSr: 'Metalni KDS kablovski kanalni sistem',
      titleEn: 'Metal KDS Cable Duct System',
      summarySr:
        'Zaštićen metalni kablovsko-distributivni sistem profila 50×60×2000 mm sa ugaonim L, račvastim T, krstastim nastavcima i prelazima na plastične kanale (21.03.2003).',
      summaryEn:
        'Registered 50×60×2000 mm steel cable duct system with L, T, and cross junctions plus adapters to plastic channels (March 21, 2003).',
    },
    {
      id: 'sajam-2010',
      code: 'SAJAM TEHNIKE 2010',
      codeEn: 'TECH FAIR AWARD 2010',
      badgeSr: 'KORAK U BUDUĆNOST · P-2010/0435',
      badgeEn: 'STEP INTO THE FUTURE · P-2010/0435',
      titleSr: 'Posebno priznanje na 54. Sajmu tehnike u Beogradu',
      titleEn: 'Special Award at the 54th Belgrade Technical Fair',
      summarySr:
        'Nagrada u oblasti INTEGRA, fleksibilna automatizacija za univerzalni vending automat uz patentnu prijavu P-2010/0435 (GIS 2012/2, IPC G 07 F 11/42).',
      summaryEn:
        'Award in the INTEGRA flexible automation category for a universal vending machine, backed by patent application P-2010/0435 (GIS 2012/2, IPC G 07 F 11/42).',
    },
    {
      id: 'atest-162-4',
      code: 'ATEST 162/4',
      codeEn: 'CERT. 162/4',
      badgeSr: 'TEHNIČKI FAKULTET U ČAČKU',
      badgeEn: 'FACULTY OF TECHNICAL SCIENCES ČAČAK',
      titleSr: 'Atestirani kontejnerski točkovi (270 kg / točak)',
      titleEn: 'Certified Container Casters (270 kg / wheel)',
      summarySr:
        'Fakultetski ispitana nosivost od 270 kg po točku za serije 2002/1, 2002/2 i 2002/3 namenjene komunalnim i industrijskim kontejnerima mase do 1000 kg.',
      summaryEn:
        'University-tested 270 kg load rating per wheel across series 2002/1, 2002/2, and 2002/3 built for municipal and industrial containers up to 1000 kg.',
    },
    {
      id: 'din-en-standardi',
      code: 'DIN & EN STANDARDI',
      codeEn: 'DIN & EN STANDARDS',
      badgeSr: 'DIN 17223 · DC03 · AISI 304',
      badgeEn: 'DIN 17223 · DC03 · AISI 304',
      titleSr: 'Sertifikovani limovi i opruge sa izveštajima kontrole',
      titleEn: 'Certified Sheet Metals & Springs with QC Reports',
      summarySr:
        'Opruge po DIN 17223 / EN 10270-1 i DIN 17224 / EN 10270-3 (Ø 0,2–12 mm) uz ateste materijala i obrada limova Č.0147 (DC03), Č.0148 (DC04) i prohroma Č.4580 (AISI 304).',
      summaryEn:
        'Springs coiled to DIN 17223 / EN 10270-1 and DIN 17224 / EN 10270-3 (Ø 0.2–12 mm) with material certificates, plus DC03, DC04, and AISI 304 stainless sheet fabrication.',
    },
  ],

  ralColors: [
    {
      code: 'RAL 7035',
      hex: '#C5C7C4',
      nameSr: 'Svetlo siva',
      nameEn: 'Light Grey',
      applicationSr: 'Elektro ormari, KDS kanali i kućišta za elektroniku',
      applicationEn: 'Electrical cabinets, KDS ducts, and electronics housings',
      isDark: false,
    },
    {
      code: 'RAL 7032',
      hex: '#B5B0A1',
      nameSr: 'Šljunak siva',
      nameEn: 'Pebble Grey',
      applicationSr: 'Kućišta elektronike (DP, PA, HTF) i razvodni ormari',
      applicationEn: 'Electronic instrument housings (DP, PA, HTF) and cabinets',
      isDark: false,
    },
    {
      code: 'RAL 7016',
      hex: '#293133',
      nameSr: 'Antracit siva',
      nameEn: 'Anthracite Grey',
      applicationSr: 'REK ormari, ormari za alat i kućišta po meri',
      applicationEn: '19" server racks, tool cabinets, and custom housings',
      isDark: true,
    },
    {
      code: 'RAL 9005',
      hex: '#0E0F12',
      nameSr: 'Duboko crna',
      nameEn: 'Jet Black',
      applicationSr: '19" rek kućišta, audio šasije, reflektori i info konzole',
      applicationEn: '19" rack chassis, audio cases, floodlights, and consoles',
      isDark: true,
    },
    {
      code: 'RAL 9010',
      hex: '#F2F3EA',
      nameSr: 'Čisto bela',
      nameEn: 'Pure White',
      applicationSr: 'Kućišta za električne kotlove i kalorifere',
      applicationEn: 'Electric boiler housings and fan heaters',
      isDark: false,
    },
    {
      code: 'RAL 9016',
      hex: '#F1F2F4',
      nameSr: 'Saobraćajno bela',
      nameEn: 'Traffic White',
      applicationSr: 'Grejna tehnika, medicinska oprema i zidni elektro ormari',
      applicationEn: 'Heating equipment, medical housings, and wall cabinets',
      isDark: false,
    },
    {
      code: 'RAL 5010',
      hex: '#13447C',
      nameSr: 'Encijan plava',
      nameEn: 'Gentian Blue',
      applicationSr: 'Ormari za alat, radionička oprema i eko kante za papir',
      applicationEn: 'Tool cabinets, workshop gear, and paper recycling bins',
      isDark: true,
    },
    {
      code: 'RAL 5002',
      hex: '#1B2475',
      nameSr: 'Ultramarin plava',
      nameEn: 'Ultramarine Blue',
      applicationSr: 'Metalni sklopovi, nosači i zaštite za mašine',
      applicationEn: 'Steel assemblies, brackets, and machine guards',
      isDark: true,
    },
    {
      code: 'RAL 3000',
      hex: '#A72920',
      nameSr: 'Vatreno crvena',
      nameEn: 'Flame Red',
      applicationSr: 'Kamionski držači PP aparata, protivpožarna oprema i držači alata',
      applicationEn: 'Truck fire-extinguisher brackets, fire gear, and tool racks',
      isDark: true,
    },
    {
      code: 'RAL 2004',
      hex: '#D45218',
      nameSr: 'Čisto narandžasta',
      nameEn: 'Pure Orange',
      applicationSr: 'Komunalna oprema i poklopci mernih kućišta (tip RI/PS)',
      applicationEn: 'Municipal equipment and instrument covers (Type RI/PS)',
      isDark: false,
    },
    {
      code: 'RAL 6005',
      hex: '#2F4538',
      nameSr: 'Mahovina zelena',
      nameEn: 'Moss Green',
      applicationSr: 'Eko kante za staklo i spoljašnji ormari',
      applicationEn: 'Glass-recycling bins and outdoor cabinets',
      isDark: true,
    },
  ] satisfies RalColor[],

  powderFinishes: [
    {
      id: 'mat',
      labelSr: 'Mat',
      labelEn: 'Matte Smooth',
      glossLabel: '15–25 GU',
      roughness: 0.78,
      metalness: 0.06,
      clearcoat: 0.05,
      clearcoatRoughness: 0.85,
      normalScale: 0.02,
      normalRepeat: 8,
      grain: 'none',
      descriptionSr: 'Glatka površina bez odsjaja, česta na mernoj opremi i audio kućištima.',
      descriptionEn: 'Smooth low-glare surface, common on instrumentation and audio housings.',
    },
    {
      id: 'polusjaj',
      labelSr: 'Polusjaj',
      labelEn: 'Semi-Gloss',
      glossLabel: '50–65 GU',
      roughness: 0.44,
      metalness: 0.1,
      clearcoat: 0.35,
      clearcoatRoughness: 0.42,
      normalScale: 0.03,
      normalRepeat: 8,
      grain: 'none',
      descriptionSr: 'Blagi sjaj koji se lako briše. Čest izbor za elektro i KDS ormare.',
      descriptionEn: 'Mild sheen that wipes clean easily. Popular on electrical and KDS cabinets.',
    },
    {
      id: 'sjaj',
      labelSr: 'Sjaj',
      labelEn: 'High Gloss',
      glossLabel: '80–92 GU',
      roughness: 0.18,
      metalness: 0.12,
      clearcoat: 0.88,
      clearcoatRoughness: 0.12,
      normalScale: 0.01,
      normalRepeat: 8,
      grain: 'none',
      descriptionSr: 'Glatka i sjajna površina, dobra za kotlove, grejalice i kante.',
      descriptionEn: 'Smooth glossy surface suited for boilers, heaters, and public bins.',
    },
    {
      id: 'fina-struktura',
      labelSr: 'Fina struktura',
      labelEn: 'Fine Texture',
      glossLabel: 'Micro-grain',
      roughness: 0.62,
      metalness: 0.08,
      clearcoat: 0.12,
      clearcoatRoughness: 0.65,
      normalScale: 0.18,
      normalRepeat: 6,
      grain: 'fine',
      descriptionSr: 'Najčešći izbor za ormare i kućišta. Ne poznaju se otisci prstiju ni sitne ogrebotine.',
      descriptionEn: 'Most popular finish for cabinets and enclosures. Hides fingerprints and minor scratches.',
    },
    {
      id: 'gruba-struktura',
      labelSr: 'Gruba struktura',
      labelEn: 'Coarse Texture',
      glossLabel: 'Heavy-duty',
      roughness: 0.68,
      metalness: 0.08,
      clearcoat: 0.16,
      clearcoatRoughness: 0.58,
      normalScale: 0.45,
      normalRepeat: 4,
      grain: 'coarse',
      descriptionSr: 'Deblja zrnasta struktura praha za radioničke ormare i opremu koja stoji napolju.',
      descriptionEn: 'Heavier pebbled texture for workshop cabinets and outdoor equipment.',
    },
  ] satisfies PowderFinish[],
} as const;

export const ROUTE_MAP = {
  sr: {
    home: '/',
    products: '/proizvodi/',
    production: '/proizvodnja/',
    about: '/o-nama/',
    contact: '/kontakt/',
    rfq: '/upit/',
  },
  en: {
    home: '/en/',
    products: '/en/products/',
    production: '/en/production/',
    about: '/en/about/',
    contact: '/en/contact/',
    rfq: '/en/rfq/',
  },
} as const;
