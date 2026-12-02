import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

declare global {
  interface Window {
    __lenis?: Lenis | null;
  }
}

let activeCleanup: (() => void) | null = null;

export function cleanupAnimations(): void {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
}

function activatePipelineNode(node: HTMLElement | undefined, card: HTMLElement | undefined): void {
  if (node) {
    node.classList.add('is-active');
    node.dataset.stageActive = 'true';
    node.style.backgroundColor = '#1B2475';
    node.style.borderColor = '#8E8E9B';
    node.style.color = '#FFFFFF';
  }
  if (card) {
    card.classList.add('is-active');
    card.dataset.stageActive = 'true';
    card.style.borderColor = '#8E8E9B';
  }
}

function completePipelineImmediately(pipelineSection: HTMLElement): void {
  const progressLine = pipelineSection.querySelector<SVGPathElement | SVGLineElement>(
    '[data-pipeline-svg-line]',
  );
  const dashedLine = pipelineSection.querySelector<SVGPathElement | SVGLineElement>(
    '[data-pipeline-dashed-line]',
  );
  const nodes = Array.from(
    pipelineSection.querySelectorAll<HTMLElement>('[data-pipeline-node]'),
  );
  const cards = Array.from(
    pipelineSection.querySelectorAll<HTMLElement>('[data-pipeline-card]'),
  );

  nodes.forEach((node, idx) => activatePipelineNode(node, cards[idx]));
  if (progressLine) gsap.set(progressLine, { drawSVG: '100%' });
  if (dashedLine) gsap.set(dashedLine, { opacity: 0 });
}

function formatCounterValue(val: number, decimals: number, useComma: boolean): string {
  const raw = decimals > 0 ? val.toFixed(decimals) : String(Math.round(val));
  return useComma ? raw.replace('.', ',') : raw;
}

