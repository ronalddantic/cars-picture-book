// Ready-made scenery models (public/models, all CC0, by Kenney: see LICENSE.txt in that folder).
// They load in the background and pop into the world when they arrive, so the game never waits for them.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
const cache = new Map();

// One model, flattened to a list of { geometry, material, matrix } parts. The model is moved so that it
// stands on the ground with its middle at the origin. `long` models (rails, fences) are also turned to
// run along x and stretched to be exactly 1 long, so a placement's scale is its real length.
function load(name, long) {
  const key = name + (long ? '|long' : '');
  if (!cache.has(key)) {
    cache.set(key, loader.loadAsync(`${import.meta.env.BASE_URL}models/${name}.glb`).then((gltf) => {
      gltf.scene.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(gltf.scene);
      const size = box.getSize(new THREE.Vector3());
      const mid = box.getCenter(new THREE.Vector3());
      const fix = new THREE.Matrix4().makeTranslation(-mid.x, -box.min.y, -mid.z);
      if (long) {
        const turn = size.z > size.x;
        fix.premultiply(new THREE.Matrix4().makeRotationY(turn ? Math.PI / 2 : 0));
        const len = Math.max(size.x, size.z);
        fix.premultiply(new THREE.Matrix4().makeScale(1 / len, 1 / size.y, 1 / Math.max(0.001, Math.min(size.x, size.z))));
      }
      const parts = [];
      gltf.scene.traverse((o) => {
        if (o.isMesh) parts.push({ geometry: o.geometry, material: o.material, matrix: fix.clone().multiply(o.matrixWorld) });
      });
      return parts;
    }));
  }
  return cache.get(key);
}

// kit.add(name, spots, opts) puts copies of a model in the world.
//   spots: [{ x, z, y = 0, ry = 0, s = 1 or [sx, sy, sz] }, ...]
//   opts.tint: { materialName: colour } repaints parts (the packs use pastel greens; the desert wants reds)
//   opts.long: see load() above.   opts.cast = false: no shadow.
export function createKit(scene, onArrive = () => {}) {
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  return {
    add(name, spots, { tint = {}, long = false, cast = true, glow = 0 } = {}) {
      if (!spots.length) return;
      load(name, long).then((parts) => {
        for (const part of parts) {
          const material = part.material.clone();
          material.metalness = 0; // the packs mark everything as metal, which turns black without reflections
          material.roughness = 0.85;
          if (tint[material.name] !== undefined) material.color.set(tint[material.name]);
          if (glow) { material.emissive = material.color.clone(); material.emissiveIntensity = glow; material.emissiveMap = material.map; }
          const mesh = new THREE.InstancedMesh(part.geometry, material, spots.length);
          spots.forEach((p, i) => {
            const s = p.s ?? 1;
            if (Array.isArray(s)) scl.set(s[0], s[1], s[2]); else scl.setScalar(s);
            m.compose(pos.set(p.x, p.y || 0, p.z), q.setFromAxisAngle(up, p.ry || 0), scl).multiply(part.matrix);
            mesh.setMatrixAt(i, m);
          });
          mesh.castShadow = cast;
          mesh.receiveShadow = true;
          mesh.frustumCulled = false; // copies are spread all over the map
          scene.add(mesh);
        }
        onArrive();
      }).catch((err) => console.warn(`Scenery model "${name}" did not load`, err));
    },
  };
}
