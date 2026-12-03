import * as THREE from 'three';

// Add a new entry here to add a new car to the picker.
export const CARS = [
  { id: 'lightning', name: 'Lightning McQueen', color: 0xd81e1e, accent: 0xffd21f, number: '95', eyes: '#2b7fd9', type: 'racer' },
  { id: 'storm', name: 'Jackson Storm', color: 0x1b1c24, accent: 0x2b6cff, number: '20', eyes: '#7d8fa8', type: 'racer', lid: 'angry' },
  { id: 'cruz', name: 'Cruz Ramirez', color: 0xffc917, accent: 0x1565d8, number: '51', eyes: '#7a4a1e', type: 'racer' },
  { id: 'king', name: 'The King', color: 0x2aa7e0, accent: 0xffd21f, number: '43', eyes: '#2b5fa8', type: 'racer' },
  { id: 'chick', name: 'Chick Hicks', color: 0x3aa845, accent: 0xffe24a, number: '86', eyes: '#3d8a8a', type: 'racer', lid: 'angry' },
  { id: 'francesco', name: 'Francesco Bernoulli', color: 0xd81e1e, accent: 0xffffff, number: '1', eyes: '#7a4a1e', type: 'racer' },
  { id: 'mater', name: 'Mater', color: 0x8a5a2b, accent: 0x5fb4a8, number: '', eyes: '#4c9a3a', type: 'truck' },
  { id: 'sally', name: 'Sally', color: 0x7fb8e6, accent: 0xffffff, number: '', eyes: '#2b7fd9', type: 'coupe' },
];

export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const css = (hex) => '#' + new THREE.Color(hex).getHexString();

