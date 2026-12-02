import * as React from 'react';
import { ArrowRight, Check, Info, Rotate3d, RotateCcw, Loader2 } from 'lucide-react';
import {
  SITE_CONFIG,
  type Locale,
  type PowderFinish,
  type RalColor,
} from '@/config/site';
import { UI_TEXT, getRoutes } from '@/i18n/translations';
import { cn } from '@/lib/utils';

interface RalConfiguratorProps {
  locale: Locale;
  /** Optional path to a custom CAD .glb cabinet (e.g. "/models/ral-cabinet.glb") */
  glbUrl?: string;
}

const DEFAULT_CAM_POS: [number, number, number] = [3.95, 1.8, 5.05];
const DEFAULT_TARGET: [number, number, number] = [0, -0.06, 0];

export default function RalConfigurator({ locale, glbUrl }: RalConfiguratorProps) {
  const t = UI_TEXT[locale].production.ral;
  const routes = getRoutes(locale);

  const [selectedRal, setSelectedRal] = React.useState<RalColor>(SITE_CONFIG.ralColors[2]);
  const [selectedFinish, setSelectedFinish] = React.useState<PowderFinish>(
    SITE_CONFIG.powderFinishes[3], // Fina struktura default
  );
  const [ready, setReady] = React.useState(false);

  const mountRef = React.useRef<HTMLDivElement | null>(null);
  const materialRef = React.useRef<any>(null);
  const texturesRef = React.useRef<{ fine: any; coarse: any } | null>(null);
  const vector2CtorRef = React.useRef<any>(null);
  const resetViewRef = React.useRef<(() => void) | null>(null);

  // Sync live Three.js MeshPhysicalMaterial on ONLY the painted steel body + recessed door + louvers
  // (Chrome cam lock, brushed stainless hinges/bolts, and matte EPDM rubber gasket stay physically untouched!)
  React.useEffect(() => {
    const mat = materialRef.current;
    const textures = texturesRef.current;
    const Vec2 = vector2CtorRef.current;
    if (!mat || !textures || !Vec2) return;

    mat.color.set(selectedRal.hex);
    mat.roughness = selectedFinish.roughness;
    mat.metalness = selectedFinish.metalness;
    mat.clearcoat = selectedFinish.clearcoat;
    mat.clearcoatRoughness = selectedFinish.clearcoatRoughness;

    if (selectedFinish.grain === 'fine') {
      mat.normalMap = textures.fine;
      mat.normalScale = new Vec2(selectedFinish.normalScale, selectedFinish.normalScale);
    } else if (selectedFinish.grain === 'coarse') {
      mat.normalMap = textures.coarse;
      mat.normalScale = new Vec2(selectedFinish.normalScale, selectedFinish.normalScale);
    } else {
      mat.normalMap = null;
      mat.normalScale = new Vec2(0, 0);
    }
    mat.needsUpdate = true;
  }, [selectedRal, selectedFinish]);

  React.useEffect(() => {
    const host = mountRef.current;
    if (!host) return;

    let cancelled = false;
    let disposeAll: (() => void) | undefined;

    async function initRalCabinetStudio() {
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
      const height = Math.max(mountRef.current.clientHeight, 360);

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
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

      const camera = new THREE.PerspectiveCamera(31, width / height, 0.1, 100);
      camera.position.set(...DEFAULT_CAM_POS);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.autoRotate = false; // STRICT: zero automatic spinning
      controls.enableZoom = false; // Never hijack page scroll
      controls.enablePan = false;
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.minPolarAngle = Math.PI * 0.14;
      controls.maxPolarAngle = Math.PI * 0.64;
      controls.target.set(...DEFAULT_TARGET);
      controls.update();
      renderer.domElement.style.touchAction = 'pan-y';

      resetViewRef.current = () => {
        camera.position.set(...DEFAULT_CAM_POS);
        controls.target.set(...DEFAULT_TARGET);
        controls.update();
      };

      // Clean European Softbox Key + Fill Studio Lighting
      const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
      keyLight.position.set(4.8, 7.2, 5.4);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.radius = 4;
      keyLight.shadow.bias = -0.0004;
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xf4f4f5, 0.75);
      rimLight.position.set(-5.2, 3.6, -4.0);
      scene.add(rimLight);

      // Soft Studio Ground Contact Shadow on Neutral Light-Gray Cyclorama
      const groundShadow = createContactShadowGroup(2.35, -1.32);
      scene.add(groundShadow.group);

      // High-res 1024x1024 Sobel Normal Maps (Mipmapped + Max Anisotropy — ZERO blocky pixels)
      const fineTex = createPowderNormalTexture(renderer, 'fine');
      const coarseTex = createPowderNormalTexture(renderer, 'coarse');
      const brushedTex = createBrushedMetalTexture(renderer);
      texturesRef.current = { fine: fineTex, coarse: coarseTex };
      vector2CtorRef.current = THREE.Vector2;

      // 1. PAINTABLE POWDER-COATED SHEET STEEL MATERIAL (changes with RAL + finish)
      const powderMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(selectedRal.hex),
        roughness: selectedFinish.roughness,
        metalness: selectedFinish.metalness,
        clearcoat: selectedFinish.clearcoat,
        clearcoatRoughness: selectedFinish.clearcoatRoughness,
        normalMap:
          selectedFinish.grain === 'fine'
            ? fineTex
            : selectedFinish.grain === 'coarse'
              ? coarseTex
              : null,
        normalScale: new THREE.Vector2(selectedFinish.normalScale, selectedFinish.normalScale),
      });
      materialRef.current = powderMat;

      // 2. POLISHED CHROME CAM LOCK MATERIAL (stays gleaming chrome across all RAL choices!)
      const chromeMat = new THREE.MeshPhysicalMaterial({
        color: 0xf4f4f5,
        metalness: 0.96,
        roughness: 0.13,
        clearcoat: 0.35,
        clearcoatRoughness: 0.1,
      });

      // 3. BRUSHED STAINLESS STEEL HINGES & ALLEN BOLTS MATERIAL
      const stainlessMat = new THREE.MeshPhysicalMaterial({
        color: 0xd8d8dc,
        metalness: 0.92,
        roughness: 0.25,
        roughnessMap: brushedTex,
        bumpMap: brushedTex,
        bumpScale: 0.008,
      });

      // 4. MATTE BLACK EPDM RUBBER GASKET & CABLE GLAND GROMMETS
      const epdmRubberMat = new THREE.MeshStandardMaterial({
        color: 0x16161a,
        roughness: 0.92,
        metalness: 0.02,
      });

      // 5. DEEP SEAM SHADOW GAP MATERIAL
      const seamGapMat = new THREE.MeshStandardMaterial({
        color: 0x0c0c0e,
        roughness: 0.85,
        metalness: 0.05,
      });

      // Check optional custom .glb CAD override first
      let customModel: InstanceType<typeof THREE.Group> | null = null;
      if (glbUrl) {
        customModel = await loadOptionalGlb(glbUrl, powderMat);
      }

      const cabinetRoot = new THREE.Group();

      if (customModel) {
        cabinetRoot.add(customModel);
      } else {
        // =====================================================================
        // REALISTIC MULTI-PART INDUSTRIAL ELECTRICAL / KDS WALL CABINET
        // =====================================================================
        const cabW = 1.98;
        const cabH = 2.52;
        const cabD = 0.96;

        // Helper for planar UV projection on ExtrudeGeometry so 1024x1024 normal map is uniform
        const applyBoxUVs = (geo: InstanceType<typeof THREE.BufferGeometry>, scale = 0.44) => {
          geo.computeVertexNormals();
          const pos = geo.getAttribute('position');
          const nrm = geo.getAttribute('normal');
          const uv = geo.getAttribute('uv');
          if (
            !(pos instanceof THREE.BufferAttribute) ||
            !(nrm instanceof THREE.BufferAttribute) ||
            !(uv instanceof THREE.BufferAttribute)
          ) {
            return;
          }
          for (let i = 0; i < pos.count; i++) {
            const x = pos.getX(i);
            const y = pos.getY(i);
            const z = pos.getZ(i);
            const ax = Math.abs(nrm.getX(i));
            const ay = Math.abs(nrm.getY(i));
            const az = Math.abs(nrm.getZ(i));
            if (az >= ax && az >= ay) {
              uv.setXY(i, x * scale + 0.5, y * scale + 0.5);
            } else if (ax >= ay) {
              uv.setXY(i, z * scale + 0.5, y * scale + 0.5);
            } else {
              uv.setXY(i, x * scale + 0.5, z * scale + 0.5);
            }
          }
          uv.needsUpdate = true;
        };

        const roundedRectShape = (w: number, h: number, r: number) => {
          const s = new THREE.Shape();
          s.moveTo(-w / 2 + r, -h / 2);
          s.lineTo(w / 2 - r, -h / 2);
          s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
          s.lineTo(w / 2, h / 2 - r);
          s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
          s.lineTo(-w / 2 + r, h / 2);
          s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
          s.lineTo(-w / 2, -h / 2 + r);
          s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
          return s;
        };

        // 1. Main Formed Steel Cabinet Body Shell with Beveled Edges
        const bodyGeo = new THREE.ExtrudeGeometry(roundedRectShape(cabW, cabH, 0.05), {
          depth: cabD - 0.08,
          bevelEnabled: true,
          bevelThickness: 0.025,
          bevelSize: 0.025,
          bevelSegments: 4,
          curveSegments: 14,
        });
        bodyGeo.center();
        applyBoxUVs(bodyGeo);
        const bodyMesh = new THREE.Mesh(bodyGeo, powderMat);
        bodyMesh.position.z = -0.04;
        bodyMesh.castShadow = true;
        bodyMesh.receiveShadow = true;
        cabinetRoot.add(bodyMesh);

        // 2. Double-Folded Front Drip Flange Frame (Rain-channel lip around door perimeter)
        const flangeShape = roundedRectShape(cabW + 0.04, cabH + 0.04, 0.055);
        const flangeHole = new THREE.Path();
        const iw = cabW - 0.14;
        const ih = cabH - 0.14;
        flangeHole.moveTo(-iw / 2, -ih / 2);
        flangeHole.lineTo(iw / 2, -ih / 2);
        flangeHole.lineTo(iw / 2, ih / 2);
        flangeHole.lineTo(-iw / 2, ih / 2);
        flangeHole.closePath();
        flangeShape.holes.push(flangeHole);

        const flangeGeo = new THREE.ExtrudeGeometry(flangeShape, {
          depth: 0.075,
          bevelEnabled: true,
          bevelThickness: 0.014,
          bevelSize: 0.014,
          bevelSegments: 3,
          curveSegments: 12,
        });
        applyBoxUVs(flangeGeo);
        const flangeMesh = new THREE.Mesh(flangeGeo, powderMat);
        flangeMesh.position.z = cabD / 2 - 0.065;
        flangeMesh.castShadow = true;
        flangeMesh.receiveShadow = true;
        cabinetRoot.add(flangeMesh);

        // 3. True Recessed Shadow Gap + Continuous Matte Black EPDM Rubber Door Gasket
        const seamRecess = new THREE.Mesh(
          new THREE.BoxGeometry(cabW - 0.12, cabH - 0.12, 0.05),
          seamGapMat,
        );
        seamRecess.position.z = cabD / 2 - 0.01;
        cabinetRoot.add(seamRecess);

        const gasketShape = roundedRectShape(cabW - 0.12, cabH - 0.12, 0.03);
        const gasketHole = new THREE.Path();
        const gw = cabW - 0.19;
        const gh = cabH - 0.19;
        gasketHole.moveTo(-gw / 2, -gh / 2);
        gasketHole.lineTo(gw / 2, -gh / 2);
        gasketHole.lineTo(gw / 2, gh / 2);
        gasketHole.lineTo(-gw / 2, gh / 2);
        gasketHole.closePath();
        gasketShape.holes.push(gasketHole);
        const gasketGeo = new THREE.ExtrudeGeometry(gasketShape, {
          depth: 0.042,
          bevelEnabled: true,
          bevelThickness: 0.008,
          bevelSize: 0.008,
          bevelSegments: 2,
        });
        const gasketMesh = new THREE.Mesh(gasketGeo, epdmRubberMat);
        gasketMesh.position.z = cabD / 2 - 0.008;
        cabinetRoot.add(gasketMesh);

        // 4. Recessed Beveled Front Door Leaf (Paintable RAL steel, cleanly inset with shadow fuga)
        const doorW = cabW - 0.18;
        const doorH = cabH - 0.18;
        const doorGeo = new THREE.ExtrudeGeometry(roundedRectShape(doorW, doorH, 0.03), {
          depth: 0.07,
          bevelEnabled: true,
          bevelThickness: 0.018,
          bevelSize: 0.018,
          bevelSegments: 4,
          curveSegments: 12,
        });
        doorGeo.center();
        applyBoxUVs(doorGeo);
        const doorMesh = new THREE.Mesh(doorGeo, powderMat);
        doorMesh.position.z = cabD / 2 + 0.042;
        doorMesh.castShadow = true;
        doorMesh.receiveShadow = true;
        cabinetRoot.add(doorMesh);

        // 5. Real Pressed 3D Angled Ventilation Louvers (Lower Door + Side Cooling Banks)
        const doorLouverGeo = new THREE.BoxGeometry(0.92, 0.048, 0.048);
        const doorLouverSlotGeo = new THREE.BoxGeometry(0.9, 0.026, 0.022);
        for (let i = 0; i < 6; i++) {
          const ly = -0.58 - i * 0.095;
          const slot = new THREE.Mesh(doorLouverSlotGeo, seamGapMat);
          slot.position.set(0, ly - 0.02, cabD / 2 + 0.088);
          cabinetRoot.add(slot);

          const fin = new THREE.Mesh(doorLouverGeo, powderMat);
          fin.position.set(0, ly, cabD / 2 + 0.095);
          fin.rotation.x = 0.42;
          fin.castShadow = true;
          cabinetRoot.add(fin);
        }

        // Side-wall 3D angled cooling louvers (left & right walls)
        const sideLouverGeo = new THREE.BoxGeometry(0.04, 0.045, 0.46);
        const sideSlotGeo = new THREE.BoxGeometry(0.02, 0.024, 0.44);
        for (const side of [-1, 1]) {
          for (let i = 0; i < 5; i++) {
            const ly = 0.45 + i * 0.1;
            const sSlot = new THREE.Mesh(sideSlotGeo, seamGapMat);
            sSlot.position.set(side * (cabW / 2 + 0.02), ly - 0.016, -0.05);
            cabinetRoot.add(sSlot);

            const sFin = new THREE.Mesh(sideLouverGeo, powderMat);
            sFin.position.set(side * (cabW / 2 + 0.026), ly, -0.05);
            sFin.rotation.z = side * -0.4;
            sFin.castShadow = true;
            cabinetRoot.add(sFin);
          }
        }

        // 6. Two Multi-Part Brushed Stainless Steel Hinges (Left Door Edge — Bare Stainless!)
        const hingePlateGeo = new THREE.BoxGeometry(0.075, 0.24, 0.022);
        const hingeBarrelGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.24, 20);
        const hingePinGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.28, 14);
        for (const hy of [-0.74, 0.74]) {
          const hLeaf = new THREE.Mesh(hingePlateGeo, stainlessMat);
          hLeaf.position.set(-doorW / 2 + 0.02, hy, cabD / 2 + 0.092);
          hLeaf.castShadow = true;
          cabinetRoot.add(hLeaf);

          const hBarrel = new THREE.Mesh(hingeBarrelGeo, stainlessMat);
          hBarrel.position.set(-doorW / 2 - 0.025, hy, cabD / 2 + 0.075);
          hBarrel.castShadow = true;
          cabinetRoot.add(hBarrel);

          const hPin = new THREE.Mesh(hingePinGeo, chromeMat);
          hPin.position.set(-doorW / 2 - 0.025, hy, cabD / 2 + 0.075);
          cabinetRoot.add(hPin);
        }

        // 7. Polished Chrome Quarter-Turn Industrial Cam Lock (Right Door Edge — Mirror Chrome!)
        const lockGroup = new THREE.Group();
        lockGroup.position.set(doorW / 2 - 0.2, 0.08, cabD / 2 + 0.095);

        // EPDM rubber washer ring under chrome bezel
        const lockGasket = new THREE.Mesh(
          new THREE.CylinderGeometry(0.125, 0.132, 0.018, 32),
          epdmRubberMat,
        );
        lockGasket.rotation.x = Math.PI / 2;
        lockGroup.add(lockGasket);

        // Chrome outer stepped bezel collar
        const lockBezel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.112, 0.122, 0.042, 32),
          chromeMat,
        );
        lockBezel.rotation.x = Math.PI / 2;
        lockBezel.position.z = 0.018;
        lockBezel.castShadow = true;
        lockGroup.add(lockBezel);

        // Chrome inner turning cylinder core
        const lockCore = new THREE.Mesh(
          new THREE.CylinderGeometry(0.072, 0.076, 0.056, 28),
          chromeMat,
        );
        lockCore.rotation.x = Math.PI / 2;
        lockCore.position.z = 0.028;
        lockGroup.add(lockCore);

        // Dark recessed double-bit key slot + triangular center pin
        const lockRecess = new THREE.Mesh(
          new THREE.CylinderGeometry(0.054, 0.054, 0.015, 24),
          seamGapMat,
        );
        lockRecess.rotation.x = Math.PI / 2;
        lockRecess.position.z = 0.054;
        lockGroup.add(lockRecess);

        const lockKeyTab = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.022, 0.022), chromeMat);
        lockKeyTab.position.z = 0.056;
        lockGroup.add(lockKeyTab);

        cabinetRoot.add(lockGroup);

        // 8. Four Rear Stamped Wall-Mounting Brackets + 4 Visible Stainless Allen Socket-Head Bolts
        const bracketGeo = new THREE.BoxGeometry(0.24, 0.24, 0.032);
        const boltHeadGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.036, 20);
        const boltSocketGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.04, 6);

        const cornerCoords: Array<[number, number]> = [
          [-cabW / 2 - 0.08, cabH / 2 - 0.16],
          [cabW / 2 + 0.08, cabH / 2 - 0.16],
          [-cabW / 2 - 0.08, -cabH / 2 + 0.16],
          [cabW / 2 + 0.08, -cabH / 2 + 0.16],
        ];
        for (const [bx, by] of cornerCoords) {
          const brk = new THREE.Mesh(bracketGeo, stainlessMat);
          brk.position.set(bx, by, -cabD / 2 + 0.02);
          brk.castShadow = true;
          cabinetRoot.add(brk);

          const bolt = new THREE.Mesh(boltHeadGeo, stainlessMat);
          bolt.rotation.x = Math.PI / 2;
          bolt.position.set(bx, by, -cabD / 2 + 0.05);
          cabinetRoot.add(bolt);

          const sock = new THREE.Mesh(boltSocketGeo, seamGapMat);
          sock.rotation.x = Math.PI / 2;
          sock.position.set(bx, by, -cabD / 2 + 0.052);
          cabinetRoot.add(sock);
        }

        // 4 Front Stainless Allen Bolts on Lower Access/Gland Flange Corners
        const frontBoltCoords: Array<[number, number]> = [
          [-doorW / 2 + 0.12, doorH / 2 - 0.12],
          [doorW / 2 - 0.12, doorH / 2 - 0.12],
          [-doorW / 2 + 0.12, -doorH / 2 + 0.12],
          [doorW / 2 - 0.12, -doorH / 2 + 0.12],
        ];
        for (const [fx, fy] of frontBoltCoords) {
          const fBolt = new THREE.Mesh(
            new THREE.CylinderGeometry(0.032, 0.032, 0.028, 18),
            stainlessMat,
          );
          fBolt.rotation.x = Math.PI / 2;
          fBolt.position.set(fx, fy, cabD / 2 + 0.095);
          cabinetRoot.add(fBolt);

          const fHex = new THREE.Mesh(
            new THREE.CylinderGeometry(0.015, 0.015, 0.031, 6),
            seamGapMat,
          );
          fHex.rotation.x = Math.PI / 2;
          fHex.position.set(fx, fy, cabD / 2 + 0.097);
          cabinetRoot.add(fHex);
        }

        // 9. Bottom Recessed Cable Entry Plate + 3 EPDM Rubber Cable Glands
        const glandPlate = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.024, 0.34), stainlessMat);
        glandPlate.position.set(0, -cabH / 2 - 0.022, -0.05);
        cabinetRoot.add(glandPlate);

        const glandGeo = new THREE.CylinderGeometry(0.075, 0.082, 0.055, 22);
        for (const gx of [-0.32, 0, 0.32]) {
          const gland = new THREE.Mesh(glandGeo, epdmRubberMat);
          gland.position.set(gx, -cabH / 2 - 0.04, -0.05);
          cabinetRoot.add(gland);
        }
      }

      cabinetRoot.position.y = 0.02;
      scene.add(cabinetRoot);

      const ro = new ResizeObserver(() => {
        if (!mountRef.current) return;
        const w = Math.max(mountRef.current.clientWidth, 260);
        const h = Math.max(mountRef.current.clientHeight, 320);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      });
      ro.observe(mountRef.current);

      let rafId = 0;
      const animate = () => {
        if (cancelled) return;
        // STRICT: ZERO automatic rotation! Moves ONLY via user OrbitControls drag
        controls.update();
        renderer.render(scene, camera);
        rafId = window.requestAnimationFrame(animate);
      };
      animate();
      setReady(true);

      disposeAll = () => {
        window.cancelAnimationFrame(rafId);
        ro.disconnect();
        controls.dispose();
        groundShadow.dispose();
        fineTex.dispose();
        coarseTex.dispose();
        brushedTex.dispose();
        disposeEnv();
        renderer.dispose();
        materialRef.current = null;
        texturesRef.current = null;
        resetViewRef.current = null;
      };
    }

    initRalCabinetStudio().catch((err) => console.error('[RalConfigurator 3D]', err));

    return () => {
      cancelled = true;
      disposeAll?.();
    };
  }, [glbUrl]);

  const ralName = locale === 'sr' ? selectedRal.nameSr : selectedRal.nameEn;
  const finishName = locale === 'sr' ? selectedFinish.labelSr : selectedFinish.labelEn;

  const handleTransferToRfq = () => {
    const payload = {
      ralCode: selectedRal.code,
      finishId: selectedFinish.id,
    };
    try {
      sessionStorage.setItem('akustika_selected_ral', JSON.stringify(payload));
    } catch {
      // ignore storage restrictions
    }
    const url = new URL(routes.rfq, window.location.origin);
    url.searchParams.set('ral', selectedRal.code);
    url.searchParams.set('finish', selectedFinish.id);
    window.location.href = url.toString();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:items-stretch">
      {/* Left: Photorealistic HDRI-Lit Multi-Part Industrial Cabinet (Zero Auto-Rotation) */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        <div className="flex-1 min-h-[440px] rounded-xl border-[1.5px] border-[#34343B] bg-[#1C1C20] overflow-hidden flex flex-col">
          <div className="px-4 py-3 bg-[#141417] border-b border-[#2E2E34] flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-2 tech-code text-[#E4E4E7] font-semibold">
              <Rotate3d className="size-4 shrink-0 text-[#A1A1AA]" aria-hidden="true" />
              <span>
                {locale === 'sr'
                  ? '3D ELEKTRO / KDS ORMAR · HDRI STUDIO'
                  : '3D ELECTRICAL / KDS CABINET · HDRI STUDIO'}
              </span>
            </span>

            <div className="flex items-center gap-2.5">
              <span className="tech-code text-[#A1A1AA] hidden sm:inline">
                {selectedRal.code} · {finishName}
              </span>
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

          <div className="relative flex-1 min-h-[360px] bg-gradient-to-b from-[#ECECEF] via-[#E2E2E6] to-[#D4D4D8]">
            <div
              ref={mountRef}
              className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
              aria-label={`${selectedRal.code} ${ralName} — ${finishName}`}
            />

            {/* Subtle Corner Instruction Pill */}
            <div className="pointer-events-none absolute bottom-3 left-3 px-2.5 py-1 rounded bg-[#121215]/90 backdrop-blur-xs border border-[#34343B] text-xs font-medium text-[#E4E4E7]">
              {locale === 'sr'
                ? 'Prevucite mišem za rotaciju 360°'
                : 'Drag with mouse for 360° orbit'}
            </div>

            <div className="pointer-events-none absolute bottom-3 right-3 px-2.5 py-1 rounded bg-[#121215]/90 backdrop-blur-xs border border-[#34343B] tech-code text-xs text-[#E4E4E7]">
              {locale === 'sr'
                ? 'Hrom brava · Prohrom šarke · EPDM'
                : 'Chrome lock · Stainless hinges · EPDM'}
            </div>

            {!ready && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-xs text-[#111113]">
                <Loader2 className="size-5 animate-spin text-[#1B2475]" aria-hidden="true" />
                <span>
                  {locale === 'sr' ? 'Učitavanje 3D HDRI ormara...' : 'Loading 3D HDRI cabinet...'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Calibration Disclaimer */}
        <div
          role="note"
          className="flex items-start gap-3 p-4 rounded-lg bg-[#1C1C20] border-[1.5px] border-[#34343B] text-xs sm:text-sm text-[#A1A1AA]"
        >
          <Info className="size-4 text-[#A1A1AA] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed max-w-[54ch]">{t.disclaimer}</p>
        </div>
      </div>

      {/* Right: 11 RAL Classic Shades + 5 Surface Finishes on Crisp Pure White Card */}
      <div className="lg:col-span-5 bg-white border-[1.5px] border-[#C8C8CE] shadow-md rounded-xl p-6 flex flex-col justify-between gap-6">
        <div className="space-y-6">
          {/* Active Shade Readout */}
          <div className="flex items-center gap-3.5 pb-4 border-b border-[#E4E4E7]">
            <span
              className="size-12 rounded-md border border-[#C8C8CE] shadow-inner shrink-0"
              style={{ backgroundColor: selectedRal.hex }}
              aria-hidden="true"
            />
            <div>
              <div className="text-xs text-[#4A4A52] font-medium">{t.selectedShade}</div>
              <div className="font-display text-lg font-bold text-[#111113]">
                {selectedRal.code} — {ralName}
              </div>
              <div className="tech-code text-xs text-[#4A4A52]">{selectedRal.hex}</div>
            </div>
          </div>

          {/* 11 RAL Classic Swatch Grid */}
          <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-4 gap-2">
            {SITE_CONFIG.ralColors.map((shade) => {
              const active = shade.code === selectedRal.code;
              return (
                <button
                  key={shade.code}
                  type="button"
                  onClick={() => setSelectedRal(shade)}
                  className={cn(
                    'flex flex-col items-start p-2 rounded-md border transition-all cursor-pointer text-left',
                    active
                      ? 'border-[#1B2475] bg-[#F4F4F5] ring-1 ring-[#1B2475]'
                      : 'border-[#D4D4D8] bg-[#FAFAFA] hover:border-[#1B2475]',
                  )}
                >
                  <span
                    className="w-full h-7 rounded-[3px] border border-black/20 flex items-center justify-center mb-1.5"
                    style={{ backgroundColor: shade.hex }}
                  >
                    {active && (
                      <Check
                        className={cn('size-4', shade.isDark ? 'text-white' : 'text-[#111113]')}
                        aria-hidden="true"
                      />
                    )}
                  </span>
                  <span className="tech-code text-xs font-bold text-[#111113] leading-tight">
                    {shade.code.replace('RAL ', '')}
                  </span>
                  <span className="text-xs text-[#4A4A52] truncate w-full">
                    {locale === 'sr' ? shade.nameSr : shade.nameEn}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 5 Surface Finishes */}
          <div className="space-y-2.5">
            <div className="text-xs font-display font-bold uppercase tracking-wider text-[#111113]">
              {t.finishLabel}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {SITE_CONFIG.powderFinishes.map((fin) => {
                const active = fin.id === selectedFinish.id;
                return (
                  <button
                    key={fin.id}
                    type="button"
                    onClick={() => setSelectedFinish(fin)}
                    className={cn(
                      'px-3 py-2 rounded-md border text-left transition-all cursor-pointer',
                      active
                        ? 'bg-[#1B2475] border-[#1B2475] text-white'
                        : 'bg-[#F4F4F5] border-[#D4D4D8] text-[#111113] hover:border-[#1B2475]',
                    )}
                  >
                    <div className="font-display text-xs font-semibold leading-tight">
                      {locale === 'sr' ? fin.labelSr : fin.labelEn}
                    </div>
                    <div
                      className={cn(
                        'tech-code text-xs mt-0.5',
                        active ? 'text-[#E4E4E7]' : 'text-[#4A4A52]',
                      )}
                    >
                      {fin.glossLabel}
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#4A4A52] leading-relaxed pt-1">
              {locale === 'sr' ? selectedFinish.descriptionSr : selectedFinish.descriptionEn}
            </p>
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-[#E4E4E7]">
          <div className="text-xs space-y-1">
            <div className="font-semibold text-[#1B2475]">{t.applicationLabel}:</div>
            <div className="text-[#111113]">
              {locale === 'sr' ? selectedRal.applicationSr : selectedRal.applicationEn}
            </div>
          </div>

          <button
            type="button"
            onClick={handleTransferToRfq}
            className="ak-btn-primary w-full justify-center cursor-pointer"
          >
            <span>{t.transferBtn}</span>
            <ArrowRight className="ak-arrow size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
