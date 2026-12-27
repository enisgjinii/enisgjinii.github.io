import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createStage } from './stage.js';
import { createLamp } from './lamp.js';
import { reduced } from '../modules/env.js';

const rooms = {
  day: { bg: '#e9e1d5', env: 1, key: 2.6, tint: '#ffffff' },
  dusk: { bg: '#4a2f27', env: 0.42, key: 1.3, tint: '#ffb48a' },
  night: { bg: '#17141a', env: 0.2, key: 0.5, tint: '#a9b4d8' },
};

/** Live configurator. `state` comes from the form and is eased every frame. */
export function initPlayground(host) {
  const stage = createStage(host, { fov: 34, distance: 8 });
  const { renderer, scene, camera } = stage;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  camera.position.set(0, 0.7, 8);

  const lamp = createLamp();
  lamp.group.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  scene.add(lamp.group);
  scene.background = new THREE.Color(rooms.dusk.bg);
  scene.fog = new THREE.Fog(rooms.dusk.bg, 9, 16);

  const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: rooms.dusk.bg, roughness: 0.85 }));
  floor.position.y = -1.53; floor.receiveShadow = true;
  scene.add(floor);
  const key = new THREE.DirectionalLight('#fff', 1.3); key.position.set(-3, 6, 4); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.camera.left = key.shadow.camera.bottom = -4; key.shadow.camera.right = key.shadow.camera.top = 4; key.shadow.radius = 5; key.shadow.bias = -0.0008;
  scene.add(key);

  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableZoom: false, enablePan: false, enableDamping: true, minPolarAngle: 0.7, maxPolarAngle: 1.62, autoRotate: !reduced, autoRotateSpeed: 0.8 });
  renderer.domElement.style.touchAction = 'pan-y'; // keep page scrolling on phones
  controls.addEventListener('start', () => { controls.autoRotate = false; });

  const state = { color: '#ff5a1f', material: 'matte', light: 'dusk', glow: 0.7, explode: 0 };
  const now = { env: 0.42, glow: 0.7, explode: 0 }, target = new THREE.Color(), bg = new THREE.Color(), tint = new THREE.Color();
  stage.onResize = (w, h) => { camera.fov = w / h < 0.9 ? 44 : 34; };

  let disco = 0;
  addEventListener('disco', () => { disco = performance.now() / 1000 + 9; });
  stage.onFrame = (time, dt) => {
    const k = 1 - Math.exp(-dt * 7), room = rooms[state.light];
    if (time < disco) lamp.hue((time * 0.8) % 1); else lamp.body.color.lerp(target.set(state.color), k);
    scene.background.lerp(bg.set(room.bg), k); scene.fog.color.copy(scene.background); floor.material.color.copy(scene.background);
    now.env += (room.env - now.env) * k; scene.environmentIntensity = now.env;
    key.intensity += (room.key - key.intensity) * k; key.color.lerp(tint.set(room.tint), k);
    now.glow += (state.glow - now.glow) * k; lamp.glow(now.glow);
    now.explode += (state.explode - now.explode) * k; lamp.explode(now.explode * 0.8);
    lamp.group.position.y = now.explode * 0.6; lamp.group.scale.setScalar(1 - now.explode * 0.28);
    controls.update(dt);
  };
  return { set(next) { if (next.material !== state.material) lamp.setMaterial(next.material); Object.assign(state, next); } };
}