export function eyesTex(irisColor, lidColor, angry = false) {
  return canvasTex(256, 96, (c, w, h) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, w, h);
    for (const cx of [80, 176]) {
      c.fillStyle = irisColor;
      c.beginPath(); c.arc(cx, 56, 27, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#111';
      c.beginPath(); c.arc(cx, 56, 13, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff';
      c.beginPath(); c.arc(cx + 9, 46, 6, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = lidColor;
    if (angry) {
      c.beginPath();
      c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, 16); c.lineTo(w / 2, 44); c.lineTo(0, 16);
      c.fill();
    } else {
      c.fillRect(0, 0, w, 16);
    }
  });
}

function mouthTex(spec) {
  return canvasTex(256, 64, (c, w, h) => {
    c.fillStyle = css(spec.color);
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a1a1a';
    c.beginPath();
    c.moveTo(48, 14);
    c.quadraticCurveTo(w / 2, spec.lid === 'angry' ? 44 : 78, w - 48, 14);
    c.closePath();
    c.fill();
    c.fillStyle = '#fff';
    if (spec.type === 'truck') {
      c.fillRect(108, 14, 18, 22);
      c.fillRect(130, 14, 18, 22);
    } else {
      c.fillRect(70, 14, w - 140, 9);
    }
  });
}

function numberTex(spec) {
  return canvasTex(128, 128, (c) => {
    c.font = '900 92px Arial Black, Arial, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineWidth = 10;
    c.strokeStyle = '#111';
    c.strokeText(spec.number, 64, 68);
    c.fillStyle = css(spec.accent);
    c.fillText(spec.number, 64, 68);
  });
}

// Builds a low-poly car. Front of the car points toward +Z.
export function makeCar(spec) {
  const g = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color: spec.color, roughness: 0.35, metalness: 0.25 });
  const accent = new THREE.MeshStandardMaterial({ color: spec.accent, roughness: 0.4 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.6 });
  const truck = spec.type === 'truck';
  const add = (geo, mat, x, y, z) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };

  // Body + nose
  add(new THREE.BoxGeometry(2.1, 0.65, 4.4), paint, 0, 0.75, 0);
  add(new THREE.BoxGeometry(1.9, 0.25, 1.5), paint, 0, 1.15, 1.3);

  // Cabin
  const cabH = truck ? 1.0 : 0.65;
  const cabD = truck ? 1.5 : 2.0;
  const cabZ = truck ? 0.3 : -0.35;
  const cabY = 1.08 + cabH / 2;
  add(new THREE.BoxGeometry(1.75, cabH, cabD), paint, 0, cabY, cabZ);

  // Windshield eyes (the Cars look!)
  const eyes = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, cabH * 0.86),
    new THREE.MeshBasicMaterial({ map: eyesTex(spec.eyes, css(spec.color), spec.lid === 'angry') }),
  );
  eyes.position.set(0, cabY, cabZ + cabD / 2 + 0.01);
  g.add(eyes);

  // Rear + side windows
  const rear = add(new THREE.PlaneGeometry(1.5, cabH * 0.7), dark, 0, cabY, cabZ - cabD / 2 - 0.01);
  rear.rotation.y = Math.PI;
  for (const s of [-1, 1]) {
    const w = add(new THREE.PlaneGeometry(cabD * 0.8, cabH * 0.6), dark, s * 0.885, cabY + 0.03, cabZ);
    w.rotation.y = (s * Math.PI) / 2;
  }

  // Smile on the front bumper
  const mouth = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.5), new THREE.MeshBasicMaterial({ map: mouthTex(spec) }));
  mouth.position.set(0, 0.74, 2.21);
  g.add(mouth);

  // Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.42, 18);
  wheelGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.44, 10);
  hubGeo.rotateZ(Math.PI / 2);
  const hubMat = new THREE.MeshStandardMaterial({ color: truck ? 0x9a8a70 : 0xd9d9de, metalness: 0.6, roughness: 0.3 });
  const wheels = [];
  for (const [x, z] of [[-1.1, 1.4], [1.1, 1.4], [-1.1, -1.4], [1.1, -1.4]]) {
    const w = add(wheelGeo, dark, x, 0.5, z);
    w.add(new THREE.Mesh(hubGeo, hubMat));
    wheels.push(w);
  }
  g.userData.wheels = wheels;

  if (spec.type === 'racer') {
    add(new THREE.BoxGeometry(2.1, 0.1, 0.55), accent, 0, 1.6, -2.0);
    for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.1, 0.5, 0.3), paint, s * 0.8, 1.32, -2.0);
    // side stripe
    for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.02, 0.14, 3.4), accent, s * 1.06, 0.6, 0);
  }

  if (truck) {
    // Tow boom and hook
    const boom = add(new THREE.BoxGeometry(0.16, 2.4, 0.16), accent, 0, 1.9, -1.5);
    boom.rotation.x = -0.6;
    add(new THREE.BoxGeometry(0.06, 0.9, 0.06), dark, 0, 2.35, -2.18);
    const hook = add(new THREE.TorusGeometry(0.16, 0.05, 6, 12, Math.PI * 1.4), dark, 0, 1.8, -2.18);
    hook.rotation.y = Math.PI / 2;
    add(new THREE.BoxGeometry(1.9, 0.3, 1.8), paint, 0, 1.2, -1.3);
  }

  if (spec.number) {
    const mat = new THREE.MeshBasicMaterial({ map: numberTex(spec), transparent: true });
    for (const s of [-1, 1]) {
      const n = add(new THREE.PlaneGeometry(0.95, 0.95), mat, s * 1.065, 0.82, 0.1);
      n.rotation.y = (s * Math.PI) / 2;
    }
    const roof = add(new THREE.PlaneGeometry(1.2, 1.2), mat, 0, cabY + cabH / 2 + 0.01, cabZ);
    roof.rotation.set(-Math.PI / 2, 0, Math.PI);
  }

  // Soft blob shadow
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(2.6, 20),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(0.62, 1, 1);
  shadow.position.y = 0.2;
  g.add(shadow);

  return g;
}
