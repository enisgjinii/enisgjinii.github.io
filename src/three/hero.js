import * as THREE from 'three';
import { createStage } from './stage.js';
import { createLamp } from './lamp.js';
import { reduced } from '../modules/env.js';

/** The hero lamp: leans towards the pointer and comes apart as you scroll. */
export function initHeroScene(host) {
  const stage = createStage(host);
  const { scene, camera } = stage;
  const lamp = createLamp();
  lamp.setMaterial('gloss'); lamp.glow(0.75);

  const rig = new THREE.Group();
  rig.add(lamp.group);
  scene.add(rig);

  const key = new THREE.DirectionalLight('#fff1e0', 2.2); key.position.set(-4, 5, 6);
  const rim = new THREE.DirectionalLight('#ff8a5a', 3); rim.position.set(5, 2, -4);
  scene.add(key, rim);

  // Dust drifting through the light.
  const N = matchMedia('(max-width: 820px)').matches ? 160 : 420;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 16; pos[i * 3 + 1] = (Math.random() - 0.5) * 9; pos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1; }
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)), new THREE.PointsMaterial({ color: '#ffb48f', size: 0.028, transparent: true, opacity: 0.7, depthWrite: false }));
  scene.add(dust);

  const applyTheme = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    scene.environmentIntensity = dark ? 0.35 : 0.9;
    dust.material.color.set(dark ? '#ffb48f' : '#b23200');
  };
  applyTheme(); addEventListener('themechange', applyTheme);

  let scale = 1, home = 0, centre = 0;
  stage.onResize = (w, h) => {
    const wide = w / h > 1;
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    home = half * (w / h) * (wide ? 0.46 : 0.12);
    centre = wide ? home * 0.35 : 0;
    rig.position.y = wide ? 0.1 : half * 0.42;
    rig.userData.y = rig.position.y;
    scale = wide ? 1.22 : 0.72;
  };

  const mouse = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; }, { passive: true });
  let disco = 0;
  addEventListener('disco', () => { disco = performance.now() / 1000 + 9; });

  let open = 0, spin = 0;
  stage.onFrame = (time, dt) => {
    const k = 1 - Math.exp(-dt * 6);
    const progress = Math.min(scrollY / (innerHeight * 0.8), 1);
    open += (progress - open) * k;
    if (!reduced) spin += dt * 0.25;
    lamp.explode(open * 0.85);
    // Drift to the centre and tip over while opening, so every part is visible.
    rig.position.x = home + (centre - home) * open;
    rig.position.y = rig.userData.y * (1 - open) - open * 0.25;
    rig.scale.setScalar(scale * (1 - open * 0.3));
    rig.rotation.y = spin + (reduced ? 0 : mouse.x * 1.1);
    rig.rotation.x += ((reduced ? 0.12 : 0.12 + mouse.y * 0.5) + open * 0.25 - rig.rotation.x) * k;
    rig.rotation.z += (-0.16 - open * 0.75 - rig.rotation.z) * k;
    dust.rotation.y = spin * 0.12; dust.position.y = open * 2;
    if (time < disco) lamp.hue((time * 0.8) % 1);
    else if (disco) { disco = 0; lamp.body.color.set('#ff5a1f'); }
  };
}
