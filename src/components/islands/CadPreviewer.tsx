import * as React from 'react';
import { Box, FileCode2, AlertCircle, RotateCcw, ShieldCheck, Loader2 } from 'lucide-react';
import type { Locale } from '@/config/site';
import { UI_TEXT } from '@/i18n/translations';

interface CadPreviewerProps {
  file: File;
  locale: Locale;
}

export function getCadKind(filename: string): 'dxf' | '3d' | 'unsupported' {
  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
  if (ext === 'dxf') return 'dxf';
  if (ext === 'step' || ext === 'stp' || ext === 'stl') return '3d';
  return 'unsupported';
}

export function createSampleDxfFile(): File {
  // Minimal valid AutoCAD R12 DXF representing a 420x280 mm CNC punched boiler/electronics front plate
  const lines = [
    '0', 'SECTION', '2', 'ENTITIES',
    // Outer sheet plate 420x280
    '0', 'LINE', '8', 'OUTLINE', '10', '0', '20', '0', '11', '420', '21', '0',
    '0', 'LINE', '8', 'OUTLINE', '10', '420', '20', '0', '11', '420', '21', '280',
    '0', 'LINE', '8', 'OUTLINE', '10', '420', '20', '280', '11', '0', '21', '280',
    '0', 'LINE', '8', 'OUTLINE', '10', '0', '20', '280', '11', '0', '21', '0',
    // Bend flange reference lines
    '0', 'LINE', '8', 'BEND', '10', '25', '20', '0', '11', '25', '21', '280',
    '0', 'LINE', '8', 'BEND', '10', '395', '20', '0', '11', '395', '21', '280',
    // Rectangular display cutout
    '0', 'LINE', '8', 'CNC_CUTOUT', '10', '60', '20', '150', '11', '210', '21', '150',
    '0', 'LINE', '8', 'CNC_CUTOUT', '10', '210', '20', '150', '11', '210', '21', '230',
    '0', 'LINE', '8', 'CNC_CUTOUT', '10', '210', '20', '230', '11', '60', '21', '230',
    '0', 'LINE', '8', 'CNC_CUTOUT', '10', '60', '20', '230', '11', '60', '21', '150',
    // Control holes & mounting bores
    '0', 'CIRCLE', '8', 'CNC_CUTOUT', '10', '275', '20', '190', '40', '16',
    '0', 'CIRCLE', '8', 'CNC_CUTOUT', '10', '335', '20', '190', '40', '16',
    '0', 'CIRCLE', '8', 'MOUNTING', '10', '12.5', '20', '20', '40', '4.5',
    '0', 'CIRCLE', '8', 'MOUNTING', '10', '12.5', '20', '260', '40', '4.5',
    '0', 'CIRCLE', '8', 'MOUNTING', '10', '407.5', '20', '20', '40', '4.5',
    '0', 'CIRCLE', '8', 'MOUNTING', '10', '407.5', '20', '260', '40', '4.5',
    // Ventilation slots
    '0', 'LINE', '8', 'LOUVERS', '10', '60', '20', '95', '11', '360', '21', '95',
    '0', 'LINE', '8', 'LOUVERS', '10', '60', '20', '78', '11', '360', '21', '78',
    '0', 'LINE', '8', 'LOUVERS', '10', '60', '20', '61', '11', '360', '21', '61',
    '0', 'LINE', '8', 'LOUVERS', '10', '60', '20', '44', '11', '360', '21', '44',
    '0', 'ENDSEC', '0', 'EOF',
  ].join('\n');

  return new File([lines], 'akustika-primer-ploca-420x280.dxf', { type: 'application/dxf' });
}

