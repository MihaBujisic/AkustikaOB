import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/**
 * Loads the local CC0 Poly Haven Studio HDRI (/hdri/studio.hdr) into a pre-filtered PMREM
 * environment map for realistic metallic & powder-coat reflections, falling back cleanly
 * to Three.js RoomEnvironment if the file cannot be fetched.
 */
export async function applyStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  hdrUrl = '/hdri/studio.hdr',
): Promise<() => void> {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  let envRT: THREE.WebGLRenderTarget | null = null;

  try {
    const loader = new HDRLoader();
    const hdrTexture = await loader.loadAsync(hdrUrl);
    hdrTexture.mapping = THREE.EquirectangularReflectionMapping;
    envRT = pmrem.fromEquirectangular(hdrTexture);
    hdrTexture.dispose();
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.88;
  } catch {
    const room = new RoomEnvironment();
    envRT = pmrem.fromScene(room, 0.04);
    room.dispose();
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.85;
  } finally {
    pmrem.dispose();
  }

  return () => {
    envRT?.dispose();
  };
}

/**
 * Creates a soft baked radial contact shadow disc that sits beneath studio 3D hardware
 * on a light architectural steel stage, paired with real ShadowMaterial cast shadows.
 */
export function createContactShadowGroup(
  radius = 2.6,
  yPos = -1.25,
): { group: THREE.Group; dispose: () => void } {
  const group = new THREE.Group();

  // Soft baked radial ambient occlusion shadow under the object
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.24)');
    grad.addColorStop(0.45, 'rgba(15, 23, 42, 0.11)');
    grad.addColorStop(0.78, 'rgba(15, 23, 42, 0.03)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const aoTex = new THREE.CanvasTexture(canvas);
  const aoGeo = new THREE.PlaneGeometry(radius * 2, radius * 2);
  const aoMat = new THREE.MeshBasicMaterial({
    map: aoTex,
    transparent: true,
    depthWrite: false,
  });
  const aoMesh = new THREE.Mesh(aoGeo, aoMat);
  aoMesh.rotation.x = -Math.PI / 2;
  aoMesh.position.y = yPos;
  group.add(aoMesh);

  // Real directional shadow catcher plane directly on top
  const shadowGeo = new THREE.CircleGeometry(radius * 1.4, 48);
  const shadowMat = new THREE.ShadowMaterial({ opacity: 0.2 });
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = yPos + 0.002;
  shadowMesh.receiveShadow = true;
  group.add(shadowMesh);

  return {
    group,
    dispose: () => {
      aoTex.dispose();
      aoGeo.dispose();
      aoMat.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
    },
  };
}

/**
 * Optional drop-in GLB loader hook for future CAD-exported models in /models/*.glb.
 * Automatically binds `paintableMaterial` to meshes whose name contains "paintable",
 * "body", or "door", leaving bare chrome locks, stainless hinges, and gaskets intact.
 */
export async function loadOptionalGlb(
  glbUrl: string,
  paintableMaterial?: THREE.Material,
): Promise<THREE.Group | null> {
  try {
    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync(glbUrl);
    const root = gltf.scene;
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        if (
          paintableMaterial &&
          /paintable|body|door|shell|panel/i.test(mesh.name)
        ) {
          mesh.material = paintableMaterial;
        }
      }
    });
    return root;
  } catch {
    return null;
  }
}