export function bootAnimations(): void {
  if (typeof window === 'undefined') return;

  cleanupAnimations();

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    document.querySelectorAll<HTMLElement>('[data-counter]').forEach((el) => {
      const target = Number(el.dataset.counter || '0');
      const decimals = Number(el.dataset.counterDecimals || '0');
      const useComma = el.dataset.counterComma === 'true';
      const prefix = el.dataset.counterPrefix || '';
      const suffix = el.dataset.counterSuffix || '';
      if (Number.isFinite(target) && el.dataset.counter) {
        el.textContent = `${prefix}${formatCounterValue(target, decimals, useComma)}${suffix}`;
      }
    });
    const pipelineSection = document.querySelector<HTMLElement>('[data-pipeline-root]');
    if (pipelineSection) completePipelineImmediately(pipelineSection);
    return;
  }

  const cleanups: Array<() => void> = [];
  const splits: SplitText[] = [];

  const isMobileOrTouch =
    window.innerWidth < 1024 || window.matchMedia('(pointer: coarse)').matches;
  const allowDesktopHoverEffects =
    !isMobileOrTouch && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const ctx = gsap.context(() => {
    // 1. Desktop-ONLY Lenis smooth scroll (STRICTLY disabled on < 1024px and coarse touch devices)
    let lenis: Lenis | null = null;
    let onTick: ((time: number) => void) | null = null;

    if (!isMobileOrTouch) {
      lenis = new Lenis({
        autoRaf: false,
        duration: 1.0,
        smoothWheel: true,
        wheelMultiplier: 0.95,
      });
      window.__lenis = lenis;
      lenis.on('scroll', ScrollTrigger.update);

      onTick = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);
    } else {
      window.__lenis = null;
    }

    const onAnchorClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute('href');
      if (!hash || hash.length <= 1) return;
      const targetEl = document.querySelector<HTMLElement>(hash);
      if (!targetEl) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(targetEl, { offset: -88 });
      } else {
        const y = targetEl.getBoundingClientRect().top + window.scrollY - 88;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }
    };
    document.addEventListener('click', onAnchorClick);

    cleanups.push(() => {
      document.removeEventListener('click', onAnchorClick);
      if (onTick) gsap.ticker.remove(onTick);
      if (lenis) {
        lenis.destroy();
        if (window.__lenis === lenis) window.__lenis = null;
      }
    });

    // 2. HERO CNC MASKED CHOREOGRAPHY (SplitText / clip-path shear + architectural line draw)
    const heroRoot = document.querySelector<HTMLElement>('[data-hero-root]');
    if (heroRoot) {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

      const heroLines = heroRoot.querySelectorAll<HTMLElement>('[data-draw-line]');
      const badge = heroRoot.querySelector<HTMLElement>('[data-hero-badge]');
      const heading = heroRoot.querySelector<HTMLElement>('[data-hero-heading]');
      const sub = heroRoot.querySelector<HTMLElement>('[data-hero-sub]');
      const ctas = heroRoot.querySelector<HTMLElement>('[data-hero-ctas]');
      const metrics = heroRoot.querySelectorAll<HTMLElement>('[data-hero-metric]');
      const visual = heroRoot.querySelector<HTMLElement>('[data-hero-visual]');

      if (heroLines.length > 0) {
        tl.from(
          heroLines,
          {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: 0.85,
            ease: 'power3.inOut',
            stagger: 0.08,
            clearProps: 'transform',
          },
          0,
        );
      }

      if (badge) {
        tl.from(
          badge,
          { x: -14, opacity: 0, duration: 0.45, clearProps: 'transform,opacity' },
          0.04,
        );
      }

      if (heading) {
        try {
          const split = SplitText.create(heading, { type: 'lines', mask: 'lines' });
          splits.push(split);
          tl.from(
            split.lines,
            {
              yPercent: 108,
              opacity: 0,
              duration: 0.8,
              stagger: 0.08,
              ease: 'power4.out',
              clearProps: 'transform,opacity',
            },
            0.08,
          );
        } catch {
          tl.from(
            heading,
            {
              clipPath: 'inset(0 0 100% 0)',
              y: 24,
              duration: 0.85,
              clearProps: 'clipPath,transform',
            },
            0.08,
          );
        }
      }

      if (sub) {
        tl.from(sub, { y: 18, opacity: 0, duration: 0.56, clearProps: 'transform,opacity' }, 0.24);
      }

      if (ctas) {
        tl.from(ctas, { y: 16, opacity: 0, duration: 0.5, clearProps: 'transform,opacity' }, 0.34);
      }

      if (metrics.length > 0) {
        tl.from(
          metrics,
          {
            y: 22,
            opacity: 0,
            duration: 0.52,
            stagger: 0.07,
            clearProps: 'transform,opacity',
          },
          0.4,
        );
      }

      if (visual) {
        tl.from(
          visual,
          {
            clipPath: 'inset(0 0 100% 0)',
            y: 20,
            duration: 0.85,
            ease: 'power4.out',
            clearProps: 'clipPath,transform',
          },
          0.14,
        );
      }
    }

    // 3. ARCHITECTURAL LINE DRAWING (scaleX: 0 -> 1, left-to-right on every section seam & #1B2475 bar)
    document.querySelectorAll<HTMLElement>('[data-draw-line]').forEach((line) => {
      if (heroRoot && heroRoot.contains(line)) return;
      gsap.from(line, {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 0.85,
        ease: 'power3.inOut',
        immediateRender: false,
        clearProps: 'transform',
        scrollTrigger: {
          trigger: line,
          start: 'top 93%',
          once: true,
        },
      });
    });

    // 4. CNC "GUILLOTINE" MASKED CLIP-PATH REVEAL ON HEADINGS & VISUAL FRAMES
    document.querySelectorAll<HTMLElement>('[data-cnc-heading]').forEach((heading) => {
      gsap.from(heading, {
        clipPath: 'inset(0 0 100% 0)',
        y: isMobileOrTouch ? 16 : 24,
        duration: isMobileOrTouch ? 0.55 : 0.85,
        ease: 'power4.out',
        immediateRender: false,
        clearProps: 'clipPath,transform',
        scrollTrigger: {
          trigger: heading,
          start: 'top 90%',
          once: true,
        },
      });
    });

    document.querySelectorAll<HTMLElement>('[data-cnc-frame]').forEach((frame) => {
      gsap.from(frame, {
        clipPath: 'inset(0 0 100% 0)',
        y: isMobileOrTouch ? 14 : 24,
        duration: isMobileOrTouch ? 0.52 : 0.85,
        ease: 'power4.out',
        immediateRender: false,
        clearProps: 'clipPath,transform',
        scrollTrigger: {
          trigger: frame,
          start: 'top 90%',
          once: true,
        },
      });
    });

    document.querySelectorAll<HTMLElement>('[data-cnc-lead]').forEach((lead) => {
      gsap.from(lead, {
        y: 14,
        opacity: 0,
        duration: isMobileOrTouch ? 0.42 : 0.58,
        delay: 0.08,
        ease: 'power3.out',
        immediateRender: false,
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: lead,
          start: 'top 90%',
          once: true,
        },
      });
    });

    // Fallback for any [data-reveal-header] block that does not use dedicated [data-cnc-heading]
    document.querySelectorAll<HTMLElement>('[data-reveal-header]').forEach((header) => {
      if (header.querySelector('[data-cnc-heading]')) return;
      gsap.from(header, {
        clipPath: 'inset(0 0 100% 0)',
        y: isMobileOrTouch ? 16 : 24,
        duration: isMobileOrTouch ? 0.52 : 0.82,
        ease: 'power4.out',
        immediateRender: false,
        clearProps: 'clipPath,transform',
        scrollTrigger: {
          trigger: header,
          start: 'top 90%',
          once: true,
        },
      });
    });

    // 5. PRECISION STAGGERED CARD WAVE (stagger: 0.07, y: 28 -> 0, opacity: 0 -> 1, once: true)
    document.querySelectorAll<HTMLElement>('[data-reveal-grid]').forEach((grid) => {
      const cards = grid.querySelectorAll<HTMLElement>('[data-reveal-card]');
      if (!cards.length) return;
      gsap.from(cards, {
        y: isMobileOrTouch ? 18 : 28,
        opacity: 0,
        duration: isMobileOrTouch ? 0.44 : 0.64,
        stagger: isMobileOrTouch ? 0.045 : 0.07,
        ease: 'power3.out',
        immediateRender: false,
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: grid,
          start: 'top 88%',
          once: true,
        },
      });
    });

    // 6. DETERMINISTIC 01 -> 04 PRODUCTION PIPELINE TIMELINE (1.35s, once: true, NO scrub!)
    // Always runs cleanly to 100%, activating Stage 04 and hiding the dashed underlay.
    const pipelineSection = document.querySelector<HTMLElement>('[data-pipeline-root]');
    if (pipelineSection) {
      const progressLine = pipelineSection.querySelector<SVGPathElement | SVGLineElement>(
        '[data-pipeline-svg-line]',
      );
      const dashedLine = pipelineSection.querySelector<SVGPathElement | SVGLineElement>(
        '[data-pipeline-dashed-line]',
      );
      const nodes = Array.from(
        pipelineSection.querySelectorAll<HTMLElement>('[data-pipeline-node]'),
      );
      const cards = Array.from(
        pipelineSection.querySelectorAll<HTMLElement>('[data-pipeline-card]'),
      );

      if (progressLine) {
        gsap.set(progressLine, { drawSVG: '0%' });
      }

      const pipelineTl = gsap.timeline({
        paused: true,
        onComplete: () => {
          completePipelineImmediately(pipelineSection);
        },
      });

      // Stage 01 activates at t = 0.00s
      pipelineTl.call(() => activatePipelineNode(nodes[0], cards[0]), [], 0);

      // Line fills 01 -> 02 (0.08s..0.44s), then Stage 02 activates
      if (progressLine) {
        pipelineTl.to(progressLine, { drawSVG: '33.33%', duration: 0.36, ease: 'power2.inOut' }, 0.08);
      }
      pipelineTl.call(() => activatePipelineNode(nodes[1], cards[1]), [], 0.44);

      // Line fills 02 -> 03 (0.48s..0.84s), then Stage 03 activates
      if (progressLine) {
        pipelineTl.to(progressLine, { drawSVG: '66.66%', duration: 0.36, ease: 'power2.inOut' }, 0.48);
      }
      pipelineTl.call(() => activatePipelineNode(nodes[2], cards[2]), [], 0.84);

      // Line fills 03 -> 04 (0.88s..1.26s) and fades out dashed underlay cleanly
      if (progressLine) {
        pipelineTl.to(progressLine, { drawSVG: '100%', duration: 0.38, ease: 'power2.inOut' }, 0.88);
      }
      if (dashedLine) {
        pipelineTl.to(dashedLine, { opacity: 0, duration: 0.25, ease: 'power1.out' }, 1.05);
      }
      // Stage 04 activates guaranteed at t = 1.26s (total 1.35s timeline)
      pipelineTl.call(() => activatePipelineNode(nodes[3], cards[3]), [], 1.26);
      pipelineTl.to({}, { duration: 0.09 }, 1.26);

      let started = false;
      const runPipeline = (instant = false) => {
        if (instant) {
          started = true;
          pipelineTl.progress(1);
          completePipelineImmediately(pipelineSection);
          return;
        }
        if (started) return;
        started = true;
        pipelineTl.play(0);
      };

      ScrollTrigger.create({
        trigger: pipelineSection,
        start: 'top 80%',
        once: true,
        onEnter: () => runPipeline(false),
        onEnterBack: () => runPipeline(true),
        onLeave: () => runPipeline(true),
      });

      const rect = pipelineSection.getBoundingClientRect();
      if (rect.bottom < window.innerHeight * 0.45) {
        runPipeline(true);
      } else if (rect.top <= window.innerHeight * 0.8) {
        runPipeline(false);
      }
    }

    // 7. CNC DIGITAL TABULAR-NUMS COUNTERS (1986, 40, 6, 270, 0,2-12)
    document.querySelectorAll<HTMLElement>('[data-counter]').forEach((el) => {
      const target = Number(el.dataset.counter || '0');
      if (!Number.isFinite(target) || target <= 0) return;
      const decimals = Number(el.dataset.counterDecimals || '0');
      const useComma = el.dataset.counterComma === 'true';
      const startFrom = Number(el.dataset.counterStart ?? (target > 1900 ? target - 40 : 0));
      const prefix = el.dataset.counterPrefix || '';
      const suffix = el.dataset.counterSuffix || '';

      const state = { val: startFrom };
      gsap.to(state, {
        val: target,
        duration: 1.05,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 93%',
          once: true,
        },
        onUpdate: () => {
          el.textContent = `${prefix}${formatCounterValue(state.val, decimals, useComma)}${suffix}`;
        },
        onComplete: () => {
          el.textContent = `${prefix}${formatCounterValue(target, decimals, useComma)}${suffix}`;
        },
      });
    });

    // 8. SUBTLE MAGNETIC TACTILE RESPONSE ON PRIMARY #1B2475 CTA BUTTONS (Desktop >= 1024px ONLY)
    if (allowDesktopHoverEffects) {
      const maxShift = 5; // 4-6px tactile range
      const magneticButtons = document.querySelectorAll<HTMLElement>(
        '.ak-btn-primary:not(:disabled), [data-magnetic]:not(:disabled)',
      );

      magneticButtons.forEach((btn) => {
        const xTo = gsap.quickTo(btn, 'x', { duration: 0.3, ease: 'power3.out' });
        const yTo = gsap.quickTo(btn, 'y', { duration: 0.3, ease: 'power3.out' });

        const onMove = (e: MouseEvent) => {
          const rect = btn.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const relX = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1..1
          const relY = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1..1
          xTo(Math.max(-maxShift, Math.min(maxShift, relX * maxShift)));
          yTo(Math.max(-maxShift, Math.min(maxShift, relY * maxShift)));
        };

        const onLeave = () => {
          gsap.to(btn, {
            x: 0,
            y: 0,
            duration: 0.58,
            ease: 'elastic.out(1, 0.5)',
            overwrite: 'auto',
            clearProps: 'transform',
          });
        };

        btn.addEventListener('mousemove', onMove);
        btn.addEventListener('mouseleave', onLeave);

        cleanups.push(() => {
          btn.removeEventListener('mousemove', onMove);
          btn.removeEventListener('mouseleave', onLeave);
          gsap.set(btn, { clearProps: 'transform' });
        });
      });
    }
  });

  // Refresh ScrollTrigger once images and web fonts settle
  const pendingImgs = Array.from(document.images).filter((img) => !img.complete);
  let remaining = pendingImgs.length;
  const onImgDone = () => {
    remaining -= 1;
    if (remaining <= 0) ScrollTrigger.refresh();
  };
  pendingImgs.forEach((img) => {
    img.addEventListener('load', onImgDone, { once: true });
    img.addEventListener('error', onImgDone, { once: true });
  });

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh()).catch(() => {});
  }

  const safetyTimer = window.setTimeout(() => {
    ScrollTrigger.refresh();
  }, 550);

  activeCleanup = () => {
    window.clearTimeout(safetyTimer);
    pendingImgs.forEach((img) => {
      img.removeEventListener('load', onImgDone);
      img.removeEventListener('error', onImgDone);
    });
    splits.forEach((s) => s.revert());
    cleanups.forEach((fn) => fn());
    ctx.revert();
    ScrollTrigger.getAll().forEach((st) => st.kill());
  };
}

document.addEventListener('astro:before-swap', cleanupAnimations);
