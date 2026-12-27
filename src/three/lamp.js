import * as THREE from 'three';

/**
 * A mushroom lamp built from code, so there is no model to download.
 * Every part knows how far it travels when the lamp is taken apart.
 */
export function createLamp(color = '#ff5a1f') {
  const lamp = new THREE.Group();
  const V = (x, y) => new THREE.Vector2(x, y);
  const lathe = (pts, seg = 72) => new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(48), seg);

  const body = new THREE.MeshPhysicalMaterial({ color, roughness: 0.55, side: THREE.DoubleSide });
  const metal = new THREE.MeshStandardMaterial({ color: '#d9d2c8', metalness: 1, roughness: 0.24 });
  const glow = new THREE.MeshStandardMaterial({ color: '#fff3e2', emissive: '#ffb46b', emissiveIntensity: 2.4, roughness: 0.4 });

  const parts = [];
  const add = (geometry, material, y, travel) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.y = y;
    mesh.userData = { y, travel };
    lamp.add(mesh); parts.push(mesh);
    return mesh;
  };

  add(new THREE.CylinderGeometry(0.66, 0.7, 0.05, 72), metal, -1.5, -0.75);
  add(lathe([V(0.68, 0), V(0.66, 0.14), V(0.42, 0.3), V(0.2, 0.42), V(0.13, 0.6)]), body, -1.47, -0.5);
  add(new THREE.CylinderGeometry(0.12, 0.12, 1.25, 40), metal, -0.35, -0.12);
  add(new THREE.TorusGeometry(0.2, 0.05, 20, 64).rotateX(Math.PI / 2), body, 0.22, 0.1);
  add(new THREE.CylinderGeometry(0.2, 0.15, 0.16, 40), metal, 0.34, 0.28);
  add(new THREE.SphereGeometry(0.27, 40, 32), glow, 0.62, 0.55);
  add(lathe([V(1.16, 0), V(1.14, 0.16), V(0.98, 0.46), V(0.62, 0.74), V(0.24, 0.86), V(0.001, 0.88)], 96), body, 0.36, 1.05);
  add(new THREE.TorusGeometry(1.16, 0.018, 12, 120).rotateX(Math.PI / 2), metal, 0.36, 0.86);
  add(new THREE.SphereGeometry(0.075, 24, 20), metal, 1.27, 1.45);

  const bulbLight = new THREE.PointLight('#ffb070', 9, 7, 1.8);
  parts[5].add(bulbLight);

  const looks = {
    matte: { roughness: 0.62, metalness: 0, clearcoat: 0, transmission: 0, thickness: 0 },
    gloss: { roughness: 0.18, metalness: 0, clearcoat: 1, transmission: 0, thickness: 0 },
    metal: { roughness: 0.26, metalness: 1, clearcoat: 0, transmission: 0, thickness: 0 },
    glass: { roughness: 0.12, metalness: 0, clearcoat: 1, transmission: 0.55, thickness: 0.2 },
  };

  return {
    group: lamp, body,
    setMaterial(name) { Object.assign(body, looks[name]); body.needsUpdate = true; },
    /** 0 = assembled, 1 = fully apart. */
    explode(v) { parts.forEach((p) => { p.position.y = p.userData.y + p.userData.travel * v; p.rotation.y = p.userData.travel * v * 0.9; }); },
    /** 0 = off, 1 = full brightness. */
    glow(v) { glow.emissiveIntensity = v * 3.4; bulbLight.intensity = v * 13; },
    hue(h) { body.color.setHSL(h, 0.9, 0.55); bulbLight.color.setHSL((h + 0.5) % 1, 1, 0.6); },
  };
}
