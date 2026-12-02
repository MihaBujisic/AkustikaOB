import type { Locale } from '@/config/site';
import { ROUTE_MAP } from '@/config/site';

export function getLocaleFromPath(pathname: string): Locale {
  return pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'sr';
}

export function getAlternatePath(pathname: string, targetLocale: Locale): string {
  const clean = pathname.endsWith('/') ? pathname : `${pathname}/`;

  if (targetLocale === 'en') {
    if (clean.startsWith('/en/')) return clean;
    if (clean === '/') return '/en/';
    if (clean.startsWith('/proizvodi/')) {
      return clean.replace('/proizvodi/', '/en/products/');
    }
    if (clean.startsWith('/proizvodnja/')) return '/en/production/';
    if (clean.startsWith('/o-nama/')) return '/en/about/';
    if (clean.startsWith('/upit/')) return '/en/rfq/';
    if (clean.startsWith('/kontakt/')) return '/en/contact/';
    return '/en/';
  }

  if (!clean.startsWith('/en/')) return clean;
  if (clean === '/en/') return '/';
  if (clean.startsWith('/en/products/')) {
    return clean.replace('/en/products/', '/proizvodi/');
  }
  if (clean.startsWith('/en/production/') || clean.startsWith('/en/capabilities/')) {
    return '/proizvodnja/';
  }
  if (clean.startsWith('/en/about/')) return '/o-nama/';
  if (clean.startsWith('/en/rfq/')) return '/upit/';
  if (clean.startsWith('/en/contact/')) return '/kontakt/';
  return '/';
}

export function getRoutes(locale: Locale) {
  return ROUTE_MAP[locale];
}

export function formatCategoryCode(orderOrCode: number | string, locale: Locale): string {
  const num =
    typeof orderOrCode === 'number'
      ? String(orderOrCode).padStart(2, '0')
      : orderOrCode.replace(/^(KAT-|CAT-)/i, '').padStart(2, '0');
  return locale === 'sr' ? `KAT-${num}` : `CAT-${num}`;
}

