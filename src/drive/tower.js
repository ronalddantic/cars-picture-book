// The scoring tower in the middle of the speedway: shows the lap number on top and
// the race order below it, like the big pylon at a Piston Cup race.
import * as THREE from 'three';

const W = 256;
const H = 1024;

export function buildTower(scene, world, x, z) {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.MeshBasicMaterial({ map: tex }); // unlit, so it glows at night
  const dark = new THREE.MeshStandardMaterial({ color: 0x23252f, roughness: 0.6 });
  const g = new THREE.Group();

  const post = new THREE.Mesh(new THREE.BoxGeometry(5.4, 24, 5.4), dark);
  post.position.y = 12;
  g.add(post);
  for (let i = 0; i < 4; i++) { // a screen on every side, so it can be read from anywhere on the track
    const p = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 19.2), screen);
    const a = (i * Math.PI) / 2;
    p.position.set(Math.sin(a) * 2.72, 13.4, Math.cos(a) * 2.72);
    p.rotation.y = a;
    g.add(p);
  }
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 3.9, 3, 4), new THREE.MeshStandardMaterial({ color: 0xffc81f, metalness: 0.7, roughness: 0.3 }));
  cap.position.y = 25.5;
  cap.rotation.y = Math.PI / 4;
  g.add(cap);
  g.position.set(x, 0, z);
  scene.add(g);
  world.colliders.push({ x, z, r: 4 });

  let shown = '';
  return {
    // lap: number. rows: race order, [{ label, color, me }]
    set(lap, rows) {
      const key = lap + '|' + rows.map((r) => r.label + (r.me ? '*' : '')).join(',');
      if (key === shown) return;
      shown = key;
      c.fillStyle = '#101218';
      c.fillRect(0, 0, W, H);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#ffd21f';
      c.font = '900 64px Arial Black, Arial, sans-serif';
      c.fillText('LAP', W / 2, 62);
      c.fillStyle = '#fff';
      c.font = `900 ${lap > 99 ? 110 : 150}px Arial Black, Arial, sans-serif`;
      c.fillText(String(lap), W / 2, 190);
      rows.slice(0, 6).forEach((r, i) => {
        const y = 290 + i * 120;
        c.fillStyle = r.me ? '#ffd21f' : '#2a2d3a'; // the player's row is lit up
        c.fillRect(10, y, W - 20, 108);
        c.fillStyle = r.me ? '#101218' : '#fff';
        c.font = '900 60px Arial Black, Arial, sans-serif';
        c.fillText(String(i + 1), 50, y + 58);
        c.fillStyle = r.color;
        c.beginPath();
        c.roundRect(92, y + 12, 146, 84, 16);
        c.fill();
        c.lineWidth = 5;
        c.strokeStyle = '#fff';
        c.stroke();
        c.fillStyle = '#fff';
        c.strokeStyle = '#101218';
        c.lineWidth = 7;
        c.font = '900 66px Arial Black, Arial, sans-serif';
        c.strokeText(r.label, 165, y + 58);
        c.fillText(r.label, 165, y + 58);
      });
      tex.needsUpdate = true;
    },
  };
}
