import * as React from 'react';
import { Rotate3d, RotateCcw, DoorOpen, Layers, Loader2 } from 'lucide-react';
import type { Locale } from '@/config/site';
import { cn } from '@/lib/utils';

type ModelId = 'rack19' | 'cabinet' | 'spring';

interface HeroThreeStudioProps {
  locale: Locale;
  /** Optional drop-in custom CAD .glb model path (e.g. "/models/hero-model.glb") */
  glbUrl?: string;
}

const DEFAULT_CAM_POS: [number, number, number] = [4.45, 2.35, 5.45];
const DEFAULT_TARGET: [number, number, number] = [0, -0.04, 0];

const TABS: Array<{
  id: ModelId;
  labelSr: string;
  labelEn: string;
  specSr: string;
  specEn: string;
}> = [
  {
    id: 'rack19',
    labelSr: '19" Kućište',
    labelEn: '19" Chassis',
    specSr: 'Č.0147 (DC03) · Prednja ploča Al 3 mm · CNC ventilacija',
    specEn: 'DC03 Steel · 3 mm Brushed Al Front · CNC Louvers',
  },
  {
    id: 'cabinet',
    labelSr: 'Elektro / KDS ormar',
    labelEn: 'Electrical / KDS Cabinet',
    specSr: 'RAL 7035 fina struktura · EPDM dihtung · Hrom brava',
    specEn: 'RAL 7035 Fine Coat · EPDM Gasket · Chrome Lock',
  },
  {
    id: 'spring',
    labelSr: 'Opruga DIN 17223',
    labelEn: 'DIN 17223 Spring',
    specSr: 'Patentirana čelična žica Ø 0,2–12 mm · Brušeni krajevi',
    specEn: 'Patented Spring Wire Ø 0.2–12 mm · Ground Flat Ends',
  },
];