export function createSampleStlFile(): File {
  // Valid ASCII STL representing an L-bent sheet-metal mounting bracket (80x50x30 mm)
  const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => {
    const tri = (
      a: [number, number, number],
      b: [number, number, number],
      c: [number, number, number],
    ) =>
      `facet normal 0 0 0\nouter loop\nvertex ${a.join(' ')}\nvertex ${b.join(' ')}\nvertex ${c.join(' ')}\nendloop\nendfacet`;
    return [
      // bottom & top
      tri([x0, y0, z0], [x1, y1, z0], [x1, y0, z0]),
      tri([x0, y0, z0], [x0, y1, z0], [x1, y1, z0]),
      tri([x0, y0, z1], [x1, y0, z1], [x1, y1, z1]),
      tri([x0, y0, z1], [x1, y1, z1], [x0, y1, z1]),
      // front & back
      tri([x0, y0, z0], [x1, y0, z0], [x1, y0, z1]),
      tri([x0, y0, z0], [x1, y0, z1], [x0, y0, z1]),
      tri([x0, y1, z0], [x1, y1, z1], [x1, y1, z0]),
      tri([x0, y1, z0], [x0, y1, z1], [x1, y1, z1]),
      // left & right
      tri([x0, y0, z0], [x0, y0, z1], [x0, y1, z1]),
      tri([x0, y0, z0], [x0, y1, z1], [x0, y1, z0]),
      tri([x1, y0, z0], [x1, y1, z1], [x1, y0, z1]),
      tri([x1, y0, z0], [x1, y1, z0], [x1, y1, z1]),
    ].join('\n');
  };

  const stl = [
    'solid akustika_bracket',
    // Base flange 80 x 50 x 3 mm
    box(0, 0, 0, 80, 50, 3),
    // Upright bent wall 80 x 3 x 42 mm
    box(0, 0, 3, 80, 3, 45),
    // Side stiffening gusset
    box(0, 3, 3, 3, 28, 28),
    box(77, 3, 3, 80, 28, 28),
    'endsolid akustika_bracket',
  ].join('\n');

  return new File([stl], 'akustika-primer-nosac-L80.stl', { type: 'model/stl' });
}

