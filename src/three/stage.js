import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/** Renderer, camera, reflections and a loop that sleeps when off screen. */
export function createStage(host, { fov = 32, distance = 9, maxDpr = 1.75 } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, maxDpr));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 50);
  camera.position.z = distance;

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const stage = { renderer, scene, camera, onFrame: null, onResize: null };
  new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; stage.onResize?.(w, h); camera.updateProjectionMatrix();
  }).observe(host);

  let visible = false, last = 0;
  const loop = (time) => { const dt = Math.min((time - last) / 1000, 0.05); last = time; stage.onFrame?.(time / 1000, dt); renderer.render(scene, camera); };
  const sync = () => renderer.setAnimationLoop(visible && !document.hidden ? loop : null);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(host);
  document.addEventListener('visibilitychange', sync);
  return stage;
}
