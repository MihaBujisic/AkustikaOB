import type { Locale } from '@/config/site';

export interface FaqItem {
  question: string;
  answer: string;
}

export const PRODUCTION_FAQ: Record<Locale, { heading: string; lead: string; items: FaqItem[] }> = {
  sr: {
    heading: 'Česta pitanja o izradi',
    lead: 'Kratki odgovori na najčešća pitanja oko količina, crteža, mera, plastificiranja i isporuke.',
    items: [
      {
        question: 'Da li radite samo velike serije ili mogu da poručim i jedan komad?',
        answer:
          'Radimo sve od jednog komada i probnog prototipa pa do velikih ponavljajućih serija. Nema minimalne količine za porudžbinu.',
      },
      {
        question: 'Koje fajlove prihvatate i šta ako nemam CAD crtež?',
        answer:
          'Prihvatamo .DXF, .DWG, .STEP, .STP, .STL, .PDF, .ZIP i slike do 20 MB preko forme za upit. Ako nemate gotov crtež, dovoljna je ručna skica sa merama ili stari deo kao fizički uzorak.',
      },
      {
        question: 'Koje su maksimalne dužine savijanja lima i prečnici žice za opruge?',
        answer:
          'Na apkant presi savijamo lim dužine do 2000 mm (hladno valjani čelik DC03/DC04, prohrom AISI 304 i aluminijum debljine 0,6-4,0 mm). Spiralne opruge navijamo od žice prečnika Ø 0,2-12 mm po standardima DIN 17223, 17224 i 17225.',
      },
      {
        question: 'Da li radite plastificiranje u pogonu i koje završnice nudite?',
        answer:
          'Da. U pogonu radimo elektrostatičko plastificiranje u prahu sa pečenjem u komori po RAL Classic karti, u završnicama mat, polusjaj, sjaj, fina i gruba struktura.',
      },
      {
        question: 'Kako se preuzimaju gotovi delovi i da li šaljete kurirskom službom?',
        answer:
          'Gotove delove možete preuzeti lično u našem pogonu u Ovčar Banji (neposredno uz magistralni put Čačak-Užice) u radno vreme, ili ih šaljemo kurirskom službom na adresu širom Srbije.',
      },
    ],
  },
  en: {
    heading: 'Frequently asked questions',
    lead: 'Straight answers on order volumes, drawing formats, limits, powder coating, and delivery.',
    items: [
      {
        question: 'Do you only take large production runs, or can I order a single piece?',
        answer:
          'We produce everything from a single custom part or prototype up to large recurring batches, with no strict minimum order quantity.',
      },
      {
        question: 'Which drawing formats do you accept, and what if I do not have a CAD file?',
        answer:
          'We accept .DXF, .DWG, .STEP, .STP, .STL, .PDF, .ZIP, and photos up to 20 MB through our quote form. A clear hand sketch with key dimensions or a physical sample part also works.',
      },
      {
        question: 'What are your sheet bending limits and spring wire diameters?',
        answer:
          'Our press brake bends sheet lengths up to 2000 mm across DC03/DC04 steel, AISI 304 stainless steel, and aluminum (0.6-4.0 mm thick). Helical springs are coiled from Ø 0.2-12 mm wire to DIN 17223, 17224, and 17225.',
      },
      {
        question: 'Do you handle powder coating in-house, and what finishes are available?',
        answer:
          'Yes. We perform electrostatic powder coating cured in our oven to the RAL Classic chart in matte, semi-gloss, gloss, fine texture, and coarse texture finishes.',
      },
      {
        question: 'How are finished parts delivered or picked up?',
        answer:
          'You can pick up orders directly at our workshop in Ovčar Banja (right off the Čačak-Užice main road) during working hours, or we ship via courier across Serbia and arrange freight across Europe.',
      },
    ],
  },
};

export function buildFaqSchema(locale: Locale): Record<string, unknown> {
  return {
    '@type': 'FAQPage',
    mainEntity: PRODUCTION_FAQ[locale].items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}