export default function CadPreviewer({ file, locale }: CadPreviewerProps) {
  const t = UI_TEXT[locale].rfq;
  const kind = getCadKind(file.name);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = React.useState<'loading' | 'ready' | 'error' | 'unsupported'>(
    kind === 'unsupported' ? 'unsupported' : 'loading',
  );
  const [metaText, setMetaText] = React.useState<string>('');
  const [reloadNonce, setReloadNonce] = React.useState(0);

  React.useEffect(() => {
    if (kind === 'unsupported') {
      setStatus('unsupported');
      return;
    }

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    async function mountDxf() {
      setStatus('loading');
      try {
        const { parseDxf, createThreeObjectsFromDXF, useControls } =
          await import('dxf-render');
        const THREE = await import('three');

        if (cancelled || !canvasRef.current) return;

        const text = await file.text();
        const dxf = parseDxf(text);
        const { group } = await createThreeObjectsFromDXF(dxf, { darkTheme: true });

        if (cancelled || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const width = Math.max(canvas.parentElement?.clientWidth ?? 560, 280);
        const height = 320;

        const scene = new THREE.Scene();
        scene.background = new THREE.Color('#121215');
        scene.add(group);

        const box = new THREE.Box3().setFromObject(group);
        const center = new THREE.Vector3();
        const size = new THREE.Vector3();

        if (!box.isEmpty()) {
          box.getCenter(center);
          box.getSize(size);
          setMetaText(
            `2D DXF · ${dxf.entities?.length ?? 0} ${locale === 'sr' ? 'entiteta' : 'entities'} · ${size.x.toFixed(1)} × ${size.y.toFixed(1)}`,
          );
        } else {
          size.set(100, 100, 1);
          setMetaText(`2D DXF · ${dxf.entities?.length ?? 0}`);
        }

        const aspect = width / height;
        const pad = 1.32;
        const fitHeight = Math.max(size.y * pad, (size.x * pad) / aspect, 10);
        const fitWidth = fitHeight * aspect;

        const camera = new THREE.OrthographicCamera(
          -fitWidth / 2,
          fitWidth / 2,
          fitHeight / 2,
          -fitHeight / 2,
          -5000,
          5000,
        );
        camera.position.set(center.x, center.y, 500);
        camera.lookAt(center.x, center.y, 0);
        camera.updateProjectionMatrix();

        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height, false);

        const { initControls } = useControls();
        const controls = initControls(camera, canvas);
        if (controls?.target) {
          controls.target.set(center.x, center.y, 0);
          controls.update?.();
        }

        let rafId = 0;
        const animate = () => {
          if (cancelled) return;
          controls?.update?.();
          renderer.render(scene, camera);
          rafId = window.requestAnimationFrame(animate);
        };
        animate();

        const onResize = () => {
          if (!canvas.parentElement) return;
          const w = Math.max(canvas.parentElement.clientWidth, 280);
          const h = 320;
          const asp = w / h;
          const nextH = Math.max(size.y * pad, (size.x * pad) / asp, 10);
          const nextW = nextH * asp;
          camera.left = -nextW / 2;
          camera.right = nextW / 2;
          camera.top = nextH / 2;
          camera.bottom = -nextH / 2;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h, false);
        };
        window.addEventListener('resize', onResize);

        setStatus('ready');

        cleanup = () => {
          window.cancelAnimationFrame(rafId);
          window.removeEventListener('resize', onResize);
          controls?.dispose?.();
          renderer.dispose();
        };
      } catch (err) {
        console.error('[CadPreviewer DXF]', err);
        if (!cancelled) setStatus('error');
      }
    }

    async function mount3D() {
      setStatus('loading');
      try {
        const OV = await import('online-3d-viewer');
        if (cancelled || !containerRef.current) return;

        containerRef.current.innerHTML = '';

        const viewer = new OV.EmbeddedViewer(containerRef.current, {
          backgroundColor: new OV.RGBAColor(18, 18, 21, 255),
          defaultColor: new OV.RGBColor(212, 212, 216),
          edgeSettings: new OV.EdgeSettings(true, new OV.RGBColor(12, 12, 14), 18),
          onModelLoaded: () => {
            if (!cancelled) {
              setMetaText(`3D ${file.name.split('.').pop()?.toUpperCase()} · ${(file.size / 1024).toFixed(1)} KB`);
              setStatus('ready');
            }
          },
          onModelLoadFailed: () => {
            if (!cancelled) setStatus('error');
          },
        });

        viewer.LoadModelFromFileList([file]);

        cleanup = () => {
          try {
            viewer.Destroy();
          } catch {
            // ignore dispose errors on unmount
          }
        };
      } catch (err) {
        console.error('[CadPreviewer 3D]', err);
        if (!cancelled) setStatus('error');
      }
    }

    if (kind === 'dxf') {
      mountDxf();
    } else {
      mount3D();
    }

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [file, kind, locale, reloadNonce]);

  return (
    <div className="border-[1.5px] border-[#454550] rounded-lg overflow-hidden bg-[#121215] text-[#F4F4F5] shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#18181B] border-b-[1.5px] border-[#3E3E48]">
        <div className="flex items-center gap-2 min-w-0">
          {kind === 'dxf' ? (
            <FileCode2 className="size-4 text-[#E4E4E7] shrink-0" aria-hidden="true" />
          ) : (
            <Box className="size-4 text-[#E4E4E7] shrink-0" aria-hidden="true" />
          )}
          <span className="tech-code text-xs font-semibold truncate">{file.name}</span>
          {metaText && (
            <span className="tech-code text-xs text-[#A1A1AA] hidden sm:inline">
              · {metaText}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 text-xs text-[#D4D4D8]">
            <ShieldCheck className="size-3.5 text-[#86EFAC]" aria-hidden="true" />
            <span>{locale === 'sr' ? 'Lokalno u pregledaču' : 'Local in browser'}</span>
          </span>
          {kind !== 'unsupported' && (
            <button
              type="button"
              onClick={() => setReloadNonce((n) => n + 1)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded border border-white/15 hover:border-white/35 hover:bg-white/10 transition-colors cursor-pointer"
              title={locale === 'sr' ? 'Resetuj prikaz' : 'Reset view'}
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              <span>{locale === 'sr' ? 'Resetuj' : 'Reset'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="relative w-full h-[340px] bg-[#121215]">
        {kind === 'dxf' && (
          <canvas
            ref={canvasRef}
            className="block w-full h-full"
            aria-label={file.name}
          />
        )}

        {kind === '3d' && (
          <div
            ref={containerRef}
            className="w-full h-full"
            aria-label={file.name}
          />
        )}

        {status === 'loading' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[#121215]/90 text-sm text-[#F4F4F5]">
            <Loader2 className="size-6 animate-spin text-[#E4E4E7]" aria-hidden="true" />
            <span>{t.cadLoading}</span>
          </div>
        )}

        {status === 'unsupported' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-sm text-[#D4D4D8] max-w-md mx-auto">
            <FileCode2 className="size-8 mb-3 text-[#A1A1AA]" aria-hidden="true" />
            <p>{t.cadUnsupported}</p>
          </div>
        )}

        {status === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-sm text-[#FECACA] max-w-md mx-auto">
            <AlertCircle className="size-8 mb-3 text-[#F87171]" aria-hidden="true" />
            <p>{t.cadError}</p>
          </div>
        )}
      </div>

      <div className="px-4 py-2 bg-[#18181B] border-t-[1.5px] border-[#3E3E48] text-xs text-[#A1A1AA]">
        {t.cadControlsHint}
      </div>
    </div>
  );
}