export const UI_TEXT = {
  sr: {
    langCode: 'sr-RS',
    skipToContent: 'Preskoči na glavni sadržaj',
    nav: {
      ariaLabel: 'Glavna navigacija',
      menuButton: 'Meni',
      closeMenu: 'Zatvori meni',
      home: 'Početna',
      products: 'Proizvodi',
      production: 'Proizvodnja',
      about: 'O nama',
      rfq: 'Pošalji upit',
      contact: 'Kontakt',
      switchLangLabel: 'Prebaci na engleski jezik',
    },
    hero: {
      badge: 'Ovčar Banja · od 1986.',
      title: 'Izrada metalnih proizvoda i obrada lima po meri',
      subtitle:
        'Pravimo od jednog komada do velikih serija. Sečemo, savijamo, zavarujemo i plastificiramo lim po vašem crtežu, skici ili uzorku. Radimo u Ovčar Banji od 1986. godine.',
      ctaPrimary: 'Pošalji nacrt za ponudu',
      ctaSecondary: 'Pogledaj proizvode',
      metrics: [
        { counter: 1986, suffix: '.', startFrom: 1946, label: 'Godina osnivanja' },
        { counter: 6, suffix: '', startFrom: 0, label: 'Grupa proizvoda' },
        { counter: 1, suffix: ' kom – serije', startFrom: 1, label: 'Pojedinačna i serijska izrada' },
      ],
      bentoTags: {
        main: 'PO MERI I U SERIJI · DC03 / AISI 304',
        kds: 'PATENT MP-026/03 · KDS',
        springs: 'DIN 17223 · Ø 0,2–12 mm',
        ral: 'PLASTIFICIRANJE U KOMORI',
      },
    },
    homeSections: {
      catalogIndex: 'ŠTA PRAVIMO',
      catalogHeading: 'Proizvodi',
      catalogLead:
        'Šest glavnih grupa proizvoda i usluga koje radimo u našem pogonu. Sve modele možemo prilagoditi vašim dimenzijama, a radimo i potpuno nove delove po crtežu, skici ili uzorku, od jednog komada do većih serija.',
      catalogCardCta: 'Prikaži još',
      catalogAllCta: 'Otvori katalog',

      processIndex: 'ŠTA RADIMO U POGONU',
      processHeading: 'Kako ide izrada u našem pogonu',
      processLead:
        'Od sirovog lima i žice do ofarbanog gotovog dela, sav posao radimo sami u Ovčar Banji. Nema slanja kod trećih lica, pa lako dogovaramo rok i izmene.',
      processCta: 'Više o mašinama i obradi lima',
      processStages: [
        {
          step: '01',
          title: 'Sečenje i Trumpf CNC probijanje',
          desc: 'Sečemo lim na makazama i plazmi, a na Trumpf CNC probijačici radimo otvore, ventilaciju i perforacije po vašem crtežu.',
        },
        {
          step: '02',
          title: 'Savijanje na apkant presi',
          desc: 'Savijamo limove pod tačnim uglom za kućišta, okvire, nosače i ormare dužine do 2000 mm.',
        },
        {
          step: '03',
          title: 'Lasersko i tačkasto zavarivanje',
          desc: 'Varimo čelik, prohrom i žicu čisto i bez krivljenja lima. Po želji poliramo prohrom do sjaja ogledala.',
        },
        {
          step: '04',
          title: 'Plastificiranje u komori',
          desc: 'Elektrostatičko plastificiranje u prahu sa pečenjem u komori po RAL karti, u matu, sjaju ili strukturi.',
        },
      ],

      proofsIndex: 'PATENTI I ATESTI',
      proofsHeading: 'Patenti, atesti i standardi',
      proofsLead:
        'Dokumentacija za konkretne proizvode i postupke.',

      ctaIndex: 'DOGOVOR I PONUDA',
      ctaHeading: 'Imate nacrt ili uzorak?',
      ctaLead:
        'Pošaljite crtež ili nam ukratko opišite šta vam treba.',
      ctaPrimary: 'Pošalji tehnički upit',
    },
    catalog: {
      pageBadge: 'PROIZVODI • 37 STAVKI',
      heading: 'Proizvodi',
      lead: 'Kućišta, ormari, opruge i delovi od lima iz našeg pogona u Ovčar Banji. Sve modele možemo prilagoditi vašim dimenzijama, a radimo i potpuno nove delove po crtežu, skici ili uzorku, od jednog komada do serije.',
      allFilter: 'Sve',
      searchPlaceholder: 'Naziv, šifra ili materijal',
      clearSearch: 'Obriši',
      shownCountLabel: 'Prikazano proizvoda:',
      cardDetailsBtn: 'Pogledaj specifikaciju',
      emptyState: 'Nijedan proizvod se ne poklapa sa ovom pretragom.',
      resetBtn: 'Prikaži sve proizvode',
      drawer: {
        close: 'Zatvori detalje proizvoda',
        zoomHint: 'Kliknite na sliku ili šemu za uvećanje preko celog ekrana',
        galleryLabel: 'Fotografija i tehnička šema',
        specsTitle: 'Osnovne specifikacije',
        colParam: 'Stavka',
        colValue: 'Podatak / standard',
        materialsRow: 'Materijal (JUS / EN)',
        dimensionsRow: 'Dimenzije i debljine',
        finishRow: 'Površinska zaštita',
        standardRow: 'Standard / atest',
        variantsTitle: 'Izvedbe i mogućnosti prilagođavanja',
        rfqBtn: 'Traži ponudu',
        callBtn: 'Pozovi',
      },
    },
    production: {
      pageBadge: 'OVČAR BANJA • PROIZVODNJA',
      heading: 'Proizvodnja',
      lead: 'U istom pogonu radimo sečenje, probijanje, savijanje, zavarivanje, izradu opruga i elektrostatičko plastificiranje. Primamo gotove CAD fajlove, ali i običnu ručnu skicu sa merama ili stari deo kao uzorak. Pravimo i jedan komad i serije od nekoliko hiljada komada.',
      sec1Index: 'MAŠINE I OBRADA',
      sec1Heading: 'Šta sve radimo u našem pogonu',
      sec1Lead:
        'Od sečenja sirove table do gotovog plastificiranog dela, sve operacije prolaze kroz naše ruke u Ovčar Banji.',
      techCards: [
        {
          code: 'TEH-01',
          tag: 'CNC PROBIJANJE',
          title: 'Trumpf CNC probijanje lima',
          body: 'Probijamo otvore svih oblika, ventilacione proreze, žabice i perforacije direktno iz vašeg .DXF fajla ili skice. Svaki komad u seriji izlazi isti.',
          highlights: ['Otvori za displeje, konektore, prekidače i brave', 'Ventilacione žaluzine i razne perforacije', 'Brza priprema za 1 prototip ili veliku seriju'],
        },
        {
          code: 'TEH-02',
          tag: 'SEČENJE LIMA',
          title: 'Plazma sečenje i hidraulične makaze',
          body: 'Sečemo table lima ravno na hidrauličnim makazama bez srha, a deblje čelične pozicije, nosače i prirubnice sečemo na plazmi po konturi.',
          highlights: ['Čisto pravo sečenje lima po meri', 'Konturno plazma sečenje debljih delova i nosača', 'Pametno ukrajanje tabli da bude manje otpada'],
        },
        {
          code: 'TEH-03',
          tag: 'SAVIJANJE',
          title: 'Apkant savijanje lima',
          body: 'Savijamo limove na apkant presama sa tačnim uglovima za kućišta, okvire, nosače, KDS kanale do 2000 mm i razvodne ormare.',
          highlights: ['Tačni uglovi i mere za lako sklapanje', 'Savijanje profila i stranica do 2000 mm dužine', 'Radimo čelični, prohromski i aluminijumski lim'],
        },
        {
          code: 'TEH-04',
          tag: 'ZAVARIVANJE',
          title: 'Lasersko i tačkasto zavarivanje (punktovanje)',
          body: 'Laserskim aparatom varimo tanki lim i prohrom AISI 304 sa malo toplote, pa se lim ne krivi a šav ostaje čist. Za žicu, korpe i nosače radimo i tačkasto punktovanje.',
          highlights: ['Čisti laserski varovi na prohromu i tankom limu', 'Poliranje prohroma Č.4580 do sjaja ogledala', 'Čvrsto punktovanje žičanih korpi i ojačanja'],
        },
        {
          code: 'TEH-05',
          tag: 'OPRUGE I ŽICA',
          title: 'Navijanje opruga i savijanje žice (0,2–12 mm)',
          body: 'Motamo pritisne, zatezne i torzione opruge na automatizovanim mašinama (AutoData) po DIN 17223 / 17224 / 17225, i savijamo debelu žicu do Ø 12 mm po nacrtu ili starom uzorku.',
          highlights: ['Prečnik žice od Ø 0,2 mm do Ø 12,0 mm', 'Patentirana čelična i nerđajuća prohromska žica', 'Izdajemo izveštaje kontrole i ateste materijala'],
        },
        {
          code: 'TEH-06',
          tag: 'FARBANJE U KOMORI',
          title: 'Elektrostatičko plastificiranje u prahu',
          body: 'Imamo sopstvenu liniju (Plastamen) za elektrostatičko plastificiranje u prahu sa pečenjem u komori po RAL karti. Radimo i samo uslužno plastificiranje vaših delova.',
          highlights: ['5 završnica: mat, polusjaj, sjaj, fina i gruba struktura', 'Otporno na udarce, toplotu i rđu', 'Ujednačen sloj boje na kućištima, ormarima i žici'],
        },
      ],
      sec2Index: 'PLASTIFICIRANJE PO RAL KARTI',
      sec2Heading: 'Izaberite RAL boju i strukturu praha',
      sec2Lead:
        'Izaberite RAL boju i strukturu da vidite kako izgleda na limu. Farbu nanosimo elektrostatički i pečemo u komori. Kad nađete nijansu, jednim klikom je prenesite u upit.',
      ral: {
        panelBadge: 'UZORAK SAVIJENOG LIMA · PEČENO U KOMORI',
        selectedShade: 'Izabrana RAL boja',
        finishLabel: 'Struktura i sjaj',
        applicationLabel: 'Gde se najčešće koristi',
        transferBtn: 'Prenesi ovu boju u upit',
        disclaimer:
          'Prikaz na ekranu je orijentacioni jer svaki monitor malo drugačije pokazuje boje. Tačnu nijansu uvek potvrđujemo po RAL Classic karti ili na probnom komadu pre farbanja.',
      },
      sec3Index: 'MATERIJALI KOJE OBRAĐUJEMO',
      sec3Heading: 'Pregled materijala (JUS / DIN i važeći EN standardi)',
      sec3Lead:
        'Ako imate stariji crtež sa JUS ili DIN oznakama, evo tačnog pregleda materijala koje redovno držimo i obrađujemo, uz njihove važeće EN oznake.',
      materialTableHeaders: {
        oldStd: 'JUS / DIN oznaka',
        enStd: 'Važeći EN / ISO standard',
        numGrade: 'Broj / klasa',
        application: 'Gde koristimo ovaj materijal',
      },
      materialRows: [
        {
          oldStd: 'Č.0147 (JUS)',
          enStd: 'DC03 (SRPS EN 10130)',
          numGrade: '1.0347',
          desc: 'Hladno valjani lim za savijanje, kućišta kotlova i elektronike, elektro i KDS ormare, reflektore i eko kante (0,8–3,0 mm).',
        },
        {
          oldStd: 'Č.0148 (JUS)',
          enStd: 'DC04 (SRPS EN 10130)',
          numGrade: '1.0338',
          desc: 'Lim za duboko izvlačenje od koga presujemo vučene kutije bez varova (0,6–0,8 mm) i druge duboko vučene delove.',
        },
        {
          oldStd: 'Č.4580 (JUS)',
          enStd: 'X5CrNi18-10 (EN 10088)',
          numGrade: '1.4301 / AISI 304',
          desc: 'Nerđajući prohromski lim za pulteve, tasove vaga, specijalna kućišta i delove gde treba poliranje do sjaja ogledala.',
        },
        {
          oldStd: 'Aluminijumski lim',
          enStd: 'EN AW (Al 99,5 / AlMg)',
          numGrade: '2,0 mm / 3,0 mm',
          desc: 'Brušene ili plastificirane prednje ploče za 19" rek i elektronska kućišta (DP, PS, AL, 9000, RI, HTF) i prstenovi reflektora Ø 115 mm.',
        },
        {
          oldStd: 'DIN 17223',
          enStd: 'EN 10270-1 (SH / DH)',
          numGrade: 'Opružni čelik',
          desc: 'Patentirana čelična opružna žica (Ø 0,2–12 mm) za pritisne, zatezne i torzione opruge.',
        },
        {
          oldStd: 'DIN 17224',
          enStd: 'EN 10270-3 / ISO 6931-1',
          numGrade: '1.4310 (Cr-Ni)',
          desc: 'Nerđajuća hrom-nikl opružna žica za vlažne uslove, prehrambenu opremu i rad na otvorenom.',
        },
        {
          oldStd: 'DIN 17225',
          enStd: 'EN 10270-2',
          numGrade: 'Legirani opružni čelik',
          desc: 'Termički obrađeni legirani čelici za opruge pod većim mehaničkim i toplotnim opterećenjem.',
        },
      ],
      sec4Index: 'DOGOVOR SA POGONOM',
      sec4Heading: 'Specifična dimenzija, manja probna serija ili prilagođavanje postojećeg dela?',
      sec4Body:
        'Ne odbijamo nestandardne zahteve. Pošaljite crtež, skicu ili uzorak i dogovaramo izradu direktno sa pogonom.',
      sec4Cta: 'Pošalji upit ili nacrt',
    },
    about: {
      pageBadge: 'AKUSTIKA OB · OVČAR BANJA',
      heading: 'Radionica i pogon u Ovčar Banji od 1986. godine',
      lead: 'Počeli smo 1. juna 1986. izradom metalnih kućišta za audio i elektronske uređaje. Danas radimo i serijsku proizvodnju za velike firme i pojedinačne delove po meri za svakoga kome treba nešto konkretno od lima ili žice.',
      sec1Index: 'KAKO SMO RASLI (1986–2026)',
      sec1Heading: 'Četiri decenije rada, patenti i priznanja',
      timeline: [
        {
          year: '1986.',
          tag: '1. JUN 1986. · OVČAR BANJA',
          title: 'Početak rada u Ovčar Banji',
          body: '1. juna 1986. godine otvorili smo radionicu za izradu metalnih kućišta za elektroniku i audio pojačala. Od tih prvih audio kućišta ostalo je i ime Akustika.',
        },
        {
          year: '2003.',
          tag: 'MALI PATENT MP-026/03',
          title: 'Patentiran metalni KDS kablovski sistem',
          body: '21.03.2003. registrovali smo mali patent MP-026/03 u Saveznom zavodu za intelektualnu svojinu za metalni KDS kanal 50×60×2000 mm sa L, T i krstastim nastavcima i prelazima na plastične kanale.',
        },
        {
          year: '2008.',
          tag: 'SAJAM TEHNIKE & SEE GAMING EXPO',
          title: 'Izlaganje na sajmovima u Beogradu',
          body: 'Izlagali smo na Međunarodnom sajmu tehnike (12–16. maj 2008.) i 3. SEE Gaming Expo u Beogradu sa serijom specijalnih kućišta od prohroma poliranog do ogledala i plastificiranog čelika, zaštićenih u Zavodu za intelektualnu svojinu.',
        },
        {
          year: '2010.',
          tag: 'KORAK U BUDUĆNOST · P-2010/0435',
          title: 'Priznanje 54. Sajma tehnike i patentna prijava',
          body: 'Dobili smo posebno priznanje „Korak u budućnost“ na 54. Sajmu tehnike u Beogradu u oblasti INTEGRA za univerzalni vending automat, odlukom žirija 6 profesora Univerziteta u Beogradu, uz patentnu prijavu P-2010/0435 (06.10.2010, GIS 2012/2, IPC G 07 F 11/42, B 65 D 83/00).',
        },
        {
          year: 'ATESTI',
          tag: 'ATEST 162/4 · AUTODATA · PLASTAMEN',
          title: 'Oprema i fakultetsko ispitivanje',
          body: 'Tehnički fakultet u Čačku izdao je Atest 162/4 za naše kontejnerske točkove nosivosti 270 kg po točku. Pogon smo opremili automatizovanim navijanjem opruga (AutoData) i sopstvenom linijom za plastificiranje (Plastamen).',
        },
        {
          year: 'DANAS',
          tag: 'OD 1 KOMADA DO SERIJA',
          title: 'Pogon za serijsku i pojedinačnu izradu',
          body: 'Danas u Ovčar Banji pravimo kućišta kotlova i elektronike, elektro i KDS ormare, DIN opruge i plastificirane delove po meri, i za industrijske kupce i za ljude kojima treba jedan specifičan komad.',
        },
      ],
      sec2Index: 'SA KIM SARAĐUJEMO',
      sec2Heading: 'Radimo i sa velikim firmama i sa malim kupcima',
      sec2Lead:
        'Snabdevamo proizvođače električnih kotlova, elektronike, mernih uređaja, telekom mreža i komunalne opreme, a isto tako pomažemo majstorima i konstruktorima kad im treba jedan deo ili prototip.',
      partnersNote:
        'Vaši crteži, alati i nacrti ostaju kod nas poverljivi i ne delimo ih ni sa kim. Nazive kupaca objavljujemo samo ako oni to izričito dozvole.',
      sec3Index: 'GDE SE NALAZIMO',
      sec3Heading: 'Pogon Ovčar Banja, Čačak',
      sec3Lead:
        'Nalazimo se u Ovčar Banji, neposredno uz magistralni put Čačak–Užice. Možete svratiti sa uzorkom ili crtežom u toku radnog vremena.',
      openMapsBtn: 'Otvori lokaciju u Google Mapama',
    },
    contact: {
      pageBadge: 'DIREKTAN KONTAKT',
      heading: 'Kontakt',
      lead: 'Pozovite, pošaljite mejl ili svratite u pogon u Ovčar Banji u radno vreme. Sve dogovaramo direktno.',
      phoneCardTitle: 'Telefon / Viber / WhatsApp',
      phoneCallBtn: 'Pozovi',
      emailCardTitle: 'Mejl adresa',
      copyEmailBtn: 'Kopiraj mejl',
      copiedEmailLabel: 'Kopirano',
      sendEmailBtn: 'Pošalji mejl',
      plantCardTitle: 'Adresa pogona',
      quickFormBadge: 'BRZA PORUKA',
      quickFormTitle: 'Brza poruka',
      quickFormLead: 'Za slanje CAD fajlova, PDF-a ili slike skice koristite formu za upit.',
      quickFormAdvancedLink: 'Idi na formu za upit sa prilozima →',
      nameCompanyLabel: 'Vaše ime ili naziv firme',
      nameCompanyPlaceholder: 'npr. Ime i prezime ili naziv firme',
      contactBackLabel: 'Telefon ili mejl za odgovor',
      contactBackPlaceholder: 'npr. 064 123 4567 ili vas.mejl@domen.rs',
      messageLabel: 'Šta vam je potrebno?',
      messagePlaceholder: 'Napišite ukratko šta pravimo, okvirne mere, koliko komada i kad vam treba...',
      sendQuickBtn: 'Pošalji poruku',
      sendingQuick: 'Šaljem poruku...',
      quickSuccessTitle: 'Poruka je poslata',
      quickSuccessBody: 'Hvala na javljanju. Odgovaramo brzo u toku radnog vremena.',
      mapSectionBadge: 'ADRESA POGONA',
      mapSectionTitle: 'Ovčar Banja, 32242 Čačak',
      openMapsBtn: 'Otvori lokaciju u Google Mapama',
    },
    rfq: {
      pageBadge: 'UPIT ZA CENU I ROK • PRILOG DO 20 MB',
      heading: 'Pošaljite upit za izradu',
      lead: 'Napišite ukratko šta vam treba, dodajte crtež ili sliku skice ako je imate, i javićemo vam se brzo sa cenom i rokom izrade.',
      steps: ['1. Šta pravimo', '2. Crtež ili skica', '3. Vaš kontakt'],
      step1Title: 'Osnovni podaci o delu ili proizvodu',
      prefilledProductBadge: 'Izabrano iz kataloga:',
      clearProductBtn: 'Ukloni',
      requestTypeLegend: 'Šta vam treba?',
      requestTypes: [
        { id: 'serijska-oem', label: 'Izrada po meri / serijska OEM', desc: 'Kućišta kotlova, elektronike, nosači i delovi po vašim merama' },
        { id: 'usluzna-cnc', label: 'Uslužna obrada lima', desc: 'Sečenje, Trumpf CNC probijanje, savijanje, zavarivanje i plastificiranje' },
        { id: 'katalog-proizvod', label: 'Proizvod iz kataloga', desc: 'Kućišta, ormari, kontejnerski točkovi 270 kg, eko kante, držači i pultevi' },
        { id: 'opruge-zica', label: 'Opruge i delovi od žice', desc: 'Spiralne opruge Ø 0,2–12 mm (DIN 17223/24/25), savijanje žice, korpe i kuke' },
      ],
      materialLabel: 'Materijal',
      thicknessLabel: 'Debljina lima ili žice',
      thicknessHint: 'Npr. lim 1,2 mm, aluminijum 3 mm, žica Ø 3 mm (ako niste sigurni, napišite okvirno)',
      quantityLabel: 'Koliko komada vam treba?',
      quantityHint: 'Izaberite opciju ili upišite tačan broj komada ispod.',
      quantityPresets: [
        '1 komad / prototip',
        'Manja serija (2–50 kom)',
        'Veća serija (50+ kom)',
      ],
      quantityPlaceholder: 'npr. 1 komad, 15 kom ili 200 kom mesečno',
      ralLabel: 'RAL boja plastificiranja (opciono)',
      finishLabel: 'Struktura boje',
      notesLabel: 'Mere, opis ili dodatna napomena',
      notesHint: 'Napišite spoljne mere, gde idu otvori, da li vam je hitno ili šta je bitno da znamo.',
      step2Title: 'Zakačite crtež, PDF ili sliku skice (opciono)',
      sketchNote:
        'Nemate CAD crtež? Slobodno okačite sliku skice sa papira ili nas pozovite na 065 55 38 498.',
      privacyNoticeTitle: 'Vaši fajlovi ostaju privatni',
      privacyNoticeBody:
        'Pregled .dxf, .step, .stp i .stl fajlova radi direktno u vašem pregledaču pre slanja, bez slanja crteža na tuđe servere.',
      dropzoneTitle: 'Prevucite fajlove ovde ili kliknite da ih izaberete',
      dropzoneFormats: 'Podržani fajlovi: .dxf, .dwg, .step, .stp, .stl, .pdf, .jpg, .png, .webp, .zip (do 20 MB)',
      chooseFilesButton: 'Izaberi fajlove',
      testSampleDxf: 'Isprobaj primer 2D .DXF',
      testSampleStl: 'Isprobaj primer 3D .STL',
      attachedFiles: 'Izabrani fajlovi',
      removeFile: 'Ukloni fajl',
      previewButton: 'Prikaži CAD',
      cadLoading: 'Učitavam lokalni pregled...',
      cadUnsupported: 'Fajl je spreman za slanje uz upit (direktan 2D/3D prikaz radi za .dxf, .step, .stp i .stl).',
      cadControlsHint: 'Pomerajte i rotirajte crtež mišem, zumirajte točkićem. Sve se obrađuje lokalno na vašem uređaju.',
      cadError: 'Pregled u pregledaču nije uspeo za ovaj fajl, ali će fajl uredno stići uz vaš upit.',
      step3Title: 'Gde da vam pošaljemo cenu i rok?',
      companyLabel: 'Firma ili radnja (opciono, slobodno ostavite prazno ako ste fizičko lice)',
      contactNameLabel: 'Vaše ime',
      emailLabel: 'Vaš mejl',
      emailHint: 'npr. vase.ime@domen.rs',
      phoneLabel: 'Telefon (poziv / Viber / WhatsApp)',
      phoneHint: 'npr. 065 55 38 498',
      summaryTitle: 'Kratak pregled vašeg upita',
      nextStep: 'Dalje',
      prevStep: 'Nazad',
      submitButton: 'Pošalji upit',
      submitting: 'Šaljem upit...',
      successTitle: 'Upit je poslat, javljamo se ubrzo',
      successReference: 'Broj upita',
      demoModeBadge: 'Probni režim (RESEND_API_KEY nije podešen u lokalnom okruženju)',
      demoModeDetail:
        'Forma je uspešno proverila podatke i priloge. Na produkciji se podešavaju RESEND_API_KEY i TURNSTILE ključevi za direktno slanje na akustikaob@mts.rs.',
      newInquiryButton: 'Pošalji novi upit',
      errors: {
        nameRequired: 'Upišite vaše ime da znamo kome odgovaramo.',
        emailInvalid: 'Proverite da li je mejl adresa tačno upisana.',
        phoneRequired: 'Upišite broj telefona da vas možemo pitati ako zatreba neka mera.',
        thicknessRequired: 'Upišite debljinu lima ili žice (ili napišite „po dogovoru“).',
        quantityRequired: 'Izaberite opciju ili upišite koliko komada vam treba.',
        fileTooLarge: 'Svi fajlovi zajedno prelaze granicu od 20 MB.',
        serverFailed: 'Slanje trenutno nije uspelo. Pozovite nas na 065 55 38 498 ili pišite na akustikaob@mts.rs.',
      },
    },
    footer: {
      brandSummary:
        'Izrada metalnih proizvoda, opruga i obrada lima po meri u Ovčar Banji od 1986. Radimo od jednog komada do velikih serija.',
      colNavTitle: 'Navigacija',
      colProgramTitle: 'Proizvodni program',
      colContactTitle: 'Direktan kontakt',
      programLinks: [
        { slug: 'oem-kotlovi', label: 'Kotlovi i grejanje' },
        { slug: 'kucista-elektronika', label: 'Kućišta za elektroniku' },
        { slug: 'ormari-kds-rek', label: 'Elektro, KDS i radionički ormari' },
        { slug: 'opruge-zica', label: 'Opruge i žičani program' },
        { slug: 'cnc-obrada-usluge', label: 'Uslužna obrada lima' },
        { slug: 'specijalna-oprema', label: 'Specijalna i komunalna oprema' },
      ],
      callBtn: 'Pozovi',
      viberBtn: 'Viber',
      whatsappBtn: 'WhatsApp',
      copyright: '© 1986–2026 Akustika OB, Ovčar Banja',
    },
    stickyContact: {
      ariaLabel: 'Brzi kontakt',
      call: 'Pozovi',
      viber: 'Viber',
      whatsapp: 'WhatsApp',
    },
    notFound: {
      title: 'Stranica nije pronađena (404)',
      body: 'Ova stranica više ne postoji ili je premeštena na drugu adresu.',
      backHome: 'Nazad na početnu',
      openCatalog: 'Pogledaj katalog proizvoda',
    },
  },

  en: {
    langCode: 'en-US',
    skipToContent: 'Skip to main content',
    nav: {
      ariaLabel: 'Primary navigation',
      menuButton: 'Menu',
      closeMenu: 'Close menu',
      home: 'Home',
      products: 'Products',
      production: 'Production',
      about: 'About',
      rfq: 'Send Inquiry',
      contact: 'Contact',
      switchLangLabel: 'Switch to Serbian language',
    },
    hero: {
      badge: 'Ovčar Banja · since 1986',
      title: 'Custom Metal Parts & Sheet Metal Work',
      subtitle:
        'We make anything from a single custom piece to large production runs. We cut, bend, weld, and powder coat sheet metal from your drawing, paper sketch, or sample. Working in Ovčar Banja since 1986.',
      ctaPrimary: 'Submit Drawing for Quote',
      ctaSecondary: 'View Products',
      metrics: [
        { counter: 1986, suffix: '', startFrom: 1946, label: 'Year founded' },
        { counter: 6, suffix: '', startFrom: 0, label: 'Product groups' },
        { counter: 1, suffix: ' pc – series', startFrom: 1, label: 'Single pieces & batch runs' },
      ],
      bentoTags: {
        main: 'CUSTOM & SERIAL · DC03 / AISI 304',
        kds: 'PATENT MP-026/03 · KDS',
        springs: 'DIN 17223 · Ø 0.2–12 mm',
        ral: 'OVEN RAL POWDER COAT',
      },
    },
    homeSections: {
      catalogIndex: 'WHAT WE MAKE',
      catalogHeading: 'Products',
      catalogLead:
        'Six main product and service groups we build in our workshop. We can adjust any model to your dimensions, or make completely new parts from your drawing, sketch, or sample, from one piece to large batches.',
      catalogCardCta: 'Show more',
      catalogAllCta: 'Open Catalog',

      processIndex: 'WHAT WE DO IN THE SHOP',
      processHeading: 'How we make parts in our shop',
      processLead:
        'From raw sheet metal and spring wire to the baked powder-coated part, we do every step ourselves in Ovčar Banja. No subcontracting, so lead times and tweaks stay straightforward.',
      processCta: 'More about our machines and materials',
      processStages: [
        {
          step: '01',
          title: 'Cutting & Trumpf CNC Punching',
          desc: 'We shear and plasma-cut sheet stock, and punch cutouts, cooling louvers, and perforations on our Trumpf CNC punch press.',
        },
        {
          step: '02',
          title: 'Press-Brake Sheet Bending',
          desc: 'We bend sheets to exact angles for housings, frames, brackets, and cabinets up to 2000 mm long.',
        },
        {
          step: '03',
          title: 'Laser & Spot Welding',
          desc: 'We weld steel, stainless steel, and wire cleanly with minimal heat warping. Mirror polishing available on stainless.',
        },
        {
          step: '04',
          title: 'Oven Powder Coating',
          desc: 'Electrostatic powder coating baked in our curing oven in any RAL Classic color, smooth or textured.',
        },
      ],

      proofsIndex: 'TRACK RECORD',
      proofsHeading: 'Patents, Certificates & Standards',
      proofsLead:
        'Documentation for specific products and processes.',

      ctaIndex: 'GET A QUOTE',
      ctaHeading: 'Have a drawing or sample?',
      ctaLead:
        'Send a drawing or briefly describe what you need made.',
      ctaPrimary: 'Send Technical Inquiry',
    },
    catalog: {
      pageBadge: 'PRODUCTS • 37 ITEMS',
      heading: 'Products',
      lead: 'Enclosures, cabinets, springs, and sheet-metal parts from our workshop in Ovčar Banja. We can adjust any model to your dimensions, or build completely new parts from your drawing, sketch, or sample, from one piece to large batches.',
      allFilter: 'All',
      searchPlaceholder: 'Name, code, or material',
      clearSearch: 'Clear',
      shownCountLabel: 'Showing products:',
      cardDetailsBtn: 'View specifications',
      emptyState: 'No products match that filter or search.',
      resetBtn: 'Show all products',
      drawer: {
        close: 'Close product details',
        zoomHint: 'Click any photo or drawing to view full screen',
        galleryLabel: 'Product photo and dimensional drawing',
        specsTitle: 'Key Specifications',
        colParam: 'Detail',
        colValue: 'Spec / Standard',
        materialsRow: 'Material (JUS / EN)',
        dimensionsRow: 'Dimensions & thickness',
        finishRow: 'Surface protection',
        standardRow: 'Standard / Certificate',
        variantsTitle: 'Options and Custom Adjustments',
        rfqBtn: 'Request Quote',
        callBtn: 'Call',
      },
    },
    production: {
      pageBadge: 'OVČAR BANJA • PRODUCTION',
      heading: 'Production',
      lead: 'In our workshop we handle cutting, punching, bending, welding, spring coiling, and electrostatic powder coating. Send us a ready CAD file, a hand-drawn sketch with measurements, or an old sample part. We make one piece or several thousand.',
      sec1Index: 'IN-HOUSE MACHINES',
      sec1Heading: 'What we do on our shop floor',
      sec1Lead:
        'From blank sheet stock and wire to the finished painted part, every operation stays in our workshop in Ovčar Banja.',
      techCards: [
        {
          code: 'TECH-01',
          tag: 'CNC PUNCHING',
          title: 'Trumpf CNC Sheet-Metal Punching',
          body: 'We punch cutouts of any shape, cooling louvers, knockouts, and perforation grids straight from your .DXF file or sketch. Every piece in a run comes out consistent.',
          highlights: ['Cutouts for displays, connectors, switches, and locks', 'Stamped cooling louvers and fine perforations', 'Fast setup for 1 prototype or large recurring batches'],
        },
        {
          code: 'TECH-02',
          tag: 'SHEET CUTTING',
          title: 'Plasma Cutting & Hydraulic Shearing',
          body: 'We shear straight blanks cleanly on our hydraulic guillotine and plasma-cut heavier steel plates, brackets, and flanges to contour.',
          highlights: ['Clean burr-free straight sheet cutting', 'Contour plasma cutting for thicker steel parts', 'Efficient sheet nesting to keep waste low'],
        },
        {
          code: 'TECH-03',
          tag: 'BENDING',
          title: 'Press-Brake Sheet Bending',
          body: 'We bend sheet parts on press brakes with steady angles for boiler housings, recessed frames, 2000 mm KDS ducts, and electrical cabinets.',
          highlights: ['Accurate angles and dimensions for easy assembly', 'Profile and panel bending up to 2000 mm long', 'Works across DC03/DC04 steel, AISI 304 stainless, and aluminum'],
        },
        {
          code: 'TECH-04',
          tag: 'WELDING',
          title: 'Laser Welding & Spot Welding',
          body: 'We laser-weld thin sheet and AISI 304 stainless with low heat input so panels stay flat and seams stay neat. We also do spot welding for wire baskets and brackets.',
          highlights: ['Clean laser seams on stainless and thin sheet steel', 'Mirror polishing on AISI 304 (Č.4580) stainless steel', 'Strong spot-welded wire baskets, stiffeners, and frames'],
        },
        {
          code: 'TECH-05',
          tag: 'SPRINGS & WIRE',
          title: 'Spring Coiling & Heavy Wire Bending (0.2–12 mm)',
          body: 'We coil compression, extension, and torsion springs on AutoData-controlled machines to DIN 17223 / 17224 / 17225, and bend wire up to Ø 12 mm from a drawing or sample.',
          highlights: ['Wire diameters from Ø 0.2 mm to Ø 12.0 mm', 'Patented carbon spring wire and stainless Cr-Ni wire', 'Delivered with QC reports and material certificates'],
        },
        {
          code: 'TECH-06',
          tag: 'POWDER COATING',
          title: 'Electrostatic Powder Coating in Oven',
          body: 'Our own Plastamen powder-coating line and curing oven cover the RAL Classic color chart. You can also bring in parts solely for powder coating.',
          highlights: ['5 finishes: matte, semi-gloss, gloss, fine, and coarse texture', 'Resists scratches, heat, and rust', 'Even coverage across cabinets, boxes, and wire parts'],
        },
      ],
      sec2Index: 'RAL POWDER COATING',
      sec2Heading: 'Pick a RAL shade and surface texture',
      sec2Lead:
        'Choose a RAL color and finish to see how it looks on sheet steel. We apply powder electrostatically and bake it in our curing oven. Send your choice straight to the quote form with one click.',
      ral: {
        panelBadge: 'FOLDED STEEL SAMPLE · OVEN CURED',
        selectedShade: 'Selected RAL Shade',
        finishLabel: 'Texture & Gloss',
        applicationLabel: 'Common uses',
        transferBtn: 'Use This Color in Quote Form',
        disclaimer:
          'Screen colors are only a rough guide since monitors vary. We always confirm the exact shade against a physical RAL Classic fan deck or test plate before coating.',
      },
      sec3Index: 'MATERIALS WE WORK WITH',
      sec3Heading: 'Materials Cross-Reference (JUS / DIN and Current EN Standards)',
      sec3Lead:
        'If you are working from older workshop drawings using JUS or DIN grades, here are the exact EN/ISO equivalents we stock and process.',
      materialTableHeaders: {
        oldStd: 'JUS / DIN Grade',
        enStd: 'Current EN / ISO Standard',
        numGrade: 'Grade / Class',
        application: 'Where we use this material',
      },
      materialRows: [
        {
          oldStd: 'Č.0147 (JUS)',
          enStd: 'DC03 (EN 10130)',
          numGrade: '1.0347',
          desc: 'Cold-rolled steel sheet for bending, boiler and electronics housings, electrical and KDS cabinets, floodlights, and 120 L eco-bins (0.8–3.0 mm).',
        },
        {
          oldStd: 'Č.0148 (JUS)',
          enStd: 'DC04 (EN 10130)',
          numGrade: '1.0338',
          desc: 'Deep-drawing cold-rolled sheet used for one-piece weld-free drawn boxes (0.6–0.8 mm) and stamped parts.',
        },
        {
          oldStd: 'Č.4580 (JUS)',
          enStd: 'X5CrNi18-10 (EN 10088)',
          numGrade: '1.4301 / AISI 304',
          desc: 'Stainless steel sheet for lecterns, weighing pans, custom terminal cabinets, and outdoor parts (mirror polish available).',
        },
        {
          oldStd: 'Aluminum Sheet',
          enStd: 'EN AW (Al 99.5 / AlMg)',
          numGrade: '2.0 mm / 3.0 mm',
          desc: 'Brushed or coated front plates for 19" rack and desktop electronic boxes (DP, PS, AL, 9000, RI, HTF) and Ø 115 mm floodlight rings.',
        },
        {
          oldStd: 'DIN 17223',
          enStd: 'EN 10270-1 (SH / DH)',
          numGrade: 'Carbon Spring Steel',
          desc: 'Patented cold-drawn spring wire (Ø 0.2–12 mm) for compression, extension, and torsion springs.',
        },
        {
          oldStd: 'DIN 17224',
          enStd: 'EN 10270-3 / ISO 6931-1',
          numGrade: '1.4310 (Cr-Ni)',
          desc: 'Stainless Cr-Ni spring wire for humid, food-grade, chemical, and outdoor environments.',
        },
        {
          oldStd: 'DIN 17225',
          enStd: 'EN 10270-2',
          numGrade: 'Alloy Spring Steel',
          desc: 'Heat-treated alloy spring steels built for heavier loads and higher working temperatures.',
        },
      ],
      sec4Index: 'TALK TO THE SHOP',
      sec4Heading: 'Custom dimensions, a small test batch, or adapting an existing part?',
      sec4Body:
        'We do not turn down non-standard requests. Send a drawing, sketch, or sample and we will plan the build directly with our shop.',
      sec4Cta: 'Send Inquiry or Drawing',
    },
    about: {
      pageBadge: 'AKUSTIKA OB · OVČAR BANJA',
      heading: 'Four decades of hands-on metalwork in Ovčar Banja',
      lead: 'We opened on June 1, 1986 making metal enclosures for audio gear and electronics. Today we handle both serial production for established companies and custom one-off parts for anyone who needs something built right.',
      sec1Index: 'TIMELINE (1986–2026)',
      sec1Heading: 'Key milestones, patents, and awards',
      timeline: [
        {
          year: '1986',
          tag: 'JUNE 1, 1986 · OVČAR BANJA',
          title: 'Workshop founded in Ovčar Banja',
          body: 'We started on June 1, 1986 fabricating metal enclosures for electronics and audio amplifiers. Those early audio housings gave the workshop its name, Akustika.',
        },
        {
          year: '2003',
          tag: 'UTILITY PATENT MP-026/03',
          title: 'Patented metal KDS cable duct system',
          body: 'On March 21, 2003 we registered Utility Patent MP-026/03 for our 50×60×2000 mm metal KDS cable duct profile with L, T, and cross fittings plus plastic-channel adapters.',
        },
        {
          year: '2008',
          tag: 'BELGRADE TECH FAIR & SEE GAMING EXPO',
          title: 'Exhibitions at Belgrade trade fairs',
          body: 'We exhibited at the Belgrade International Technical Fair (May 12–16, 2008) and the 3rd SEE Gaming Expo Belgrade, showing mirror-polished stainless and coated steel cabinets with registered industrial design protection.',
        },
        {
          year: '2010',
          tag: 'STEP INTO THE FUTURE · P-2010/0435',
          title: '54th Belgrade Technical Fair Award & patent filing',
          body: 'Awarded the "Step into the Future" special prize at the 54th Belgrade Technical Fair in the INTEGRA category (judged by six professors from the University of Belgrade) for a universal vending machine, alongside patent application P-2010/0435 (Oct 6, 2010, GIS 2012/2, IPC G 07 F 11/42, B 65 D 83/00).',
        },
        {
          year: 'TESTED',
          tag: 'CERT. 162/4 · AUTODATA · PLASTAMEN',
          title: 'Shop upgrades and university load testing',
          body: 'The Faculty of Technical Sciences in Čačak issued Certificate 162/4 confirming a 270 kg per wheel load rating on our container casters. We added automated spring coiling (AutoData) and our own Plastamen powder-coating line.',
        },
        {
          year: 'TODAY',
          tag: '1 PIECE TO LARGE BATCHES',
          title: 'Custom one-offs and serial production',
          body: 'Today our shop in Ovčar Banja builds boiler and electronics housings, electrical and KDS cabinets, DIN springs, and powder-coated sheet-metal parts for both large manufacturers and individual custom orders.',
        },
      ],
      sec2Index: 'WHO WE WORK WITH',
      sec2Heading: 'Built for factory runs and individual custom orders alike',
      sec2Lead:
        'We supply manufacturers of electric boilers, power electronics, measurement gear, telecom networks, and municipal equipment, while also helping engineers and workshops who need a single custom piece or prototype.',
      partnersNote:
        'Your CAD files, sketches, and tooling stay strictly confidential. We never publish client names or logos without direct permission.',
      sec3Index: 'FIND US',
      sec3Heading: 'Workshop in Ovčar Banja, Čačak',
      sec3Lead:
        'Our shop is in Ovčar Banja, right off the Čačak–Užice main road. Feel free to stop by with a drawing or sample part during working hours.',
      openMapsBtn: 'Open Location in Google Maps',
    },
    contact: {
      pageBadge: 'DIRECT CONTACT',
      heading: 'Contact',
      lead: 'Call us, send an email, or visit our workshop in Ovčar Banja during working hours. We discuss everything directly.',
      phoneCardTitle: 'Phone / Viber / WhatsApp',
      phoneCallBtn: 'Call Now',
      emailCardTitle: 'Email Address',
      copyEmailBtn: 'Copy email',
      copiedEmailLabel: 'Copied',
      sendEmailBtn: 'Send Email',
      plantCardTitle: 'Workshop Address',
      quickFormBadge: 'QUICK MESSAGE',
      quickFormTitle: 'Quick message',
      quickFormLead: 'To attach CAD files, PDFs, or a photo of a sketch, use the quote form.',
      quickFormAdvancedLink: 'Go to the quote form with file upload →',
      nameCompanyLabel: 'Your Name or Company',
      nameCompanyPlaceholder: 'e.g. Your name or company name',
      contactBackLabel: 'Phone or Email for Reply',
      contactBackPlaceholder: 'e.g. +381 64 123 4567 or you@domain.com',
      messageLabel: 'What do you need made?',
      messagePlaceholder: 'Tell us briefly what you need, rough dimensions, how many pieces, and your timeline...',
      sendQuickBtn: 'Send Message',
      sendingQuick: 'Sending...',
      quickSuccessTitle: 'Message Sent',
      quickSuccessBody: 'Thanks for reaching out. We will get back to you promptly during working hours.',
      mapSectionBadge: 'WORKSHOP ADDRESS',
      mapSectionTitle: 'Ovčar Banja, 32242 Čačak, Serbia',
      openMapsBtn: 'Open Location in Google Maps',
    },
    rfq: {
      pageBadge: 'QUOTE REQUEST • ATTACHMENTS UP TO 20 MB',
      heading: 'Request a Quote',
      lead: 'Tell us briefly what you need, attach a drawing or photo of a sketch if you have one, and we will get back to you quickly with a price and lead time.',
      steps: ['1. What you need', '2. Drawing or sketch', '3. Your contact'],
      step1Title: 'Part or Product Details',
      prefilledProductBadge: 'Selected from catalog:',
      clearProductBtn: 'Clear',
      requestTypeLegend: 'What can we make for you?',
      requestTypes: [
        { id: 'serijska-oem', label: 'Custom / Serial OEM Parts', desc: 'Boiler and electronics housings, frames, and parts to your specs' },
        { id: 'usluzna-cnc', label: 'Sheet Metal Work', desc: 'Cutting, Trumpf CNC punching, bending, welding, and powder coating' },
        { id: 'katalog-proizvod', label: 'Catalog Product', desc: 'Enclosures, cabinets, 270 kg casters, eco-bins, holders, and counters' },
        { id: 'opruge-zica', label: 'Springs & Wire Parts', desc: 'Coiled springs Ø 0.2–12 mm (DIN 17223/24/25), bent wire, baskets, and hooks' },
      ],
      materialLabel: 'Material',
      thicknessLabel: 'Sheet Thickness or Wire Diameter',
      thicknessHint: 'e.g. 1.2 mm steel, 3 mm aluminum, Ø 3 mm wire (rough estimate is fine)',
      quantityLabel: 'How many pieces do you need?',
      quantityHint: 'Pick an option below or type the exact count.',
      quantityPresets: [
        '1 pc / prototype',
        'Small batch (2–50 pcs)',
        'Larger batch (50+ pcs)',
      ],
      quantityPlaceholder: 'e.g. 1 piece, 15 pcs, or 200 pcs/month',
      ralLabel: 'RAL Powder Coat Color (Optional)',
      finishLabel: 'Surface Texture',
      notesLabel: 'Dimensions, Details, or Notes',
      notesHint: 'Share outer sizes, cutout positions, deadlines, or anything else we should know.',
      step2Title: 'Attach a Drawing, PDF, or Photo of a Sketch (Optional)',
      sketchNote:
        'No CAD drawing? Feel free to attach a photo of a paper sketch or call us at +381 65 55 38 498.',
      privacyNoticeTitle: 'Your files stay private',
      privacyNoticeBody:
        'Previews for .dxf, .step, .stp, and .stl files run locally inside your browser before sending, never on external servers.',
      dropzoneTitle: 'Drag and drop files here or click to browse',
      dropzoneFormats: 'Accepted files: .dxf, .dwg, .step, .stp, .stl, .pdf, .jpg, .png, .webp, .zip (up to 20 MB total)',
      chooseFilesButton: 'Choose Files',
      testSampleDxf: 'Try sample 2D .DXF',
      testSampleStl: 'Try sample 3D .STL',
      attachedFiles: 'Attached Files',
      removeFile: 'Remove file',
      previewButton: 'Preview CAD',
      cadLoading: 'Loading local preview...',
      cadUnsupported: 'File is ready to send with your request (interactive preview supports .dxf, .step, .stp, and .stl).',
      cadControlsHint: 'Drag to rotate or pan, scroll wheel to zoom. Processed locally on your device.',
      cadError: 'Browser preview could not open this file, but it will still be sent with your inquiry.',
      step3Title: 'Where should we send your quote?',
      companyLabel: 'Company Name (Optional, leave blank for individual orders)',
      contactNameLabel: 'Your Name',
      emailLabel: 'Your Email',
      emailHint: 'e.g. you@domain.com',
      phoneLabel: 'Phone (Call / Viber / WhatsApp)',
      phoneHint: 'e.g. +381 65 55 38 498',
      summaryTitle: 'Quick Summary',
      nextStep: 'Next',
      prevStep: 'Back',
      submitButton: 'Send Quote Request',
      submitting: 'Sending...',
      successTitle: 'Request sent, we will get back to you soon',
      successReference: 'Reference ID',
      demoModeBadge: 'Demo Mode (RESEND_API_KEY not configured locally)',
      demoModeDetail:
        'The form checked all details and attachments. Configure RESEND_API_KEY and TURNSTILE keys in Cloudflare production to send live emails to akustikaob@mts.rs.',
      newInquiryButton: 'Send Another Request',
      errors: {
        nameRequired: 'Please enter your name so we know who to reply to.',
        emailInvalid: 'Please check that your email address is valid.',
        phoneRequired: 'Please add a phone number in case we need to double-check a dimension.',
        thicknessRequired: 'Please enter sheet thickness or wire diameter (or write "to be confirmed").',
        quantityRequired: 'Please pick a range or type how many pieces you need.',
        fileTooLarge: 'Attached files together exceed the 20 MB limit.',
        serverFailed: 'Could not send right now. Please call +381 65 55 38 498 or email akustikaob@mts.rs.',
      },
    },
    footer: {
      brandSummary:
        'Custom metal products, springs, and sheet-metal work in Ovčar Banja since 1986. From a single piece to large production runs.',
      colNavTitle: 'Navigation',
      colProgramTitle: 'Product Program',
      colContactTitle: 'Direct Contact',
      programLinks: [
        { slug: 'oem-kotlovi', label: 'Boilers & Heating' },
        { slug: 'kucista-elektronika', label: 'Electronics Enclosures' },
        { slug: 'ormari-kds-rek', label: 'Electrical, KDS & Shop Cabinets' },
        { slug: 'opruge-zica', label: 'Springs & Wire Products' },
        { slug: 'cnc-obrada-usluge', label: 'Custom Sheet Metal Work' },
        { slug: 'specijalna-oprema', label: 'Specialty & Municipal Gear' },
      ],
      callBtn: 'Call',
      viberBtn: 'Viber',
      whatsappBtn: 'WhatsApp',
      copyright: '© 1986–2026 Akustika OB, Ovčar Banja',
    },
    stickyContact: {
      ariaLabel: 'Quick contact',
      call: 'Call',
      viber: 'Viber',
      whatsapp: 'WhatsApp',
    },
    notFound: {
      title: 'Page Not Found (404)',
      body: 'This page has moved or no longer exists.',
      backHome: 'Back to Home',
      openCatalog: 'Browse Product Catalog',
    },
  },
} as const;