export default function HeroThreeStudio({ locale, glbUrl }: HeroThreeStudioProps) {
  const [activeModel, setActiveModel] = React.useState<ModelId>('rack19');
  const [cabinetOpen, setCabinetOpen] = React.useState(false);
  const [ready, setReady] = React.useState(false);

  const mountRef = React.useRef<HTMLDivElement | null>(null);
  const activeModelRef = React.useRef<ModelId>('rack19');
  const cabinetOpenRef = React.useRef<boolean>(false);
  const resetViewRef = React.useRef<(() => void) | null>(null);

  React.useEffect(() => {
    activeModelRef.current = activeModel;
    if (activeModel !== 'cabinet') {
      setCabinetOpen(false);
      cabinetOpenRef.current = false;
    }
  }, [activeModel]);

  React.useEffect(() => {
    cabinetOpenRef.current = cabinetOpen;
  }, [cabinetOpen]);

  React.useEffect(() => {
    const host = mountRef.current;
    if (!host) return;

    let cancelled = false;
    let disposeAll: (() => void) | undefined;

    async function initScene() {
      const THREE = await import('three');
      const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js');
      const { createPowderNormalTexture, createBrushedMetalTexture } = await import(
        '@/lib/pbrTextures'
      );
      const { applyStudioEnvironment, createContactShadowGroup, loadOptionalGlb } = await import(
        '@/lib/studioEnvironment'
      );

      if (cancelled || !mountRef.current) return;

      const width = Math.max(mountRef.current.clientWidth, 300);
      const height = Math.max(mountRef.current.clientHeight, 340);

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height, false);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';

      mountRef.current.innerHTML = '';
      mountRef.current.appendChild(renderer.domElement);

      const scene = new THREE.Scene();

      // Real CC0 Studio HDRI (/hdri/studio.hdr) with RoomEnvironment fallback
      const disposeEnv = await applyStudioEnvironment(renderer, scene, '/hdri/studio.hdr');
      if (cancelled) {
        disposeEnv();
        renderer.dispose();
        return;
      }
      scene.environmentIntensity = 1.08;

      const camera = new THREE.PerspectiveCamera(33, width / height, 0.1, 100);
      camera.position.set(...DEFAULT_CAM_POS);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.autoRotate = true;
      controls.autoRotateSpeed = 0.85;
      controls.enableZoom = false; // Never steal page scroll
      controls.enablePan = false;
      controls.enableDamping = true;
      controls.dampingFactor = 0.12;
      controls.minPolarAngle = Math.PI * 0.15;
      controls.maxPolarAngle = Math.PI * 0.64;
      controls.target.set(...DEFAULT_TARGET);
      controls.update();
      renderer.domElement.style.touchAction = 'pan-y';

      resetViewRef.current = () => {
        camera.position.set(...DEFAULT_CAM_POS);
        controls.target.set(...DEFAULT_TARGET);
        controls.update();
      };

      // Clean European Softbox Key + Rim Studio Lighting calibrated for dark matte graphite stage
      const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
      keyLight.position.set(5, 8, 6);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.radius = 4;
      keyLight.shadow.bias = -0.0004;
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xe4e4e7, 0.95);
      rimLight.position.set(-6, 4.5, -5);
      scene.add(rimLight);

      // Soft Contact + Cast Shadow on Neutral Dark Graphite Stage
      const groundShadow = createContactShadowGroup(2.55, -1.25);
      scene.add(groundShadow.group);

      // Shared PBR Textures & Multi-Part Materials
      const finePowderNormal = createPowderNormalTexture(renderer, 'fine');
      const brushedTex = createBrushedMetalTexture(renderer);

      const matAnthraciteCoat = new THREE.MeshPhysicalMaterial({
        color: 0x3b3b42,
        roughness: 0.5,
        metalness: 0.24,
        clearcoat: 0.18,
        clearcoatRoughness: 0.48,
        normalMap: finePowderNormal,
        normalScale: new THREE.Vector2(0.18, 0.18),
      });

      const matRal7035Coat = new THREE.MeshPhysicalMaterial({
        color: 0xc8c8cc,
        roughness: 0.58,
        metalness: 0.08,
        clearcoat: 0.14,
        clearcoatRoughness: 0.54,
        normalMap: finePowderNormal,
        normalScale: new THREE.Vector2(0.18, 0.18),
      });

      const matBrushedAl = new THREE.MeshPhysicalMaterial({
        color: 0xe0e0e4,
        roughness: 0.26,
        metalness: 0.9,
        roughnessMap: brushedTex,
        bumpMap: brushedTex,
        bumpScale: 0.01,
      });

      const matChrome = new THREE.MeshPhysicalMaterial({
        color: 0xf4f4f5,
        roughness: 0.13,
        metalness: 0.96,
        clearcoat: 0.35,
      });

      const matSpringSteel = new THREE.MeshPhysicalMaterial({
        color: 0xd4d4d8,
        roughness: 0.16,
        metalness: 0.95,
        clearcoat: 0.28,
        clearcoatRoughness: 0.18,
      });

      const matEpdmRubber = new THREE.MeshStandardMaterial({
        color: 0x16161a,
        roughness: 0.92,
        metalness: 0.02,
      });

      const matBrandAccent = new THREE.MeshStandardMaterial({
        color: 0x1b2475,
        roughness: 0.48,
        metalness: 0.18,
      });

      const matGalv = new THREE.MeshStandardMaterial({
        color: 0xb4b4bc,
        roughness: 0.36,
        metalness: 0.8,
      });

      // =======================================================================
      // MODEL 1: 19" INDUSTRIAL ELECTRONICS RACK CHASSIS (Optional GLB Override)
      // =======================================================================
      const rackGroup = new THREE.Group();
      const customHero = glbUrl ? await loadOptionalGlb(glbUrl) : null;
      if (customHero) {
        rackGroup.add(customHero);
      } else {
        const bodyMesh = new THREE.Mesh(
          new THREE.BoxGeometry(3.15, 1.02, 2.2),
          matAnthraciteCoat,
        );
        bodyMesh.castShadow = true;
        bodyMesh.receiveShadow = true;
        rackGroup.add(bodyMesh);

        const lidMesh = new THREE.Mesh(
          new THREE.BoxGeometry(3.22, 0.075, 2.25),
          matAnthraciteCoat,
        );
        lidMesh.position.y = 0.52;
        lidMesh.castShadow = true;
        rackGroup.add(lidMesh);

        const faceMesh = new THREE.Mesh(
          new THREE.BoxGeometry(3.82, 1.1, 0.1),
          matBrushedAl,
        );
        faceMesh.position.z = 1.15;
        faceMesh.castShadow = true;
        faceMesh.receiveShadow = true;
        rackGroup.add(faceMesh);

        const stripMesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.13, 0.74, 0.025),
          matBrandAccent,
        );
        stripMesh.position.set(-1.4, 0, 1.205);
        rackGroup.add(stripMesh);

        const slotGeo = new THREE.BoxGeometry(0.15, 0.075, 0.12);
        for (const x of [-1.74, 1.74]) {
          for (const y of [-0.34, 0.34]) {
            const slot = new THREE.Mesh(slotGeo, matEpdmRubber);
            slot.position.set(x, y, 1.15);
            rackGroup.add(slot);
          }
        }

        const dispFrame = new THREE.Mesh(
          new THREE.BoxGeometry(1.16, 0.5, 0.036),
          matEpdmRubber,
        );
        dispFrame.position.set(-0.56, 0.04, 1.202);
        rackGroup.add(dispFrame);

        const knobBaseGeo = new THREE.CylinderGeometry(0.155, 0.17, 0.17, 32);
        const knobCapGeo = new THREE.CylinderGeometry(0.115, 0.115, 0.02, 24);
        for (const kx of [0.56, 1.06]) {
          const knob = new THREE.Mesh(knobBaseGeo, matAnthraciteCoat);
          knob.rotation.x = Math.PI / 2;
          knob.position.set(kx, 0.04, 1.27);
          knob.castShadow = true;
          rackGroup.add(knob);

          const cap = new THREE.Mesh(knobCapGeo, matChrome);
          cap.rotation.x = Math.PI / 2;
          cap.position.set(kx, 0.04, 1.36);
          rackGroup.add(cap);
        }

        const boltHeadGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.035, 16);
        const boltHexGeo = new THREE.CylinderGeometry(0.019, 0.019, 0.038, 6);
        for (const [bx, by] of [
          [-1.54, 0.43],
          [0, 0.43],
          [1.54, 0.43],
          [-1.54, -0.43],
          [0, -0.43],
          [1.54, -0.43],
        ]) {
          const head = new THREE.Mesh(boltHeadGeo, matChrome);
          head.rotation.x = Math.PI / 2;
          head.position.set(bx, by, 1.215);
          rackGroup.add(head);
          const hex = new THREE.Mesh(boltHexGeo, matEpdmRubber);
          hex.rotation.x = Math.PI / 2;
          hex.position.set(bx, by, 1.218);
          rackGroup.add(hex);
        }

        const topVentGeo = new THREE.BoxGeometry(0.7, 0.02, 0.052);
        for (let row = 0; row < 2; row++) {
          for (let i = 0; i < 8; i++) {
            const v = new THREE.Mesh(topVentGeo, matEpdmRubber);
            v.position.set(row === 0 ? -0.76 : 0.76, 0.565, -0.66 + i * 0.175);
            rackGroup.add(v);
          }
        }
        const sideVentGeo = new THREE.BoxGeometry(0.028, 0.5, 0.052);
        for (const sx of [-1.58, 1.58]) {
          for (let i = 0; i < 7; i++) {
            const sv = new THREE.Mesh(sideVentGeo, matEpdmRubber);
            sv.position.set(sx, 0, -0.56 + i * 0.185);
            rackGroup.add(sv);
          }
        }

        const footGeo = new THREE.CylinderGeometry(0.12, 0.14, 0.1, 20);
        for (const [fx, fz] of [
          [-1.28, -0.82],
          [1.28, -0.82],
          [-1.28, 0.82],
          [1.28, 0.82],
        ]) {
          const foot = new THREE.Mesh(footGeo, matEpdmRubber);
          foot.position.set(fx, -0.55, fz);
          rackGroup.add(foot);
        }
      }
      rackGroup.rotation.y = -0.22;
      rackGroup.position.y = -0.22;
      scene.add(rackGroup);

      // =======================================================================
      // MODEL 2: INDUSTRIAL ELECTRICAL / KDS WALL CABINET (WITH ANIMATED DOOR)
      // =======================================================================
      const cabinetGroup = new THREE.Group();
      const cabW = 1.98;
      const cabH = 2.42;
      const cabD = 1.0;
      const wallT = 0.08;

      const backWall = new THREE.Mesh(new THREE.BoxGeometry(cabW, cabH, wallT), matRal7035Coat);
      backWall.position.z = -cabD / 2 + wallT / 2;
      backWall.castShadow = true;
      backWall.receiveShadow = true;
      cabinetGroup.add(backWall);

      const topWall = new THREE.Mesh(new THREE.BoxGeometry(cabW, wallT, cabD), matRal7035Coat);
      topWall.position.y = cabH / 2 - wallT / 2;
      topWall.castShadow = true;
      cabinetGroup.add(topWall);

      const botWall = new THREE.Mesh(new THREE.BoxGeometry(cabW, wallT, cabD), matRal7035Coat);
      botWall.position.y = -cabH / 2 + wallT / 2;
      botWall.castShadow = true;
      cabinetGroup.add(botWall);

      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, cabH, cabD), matRal7035Coat);
      leftWall.position.x = -cabW / 2 + wallT / 2;
      leftWall.castShadow = true;
      cabinetGroup.add(leftWall);

      const rightWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, cabH, cabD), matRal7035Coat);
      rightWall.position.x = cabW / 2 - wallT / 2;
      rightWall.castShadow = true;
      cabinetGroup.add(rightWall);

      // EPDM Door Perimeter Gasket
      const gTop = new THREE.Mesh(new THREE.BoxGeometry(cabW - 0.1, 0.045, 0.04), matEpdmRubber);
      gTop.position.set(0, cabH / 2 - 0.09, cabD / 2 - 0.01);
      cabinetGroup.add(gTop);
      const gBot = gTop.clone();
      gBot.position.y = -cabH / 2 + 0.09;
      cabinetGroup.add(gBot);
      const gLeft = new THREE.Mesh(new THREE.BoxGeometry(0.045, cabH - 0.14, 0.04), matEpdmRubber);
      gLeft.position.set(-cabW / 2 + 0.09, 0, cabD / 2 - 0.01);
      cabinetGroup.add(gLeft);
      const gRight = gLeft.clone();
      gRight.position.x = cabW / 2 - 0.09;
      cabinetGroup.add(gRight);

      // Internal Galvanized Mounting Plate + DIN Rails
      const mountPlate = new THREE.Mesh(
        new THREE.BoxGeometry(cabW - 0.28, cabH - 0.3, 0.04),
        matGalv,
      );
      mountPlate.position.set(0, 0, -cabD / 2 + 0.16);
      cabinetGroup.add(mountPlate);

      for (const dy of [-0.44, 0.44]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(cabW - 0.42, 0.11, 0.075), matChrome);
        rail.position.set(0, dy, -cabD / 2 + 0.22);
        cabinetGroup.add(rail);
      }

      for (let i = 0; i < 4; i++) {
        const mod = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 0.36, 0.2),
          i === 0 ? matBrandAccent : matAnthraciteCoat,
        );
        mod.position.set(-0.48 + i * 0.31, 0.44, -cabD / 2 + 0.33);
        cabinetGroup.add(mod);
      }

      const doorPivot = new THREE.Group();
      doorPivot.position.set(-cabW / 2 + 0.02, 0, cabD / 2 + 0.02);

      const doorPanel = new THREE.Mesh(
        new THREE.BoxGeometry(cabW - 0.04, cabH - 0.04, 0.075),
        matRal7035Coat,
      );
      doorPanel.position.set((cabW - 0.04) / 2, 0, 0.038);
      doorPanel.castShadow = true;
      doorPanel.receiveShadow = true;
      doorPivot.add(doorPanel);

      const doorBadge = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.08, 0.014), matBrandAccent);
      doorBadge.position.set(0.35, cabH / 2 - 0.26, 0.082);
      doorPivot.add(doorBadge);

      const lockCollar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.12, 0.045, 28),
        matChrome,
      );
      lockCollar.rotation.x = Math.PI / 2;
      lockCollar.position.set(cabW - 0.26, 0, 0.09);
      doorPivot.add(lockCollar);
      const lockSlot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.024, 0.02), matEpdmRubber);
      lockSlot.position.set(cabW - 0.26, 0, 0.112);
      doorPivot.add(lockSlot);

      const hingeGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.22, 18);
      for (const hy of [-0.76, 0.76]) {
        const hinge = new THREE.Mesh(hingeGeo, matBrushedAl);
        hinge.position.set(-0.01, hy, 0.02);
        doorPivot.add(hinge);
      }

      cabinetGroup.add(doorPivot);
      cabinetGroup.rotation.y = -0.22;
      cabinetGroup.position.y = 0.02;
      cabinetGroup.visible = false;
      scene.add(cabinetGroup);

      // =======================================================================
      // MODEL 3: HELICAL COMPRESSION SPRING (DIN 17223) WITH GROUND FLAT ENDS
      // =======================================================================
      const springGroup = new THREE.Group();
      const springRadius = 0.86;
      const springTurns = 6.5;
      const springHeight = 2.3;
      const springPts: InstanceType<typeof THREE.Vector3>[] = [];
      const sampleCount = 240;
      for (let i = 0; i <= sampleCount; i++) {
        const t = i / sampleCount;
        const angle = t * Math.PI * 2 * springTurns;
        let yNorm: number;
        if (t < 0.12) {
          yNorm = (t / 0.12) * 0.045;
        } else if (t > 0.88) {
          yNorm = 0.955 + ((t - 0.88) / 0.12) * 0.045;
        } else {
          yNorm = 0.045 + ((t - 0.12) / 0.76) * 0.91;
        }
        const y = (yNorm - 0.5) * springHeight;
        springPts.push(
          new THREE.Vector3(Math.cos(angle) * springRadius, y, Math.sin(angle) * springRadius),
        );
      }

      const springCurve = new THREE.CatmullRomCurve3(springPts);
      const wireRadius = 0.132;
      const springMesh = new THREE.Mesh(
        new THREE.TubeGeometry(springCurve, 300, wireRadius, 28, false),
        matSpringSteel,
      );
      springMesh.castShadow = true;
      springMesh.receiveShadow = true;
      springGroup.add(springMesh);

      const capGeo = new THREE.SphereGeometry(wireRadius * 0.98, 16, 16);
      const capA = new THREE.Mesh(capGeo, matSpringSteel);
      capA.position.copy(springPts[0]);
      springGroup.add(capA);
      const capB = new THREE.Mesh(capGeo, matSpringSteel);
      capB.position.copy(springPts[springPts.length - 1]);
      springGroup.add(capB);

      springGroup.rotation.z = 0.1;
      springGroup.position.y = 0.02;
      springGroup.visible = false;
      scene.add(springGroup);

      const ro = new ResizeObserver(() => {
        if (!mountRef.current) return;
        const w = Math.max(mountRef.current.clientWidth, 260);
        const h = Math.max(mountRef.current.clientHeight, 300);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      });
      ro.observe(mountRef.current);

      let doorAngle = 0;
      let platePop = 0;
      let rafId = 0;
      let lastTime = performance.now();

      const animate = (now: number) => {
        if (cancelled) return;
        const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.25);
        lastTime = now;

        const mode = activeModelRef.current;

        rackGroup.visible = mode === 'rack19';
        cabinetGroup.visible = mode === 'cabinet';
        springGroup.visible = mode === 'spring';

        // Smooth interactive door animation + frame-rate-independent autoRotate (0.85)
        const targetDoor = mode === 'cabinet' && cabinetOpenRef.current ? -Math.PI * 0.44 : 0;
        const targetPop = mode === 'cabinet' && cabinetOpenRef.current ? 0.24 : 0;
        const lerpAlpha = 1 - Math.exp(-7.5 * dt);
        doorAngle += (targetDoor - doorAngle) * lerpAlpha;
        platePop += (targetPop - platePop) * lerpAlpha;
        doorPivot.rotation.y = doorAngle;
        mountPlate.position.z = -cabD / 2 + 0.16 + platePop;

        controls.update(dt);
        renderer.render(scene, camera);
        rafId = window.requestAnimationFrame(animate);
      };
      rafId = window.requestAnimationFrame(animate);
      setReady(true);

      disposeAll = () => {
        window.cancelAnimationFrame(rafId);
        ro.disconnect();
        controls.dispose();
        groundShadow.dispose();
        finePowderNormal.dispose();
        brushedTex.dispose();
        disposeEnv();
        renderer.dispose();
        resetViewRef.current = null;
      };
    }

    initScene().catch((err) => {
      console.error('[HeroThreeStudio]', err);
    });

    return () => {
      cancelled = true;
      disposeAll?.();
    };
  }, [glbUrl]);

  const currentTab = TABS.find((tab) => tab.id === activeModel) ?? TABS[0];

  return (
    <div className="w-full h-full min-h-[450px] lg:min-h-[520px] rounded-xl bg-[#1C1C20] border-[1.5px] border-[#34343B] flex flex-col overflow-hidden">
      {/* Neutral Dark Graphite Studio Top Bar */}
      <div className="px-4 py-3 bg-[#141417] border-b border-[#2E2E34] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-[#E4E4E7] tech-code font-semibold">
          <Rotate3d className="size-4 shrink-0 text-[#A1A1AA]" aria-hidden="true" />
          <span>{locale === 'sr' ? 'INTERAKTIVNI 3D STUDIO' : 'INTERACTIVE 3D STUDIO'}</span>
        </div>

        <div className="flex items-center gap-2">
          {activeModel === 'cabinet' && (
            <button
              type="button"
              onClick={() => setCabinetOpen((prev) => !prev)}
              className={cn(
                'inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-display font-semibold border transition-colors cursor-pointer',
                cabinetOpen
                  ? 'bg-[#1B2475] text-white border-[#1B2475]'
                  : 'bg-[#1C1C20] text-[#F4F4F5] border-[#34343B] hover:border-[#8E8E98]',
              )}
            >
              <DoorOpen className="size-3.5" aria-hidden="true" />
              <span>
                {cabinetOpen
                  ? locale === 'sr'
                    ? 'Zatvori vrata'
                    : 'Close door'
                  : locale === 'sr'
                    ? 'Otvori vrata'
                    : 'Open door'}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => resetViewRef.current?.()}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#1C1C20] border border-[#34343B] hover:border-[#8E8E98] text-[#F4F4F5] font-display font-medium text-xs transition-colors cursor-pointer"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            <span>{locale === 'sr' ? 'Resetuj ugao' : 'Reset angle'}</span>
          </button>
        </div>
      </div>

      {/* Three.js Interactive PBR Viewport on Neutral Dark Graphite Stage (#18181B -> #0C0C0E) */}
      <div className="relative flex-1 min-h-[310px] bg-gradient-to-b from-[#18181B] via-[#121215] to-[#0C0C0E]">
        <div
          ref={mountRef}
          className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
          aria-label={locale === 'sr' ? currentTab.labelSr : currentTab.labelEn}
        />

        <div className="pointer-events-none absolute bottom-3 left-3 px-2.5 py-1 rounded bg-[#121215]/90 backdrop-blur-xs border border-[#34343B] text-xs font-medium text-[#E4E4E7]">
          {locale === 'sr'
            ? 'Prevucite mišem za rotaciju 360°'
            : 'Drag with mouse for 360° orbit'}
        </div>

        {!ready && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-xs text-[#A1A1AA]">
            <Loader2 className="size-5 animate-spin text-[#A1A1AA]" aria-hidden="true" />
            <span>{locale === 'sr' ? 'Učitavanje 3D modela...' : 'Loading 3D studio...'}</span>
          </div>
        )}
      </div>

      {/* Bottom 3-Model Switcher + Technical Readout */}
      <div className="p-3.5 sm:p-4 bg-[#141417] border-t border-[#2E2E34] space-y-3">
        <div className="grid grid-cols-3 gap-2" role="tablist" aria-label="3D modeli">
          {TABS.map((tab) => {
            const active = tab.id === activeModel;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveModel(tab.id)}
                className={cn(
                  'min-h-[40px] px-2.5 py-2 rounded-md font-display text-xs font-semibold border transition-colors cursor-pointer text-center',
                  active
                    ? 'bg-[#1B2475] border-[#1B2475] text-white'
                    : 'bg-[#1C1C20] border-[#34343B] text-[#E4E4E7] hover:text-white hover:border-[#8E8E98]',
                )}
              >
                {locale === 'sr' ? tab.labelSr : tab.labelEn}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs text-[#A1A1AA] tech-code">
          <Layers className="size-3.5 text-[#A1A1AA] shrink-0" aria-hidden="true" />
          <span className="truncate">{locale === 'sr' ? currentTab.specSr : currentTab.specEn}</span>
        </div>
      </div>
    </div>
  );
}
