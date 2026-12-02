import * as React from 'react';
import gsap from 'gsap';
import {
  Search,
  X,
  ArrowRight,
  ZoomIn,
  Phone,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { SITE_CONFIG, type Locale } from '@/config/site';
import { UI_TEXT, getRoutes } from '@/i18n/translations';
import { cn } from '@/lib/utils';

export interface CatalogCategoryTab {
  slug: string;
  code: string;
  navLabel: string;
  title: string;
  count: number;
}

export interface CatalogItemData {
  id: string;
  order: number;
  categorySlug: string;
  code: string;
  image: string;
  schematicImage?: string;
  galleryImages?: string[];
  chipSr: string;
  chipEn: string;
  nameSr: string;
  nameEn: string;
  shortSr: string;
  shortEn: string;
  summarySr: string;
  summaryEn: string;
  materialSr: string;
  materialEn: string;
  dimensionsSr: string;
  dimensionsEn: string;
  surfaceFinishSr: string;
  surfaceFinishEn: string;
  standardSr: string;
  standardEn: string;
  variantsSr: string[];
  variantsEn: string[];
  specTableRows?: Array<{
    model: string;
    specSr: string;
    specEn: string;
  }>;
  rfqType: 'serijska-oem' | 'usluzna-cnc' | 'katalog-proizvod' | 'opruge-zica';
  rfqMaterial: string;
  searchKeywords: string[];
}

interface CatalogExplorerProps {
  locale: Locale;
  categories: CatalogCategoryTab[];
  items: CatalogItemData[];
}

export default function CatalogExplorer({ locale, categories, items }: CatalogExplorerProps) {
  const t = UI_TEXT[locale].catalog;
  const routes = getRoutes(locale);

  const [activeCategory, setActiveCategory] = React.useState<string>('all');
  const [query, setQuery] = React.useState<string>('');
  const [pagefindBoostUrls, setPagefindBoostUrls] = React.useState<Set<string> | null>(null);
  const [selectedItem, setSelectedItem] = React.useState<CatalogItemData | null>(null);
  const [activeSlideIdx, setActiveSlideIdx] = React.useState<number>(0);
  const [lightboxIdx, setLightboxIdx] = React.useState<number | null>(null);
  const [lightboxShown, setLightboxShown] = React.useState<boolean>(false);

  const closeBtnRef = React.useRef<HTMLButtonElement | null>(null);
  const triggerBtnRef = React.useRef<HTMLButtonElement | null>(null);
  const lightboxCloseRef = React.useRef<HTMLButtonElement | null>(null);
  const modalBodyRef = React.useRef<HTMLDivElement | null>(null);
  const gridRef = React.useRef<HTMLDivElement | null>(null);
  const didFilterInteractRef = React.useRef<boolean>(false);
  const pagefindRef = React.useRef<any>(null);
  const lightboxIdxRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    lightboxIdxRef.current = lightboxIdx;
  }, [lightboxIdx]);

  // Hydrate initial ?kat=, ?q=, ?detalj= from URL query parameters
  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const kat = params.get('kat');
    if (kat && categories.some((c) => c.slug === kat)) {
      setActiveCategory(kat);
    }
    const q = params.get('q');
    if (q) setQuery(q);
    const openId = params.get('detalj') || params.get('item');
    if (openId) {
      const match = items.find(
        (it) => it.id === openId || it.code.toLowerCase() === openId.toLowerCase(),
      );
      if (match) {
        setSelectedItem(match);
      }
    }
  }, [categories, items]);

  // Lazy-connect Pagefind static WASM search index when user types
  React.useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setPagefindBoostUrls(null);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        if (!pagefindRef.current) {
          const pfPath = '/pagefind/pagefind.js';
          pagefindRef.current = await import(/* @vite-ignore */ pfPath);
          await pagefindRef.current.init?.();
        }
        const res = await pagefindRef.current.search(trimmed);
        if (cancelled || !res?.results) return;
        const top = await Promise.all(res.results.slice(0, 12).map((r: any) => r.data()));
        const urls = new Set<string>(top.map((d: any) => String(d?.url || '')));
        if (!cancelled) setPagefindBoostUrls(urls);
      } catch {
        // Fallback to instant client-side catalog search when running in dev before build
      }
    }, 140);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  // Lock background page scroll cleanly while Modal is open (native touch scroll inside Modal untouched)
  React.useEffect(() => {
    if (!selectedItem) return;

    setActiveSlideIdx(0);
    setLightboxIdx(null);
    setLightboxShown(false);

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;

    window.__lenis?.stop();
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    window.requestAnimationFrame(() => {
      if (modalBodyRef.current) modalBodyRef.current.scrollTop = 0;
      closeBtnRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      if (lightboxIdxRef.current !== null) {
        setLightboxShown(false);
        setLightboxIdx(null);
        return;
      }
      setSelectedItem(null);
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      window.__lenis?.start();
      triggerBtnRef.current?.focus({ preventScroll: true });
      triggerBtnRef.current = null;
    };
  }, [selectedItem]);

  // Smooth 120ms opacity fade-in when Lightbox mounts + focus close button
  React.useEffect(() => {
    if (lightboxIdx === null) {
      setLightboxShown(false);
      return;
    }
    const raf = window.requestAnimationFrame(() => {
      setLightboxShown(true);
      lightboxCloseRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [lightboxIdx]);

  const handleCloseModal = React.useCallback(() => {
    setLightboxShown(false);
    setLightboxIdx(null);
    setSelectedItem(null);
  }, []);

  const openLightbox = React.useCallback((index: number) => {
    setLightboxShown(false);
    setLightboxIdx(index);
  }, []);

  const closeLightbox = React.useCallback(() => {
    setLightboxShown(false);
    setLightboxIdx(null);
  }, []);

  const handleCategorySwitch = (slug: string) => {
    if (slug === activeCategory) return;
    didFilterInteractRef.current = true;
    setActiveCategory(slug);

    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (slug === 'all') {
        url.searchParams.delete('kat');
      } else {
        url.searchParams.set('kat', slug);
      }
      window.history.replaceState({}, '', url.toString());
    }
  };

  // Fluid GSAP stagger transition when switching catalog categories (180ms, y: 14 -> 0, opacity: 0 -> 1)
  React.useEffect(() => {
    if (!didFilterInteractRef.current || !gridRef.current) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const cards = gridRef.current.querySelectorAll<HTMLElement>('[data-catalog-card]');
    if (!cards.length) return;
    gsap.killTweensOf(cards);
    gsap.fromTo(
      cards,
      { y: 14, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.18,
        stagger: { amount: 0.14, from: 'start' },
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        overwrite: 'auto',
      },
    );
  }, [activeCategory]);

  const filteredItems = React.useMemo(() => {
    const normQ = query
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    return items.filter((item) => {
      if (activeCategory !== 'all' && item.categorySlug !== activeCategory) {
        return false;
      }
      if (!normQ) return true;

      const haystack = [
        item.code,
        item.nameSr,
        item.nameEn,
        item.chipSr,
        item.chipEn,
        item.shortSr,
        item.shortEn,
        item.materialSr,
        item.materialEn,
        item.standardSr,
        item.standardEn,
        ...item.variantsSr,
        ...item.variantsEn,
        ...item.searchKeywords,
      ]
        .join(' ')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

      if (haystack.includes(normQ)) return true;

      if (pagefindBoostUrls && pagefindBoostUrls.size > 0) {
        for (const u of pagefindBoostUrls) {
          if (u.includes(item.categorySlug)) return true;
        }
      }
      return false;
    });
  }, [items, activeCategory, query, pagefindBoostUrls]);

  const modalSlides = React.useMemo(() => {
    if (!selectedItem) return [];
    const slides: Array<{ src: string; label: string }> = [
      {
        src: selectedItem.image,
        label: locale === 'sr' ? 'Slika' : 'Image',
      },
    ];
    if (selectedItem.schematicImage && selectedItem.schematicImage !== selectedItem.image) {
      slides.push({
        src: selectedItem.schematicImage,
        label: locale === 'sr' ? 'Tehnička šema' : 'Technical drawing',
      });
    }
    if (selectedItem.galleryImages) {
      let archiveNum = 0;
      selectedItem.galleryImages.forEach((g) => {
        if (!slides.some((s) => s.src === g)) {
          archiveNum += 1;
          slides.push({
            src: g,
            label: locale === 'sr' ? `Arhivski prikaz ${archiveNum}` : `Archive photo ${archiveNum}`,
          });
        }
      });
    }
    return slides;
  }, [selectedItem, locale]);

  const buildRfqHref = (item: CatalogItemData) => {
    const title = locale === 'sr' ? item.nameSr : item.nameEn;
    const url = new URL(routes.rfq, 'https://akustikaob.com');
    url.searchParams.set('proizvod', `${item.code}: ${title}`);
    url.searchParams.set('type', item.rfqType);
    url.searchParams.set('material', item.rfqMaterial);
    return `${url.pathname}${url.search}`;
  };

  return (
    <div>
      {/* CONTROL BAR: Neutral Dark Gray (#1C1C20) Stacked Search + Category Dropdown on Left, Counter on Right */}
      <div className="bg-[#1C1C20] border-b-2 border-[#3E3E48] py-5">
        <div className="max-w-[84rem] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Search + Category Dropdown Stacked Proportionally at Equal Width */}
            <div className="w-full max-w-md space-y-2.5">
              <div className="relative w-full">
                <Search
                  className="size-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  aria-label={t.searchPlaceholder}
                  className="w-full min-h-[44px] pl-10 pr-20 py-2 rounded-lg bg-[#141418] border border-[#3E3E48] hover:border-[#787885] focus:border-[#8E8E9B] focus:outline-none text-sm text-[#F4F4F5] placeholder:text-[#A1A1AA]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded bg-[#27272C] hover:bg-[#3F3F46] text-xs font-semibold text-white cursor-pointer"
                  >
                    {t.clearSearch}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3 w-full">
                <label
                  htmlFor="catalog-category"
                  className="text-sm font-display font-semibold text-[#E4E4E7] shrink-0"
                >
                  {locale === 'sr' ? 'Kategorija' : 'Category'}
                </label>
                <select
                  id="catalog-category"
                  value={activeCategory}
                  onChange={(e) => handleCategorySwitch(e.target.value)}
                  className="flex-1 min-w-0 min-h-[44px] rounded-lg bg-[#141418] border border-[#454550] hover:border-[#787885] focus:border-[#8E8E9B] focus:outline-none px-3.5 py-2 text-sm text-[#F4F4F5] cursor-pointer"
                >
                  <option value="all">{t.allFilter}</option>
                  {categories.map((cat) => (
                    <option key={cat.slug} value={cat.slug}>
                      {cat.navLabel}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Clear Counter Vertically Aligned with Left Filter Stack */}
            <div className="flex items-center gap-2.5 text-sm text-[#D4D4D8] font-medium shrink-0">
              <span>{t.shownCountLabel}</span>
              <span className="tech-code px-2.5 py-1 rounded bg-[#141418] border border-[#3E3E48] text-white font-semibold text-xs">
                {filteredItems.length} / {items.length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN GALLERY: Neutral Dark Graphite (#121215), Sharp Border-Trace Cards (#1C1C20) */}
      <div className="bg-[#121215] py-14 lg:py-20">
        <div className="max-w-[84rem] mx-auto px-4 sm:px-6 lg:px-8">
          {filteredItems.length === 0 ? (
            <div className="bg-[#1C1C20] border-[1.5px] border-[#3E3E48] rounded-xl p-12 text-center max-w-xl mx-auto space-y-4">
              <p className="text-base text-[#E4E4E7] font-medium">{t.emptyState}</p>
              <button
                type="button"
                onClick={() => {
                  didFilterInteractRef.current = true;
                  setActiveCategory('all');
                  setQuery('');
                }}
                className="ak-btn-primary w-full sm:w-auto justify-center cursor-pointer"
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                <span>{t.resetBtn}</span>
              </button>
            </div>
          ) : (
            <div
              ref={gridRef}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7"
            >
              {filteredItems.map((item) => {
                const title = locale === 'sr' ? item.nameSr : item.nameEn;
                const chip = locale === 'sr' ? item.chipSr : item.chipEn;
                return (
                  <article
                    key={item.id}
                    data-catalog-card
                    className="group ak-catalog-card flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        triggerBtnRef.current = e.currentTarget;
                        setSelectedItem(item);
                      }}
                      className="text-left flex-1 flex flex-col p-3.5 cursor-pointer focus-visible:outline-2"
                    >
                      {/* Light Studio Plate Around Uncropped Product Image + Product Code Top-Right Only */}
                      <div className="ak-card-media relative aspect-[16/10] w-full bg-[#F3F3F5] border border-[#C2C2CC] rounded-lg p-4 flex items-center justify-center overflow-hidden">
                        <img
                          src={item.image}
                          alt={title}
                          width={800}
                          height={500}
                          loading="lazy"
                          decoding="async"
                          className="max-w-full max-h-full object-contain block"
                        />
                        <span className="absolute top-2.5 right-2.5 tech-code text-xs font-semibold px-2 py-0.5 rounded bg-[#121215]/92 text-[#E4E4E7] border border-[#3E3E48]">
                          {item.code}
                        </span>
                      </div>

                      {/* Scannable Card Body: Bold Title + 1-Line Context + Clean Bottom Link Row */}
                      <div className="px-1.5 pt-4 pb-1 flex-1 flex flex-col justify-between gap-3">
                        <div className="space-y-1.5">
                          <h2 className="font-display text-lg font-bold text-white leading-snug line-clamp-2">
                            {title}
                          </h2>
                          <p className="text-xs sm:text-sm text-[#A1A1AA] line-clamp-1">
                            {chip}
                          </p>
                        </div>

                        <span className="mt-1 pt-3 border-t border-[#2E2E36] flex w-full items-center justify-between text-sm font-display font-semibold text-[#D4D4D8] group-hover:text-white transition-colors">
                          <span>{t.cardDetailsBtn}</span>
                          <ArrowRight
                            className="size-4 text-[#A1A1AA] group-hover:text-white shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* CENTERED 2-COLUMN SPECIFICATION MODAL (Dark Matte #141418, ESC / Backdrop Close, Clean Mobile Scroll) */}
      {selectedItem && (
        <>
          <div
            aria-hidden="true"
            onClick={() => {
              if (lightboxIdx === null) handleCloseModal();
            }}
            className="ak-modal-scrim fixed inset-0 z-[99] bg-[#09090B]/75 backdrop-blur-xs"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ak-product-modal-title"
            onWheel={(e) => e.stopPropagation()}
            className="ak-catalog-modal fixed inset-0 m-auto z-[100] flex h-fit max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-5xl flex-col overflow-hidden rounded-2xl bg-[#141418] border-[1.5px] border-[#3E3E48] text-[#F4F4F5] shadow-2xl"
          >
            {/* Modal Header: Small Code + Bold White Product Title + Close X */}
            <div className="shrink-0 px-5 py-4 sm:px-8 sm:py-5 border-b border-[#2E2E36] flex items-start justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <p className="tech-code text-xs font-semibold tracking-wider text-[#A1A1AA]">
                  {selectedItem.code}
                </p>
                <h2
                  id="ak-product-modal-title"
                  className="font-display text-xl sm:text-2xl font-bold text-white leading-snug"
                >
                  {locale === 'sr' ? selectedItem.nameSr : selectedItem.nameEn}
                </h2>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={handleCloseModal}
                aria-label={t.drawer.close}
                className="inline-flex items-center justify-center size-11 rounded-full bg-[#1C1C20] border border-[#454550] text-[#F4F4F5] hover:border-[#8E8E9B] hover:bg-[#242429] shrink-0 transition-colors cursor-pointer"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div
              ref={modalBodyRef}
              data-lenis-prevent
              onWheel={(e) => e.stopPropagation()}
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y px-5 py-5 sm:px-8 sm:py-6 pb-8"
            >
              {/* 2-Column Content Layout */}
              <div className="grid grid-cols-1 md:grid-cols-[1.05fr_1fr] gap-6 lg:gap-8 items-start">
                {/* Left Column: Image Tabs + Light Neutral Plate + Zoom Trigger */}
                <div className="min-w-0 space-y-3">
                  {modalSlides.length > 1 && (
                    <div
                      role="group"
                      aria-label={locale === 'sr' ? 'Izbor slike' : 'Image selection'}
                      className="flex flex-wrap gap-2"
                    >
                      {modalSlides.map((slide, idx) => (
                        <button
                          key={slide.src}
                          type="button"
                          aria-pressed={idx === activeSlideIdx}
                          onClick={() => setActiveSlideIdx(idx)}
                          className={cn(
                            'px-3 py-1.5 rounded-md text-xs font-display font-semibold border transition-colors cursor-pointer',
                            idx === activeSlideIdx
                              ? 'bg-[#E4E4E7] text-[#111113] border-[#E4E4E7]'
                              : 'bg-[#1C1C20] text-[#D4D4D8] border-[#3E3E48] hover:border-[#8E8E9B] hover:text-white',
                          )}
                        >
                          {slide.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {modalSlides[activeSlideIdx] && (
                    <button
                      type="button"
                      onClick={() => openLightbox(activeSlideIdx)}
                      aria-label={t.drawer.zoomHint}
                      className="group relative block w-full rounded-xl bg-[#F3F3F5] border border-[#3E3E48] p-4 overflow-hidden cursor-zoom-in"
                    >
                      <div className="w-full aspect-[16/10] flex items-center justify-center">
                        <img
                          key={modalSlides[activeSlideIdx].src}
                          src={modalSlides[activeSlideIdx].src}
                          alt={`${locale === 'sr' ? selectedItem.nameSr : selectedItem.nameEn}, ${modalSlides[activeSlideIdx].label}`}
                          width={1120}
                          height={700}
                          className="max-w-full max-h-full object-contain block"
                        />
                      </div>
                      <span
                        className="absolute bottom-3 right-3 size-9 rounded-full bg-[#141418]/90 border border-white/20 text-white group-hover:bg-[#1B2475] group-hover:border-[#1B2475] inline-flex items-center justify-center transition-colors"
                        aria-hidden="true"
                      >
                        <ZoomIn className="size-4" />
                      </span>
                    </button>
                  )}
                </div>

                {/* Right Column: Short Description + Vertical Stacked Key Specs */}
                <div className="min-w-0">
                  <p className="text-sm sm:text-base text-[#D4D4D8] leading-relaxed mb-5">
                    {locale === 'sr' ? selectedItem.shortSr : selectedItem.shortEn}
                  </p>

                  <h3 className="font-display text-base font-bold text-white mb-2">
                    {t.drawer.specsTitle}
                  </h3>

                  <dl className="divide-y divide-[#2E2E36] border-t border-[#2E2E36]">
                    {[
                      [
                        t.drawer.materialsRow,
                        locale === 'sr' ? selectedItem.materialSr : selectedItem.materialEn,
                      ],
                      [
                        t.drawer.dimensionsRow,
                        locale === 'sr' ? selectedItem.dimensionsSr : selectedItem.dimensionsEn,
                      ],
                      [
                        t.drawer.finishRow,
                        locale === 'sr'
                          ? selectedItem.surfaceFinishSr
                          : selectedItem.surfaceFinishEn,
                      ],
                      [
                        t.drawer.standardRow,
                        locale === 'sr' ? selectedItem.standardSr : selectedItem.standardEn,
                      ],
                    ].map(([label, value]) => (
                      <div key={label} className="py-2.5">
                        <dt className="text-xs font-medium text-[#A1A1AA]">{label}</dt>
                        <dd className="text-sm sm:text-[15px] font-semibold text-white mt-0.5 leading-snug">
                          {value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>

              {/* Full-Width Collapsible Extra Details ("▸ O proizvodu i opcijama") */}
              <div className="mt-6 pt-3 border-t border-[#2E2E36]">
                <details className="ak-modal-details group/details">
                  <summary className="flex items-center gap-2 py-2.5 text-sm font-display font-semibold text-[#F4F4F5] hover:text-white cursor-pointer select-none list-none">
                    <ChevronRight
                      className="size-4 text-[#A1A1AA] transition-transform duration-150 group-open/details:rotate-90 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      {locale === 'sr'
                        ? 'O proizvodu i opcijama'
                        : 'About this product and options'}
                    </span>
                  </summary>

                  <div className="pt-2 pb-3 pl-6 space-y-4 text-sm text-[#D4D4D8] leading-relaxed">
                    <p>{locale === 'sr' ? selectedItem.summarySr : selectedItem.summaryEn}</p>

                    <ul className="list-disc pl-5 space-y-1.5">
                      {(locale === 'sr' ? selectedItem.variantsSr : selectedItem.variantsEn).map(
                        (v) => (
                          <li key={v}>{v}</li>
                        ),
                      )}
                    </ul>

                    {selectedItem.specTableRows && selectedItem.specTableRows.length > 0 && (
                      <div className="pt-2 border-t border-[#2E2E36]">
                        <div className="text-xs font-display font-bold uppercase tracking-wider text-[#A1A1AA] mb-2">
                          {locale === 'sr'
                            ? 'Standardni modeli i mere'
                            : 'Standard models and dimensions'}
                        </div>
                        <dl className="divide-y divide-[#2E2E36]">
                          {selectedItem.specTableRows.map((row) => (
                            <div key={row.model} className="py-2">
                              <dt className="tech-code text-xs font-semibold text-[#E4E4E7]">
                                {row.model}
                              </dt>
                              <dd className="text-xs sm:text-sm text-[#D4D4D8] mt-0.5">
                                {locale === 'sr' ? row.specSr : row.specEn}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    )}
                  </div>
                </details>
              </div>
            </div>

            {/* Modal Bottom Action Bar: Right-Aligned Call + Request Quote */}
            <div className="shrink-0 px-5 sm:px-8 py-4 bg-[#101013] border-t border-[#2E2E36] flex flex-wrap items-center justify-end gap-3">
              <a
                href={SITE_CONFIG.contact.phoneHref}
                className="ak-btn-secondary-dark w-full sm:w-auto justify-center"
              >
                <Phone className="size-4 text-[#A1A1AA] shrink-0" aria-hidden="true" />
                <span>{t.drawer.callBtn}</span>
              </a>

              <a
                href={buildRfqHref(selectedItem)}
                className="ak-btn-primary w-full sm:w-auto justify-center"
              >
                <span>{t.drawer.rfqBtn}</span>
                <ArrowRight className="ak-arrow size-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </>
      )}

      {/* ULTRA-FAST CRISP FULLSCREEN LIGHTBOX (120ms opacity fade, NO upscaling blur, 44x44 X, 1-tap backdrop close) */}
      {selectedItem && lightboxIdx !== null && modalSlides[lightboxIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={locale === 'sr' ? 'Uvećani prikaz proizvoda' : 'Fullscreen product image'}
          data-ak-lightbox="open"
          onClick={closeLightbox}
          className={cn(
            'fixed inset-0 z-[100000] bg-[#09090B]/95 flex flex-col items-center justify-center p-4 sm:p-8 transition-opacity duration-[120ms] ease-out',
            lightboxShown ? 'opacity-100' : 'opacity-0',
          )}
        >
          {/* High-Contrast 44x44px Close X Button */}
          <button
            ref={lightboxCloseRef}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              closeLightbox();
            }}
            aria-label={locale === 'sr' ? 'Zatvori uvećanu sliku' : 'Close fullscreen image'}
            className="fixed top-4 right-4 z-[100001] size-11 inline-flex items-center justify-center bg-[#1C1C20] hover:bg-[#1B2475] text-white border border-white/25 rounded-full cursor-pointer"
          >
            <X className="size-5" aria-hidden="true" />
          </button>

          {/* Native-Resolution Studio Image Plate */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-[92vw] max-h-[78dvh] rounded-xl bg-[#F3F3F5] border border-[#34343B] p-3 sm:p-5 flex items-center justify-center shadow-2xl"
          >
            <img
              src={modalSlides[lightboxIdx].src}
              alt={`${locale === 'sr' ? selectedItem.nameSr : selectedItem.nameEn}, ${modalSlides[lightboxIdx].label}`}
              className="block w-auto h-auto max-w-[calc(92vw-2rem)] max-h-[calc(78dvh-2.5rem)] object-contain select-none"
            />
          </div>

          {/* Caption + Optional Multi-Slide Navigation */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="mt-4 w-full max-w-[92vw] sm:max-w-xl flex items-center justify-center gap-3 text-xs sm:text-sm text-[#E4E4E7]"
          >
            {modalSlides.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((prev) =>
                    prev === null ? 0 : (prev - 1 + modalSlides.length) % modalSlides.length,
                  )
                }
                aria-label={locale === 'sr' ? 'Prethodna slika' : 'Previous image'}
                className="size-10 shrink-0 inline-flex items-center justify-center rounded-full bg-[#1C1C20] hover:bg-[#1B2475] border border-white/20 text-white cursor-pointer"
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>
            )}

            <span className="flex-1 min-w-0 font-display font-semibold text-white text-center leading-snug">
              {locale === 'sr' ? selectedItem.nameSr : selectedItem.nameEn} ·{' '}
              <span className="text-[#A1A1AA]">{modalSlides[lightboxIdx].label}</span>
            </span>

            {modalSlides.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((prev) => (prev === null ? 0 : (prev + 1) % modalSlides.length))
                }
                aria-label={locale === 'sr' ? 'Sledeća slika' : 'Next image'}
                className="size-10 shrink-0 inline-flex items-center justify-center rounded-full bg-[#1C1C20] hover:bg-[#1B2475] border border-white/20 text-white cursor-pointer"
              >
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
