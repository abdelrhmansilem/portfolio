/* ============================================================
   Abdelrhman Salim (0x_s1lem) — Real-Time 3D Security Core
   Three.js 0.161.0 WebGL · Alpha over Editorial Wordmark
   ============================================================ */
import * as THREE from 'three';

const canvas = document.getElementById('hero-3d');
const hero = document.getElementById('hero');
const wordmark = document.getElementById('hero-wordmark');

if (canvas && hero) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0.15, 6.2);

  // Mood palettes (live-interpolated)
  const MOODS = {
    crimson: {
      accent: new THREE.Color('#FF2B3A'),
      deep: new THREE.Color('#8A0813'),
      rim: new THREE.Color('#FF5260'),
      bgCore: new THREE.Color('#3B0409'),
      particle: new THREE.Color('#FF6B76')
    },
    emerald: {
      accent: new THREE.Color('#34D399'),
      deep: new THREE.Color('#065F46'),
      rim: new THREE.Color('#6EE7B7'),
      bgCore: new THREE.Color('#042B20'),
      particle: new THREE.Color('#A7F3D0')
    },
    obsidian: {
      accent: new THREE.Color('#E5E7EB'),
      deep: new THREE.Color('#4B5563'),
      rim: new THREE.Color('#FFFFFF'),
      bgCore: new THREE.Color('#18181B'),
      particle: new THREE.Color('#D1D5DB')
    }
  };

  let targetMood = MOODS.crimson;
  const curAccent = MOODS.crimson.accent.clone();
  const curRim = MOODS.crimson.rim.clone();
  const curDeep = MOODS.crimson.deep.clone();
  const curParticle = MOODS.crimson.particle.clone();

  // Studio Lighting (key light tracks cursor!)
  const ambient = new THREE.AmbientLight(0xffffff, 0.35);
  scene.add(ambient);

  const keyLight = new THREE.PointLight(0xff2b3a, 28, 22, 1.4);
  keyLight.position.set(2.8, 2.2, 3.6);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0xff5260, 22, 20, 1.4);
  rimLight.position.set(-3.2, -1.6, 2.4);
  scene.add(rimLight);

  const whiteSpec = new THREE.DirectionalLight(0xfff5ee, 1.8);
  whiteSpec.position.set(2, 4, 4);
  scene.add(whiteSpec);

  const backLight = new THREE.PointLight(0x8a0813, 18, 18, 1.5);
  backLight.position.set(0, 0.5, -3.5);
  scene.add(backLight);

  // Root Assembly
  const coreGroup = new THREE.Group();
  scene.add(coreGroup);

  // 1) Inner Pulsing Reactor Crystal
  const innerGeo = new THREE.IcosahedronGeometry(0.68, 2);
  const innerMat = new THREE.MeshStandardMaterial({
    color: 0x0b0607,
    emissive: curAccent,
    emissiveIntensity: 0.95,
    roughness: 0.16,
    metalness: 0.85
  });
  const innerCore = new THREE.Mesh(innerGeo, innerMat);
  coreGroup.add(innerCore);

  // 2) Obsidian Faceted Shield Shell
  const shellGeo = new THREE.IcosahedronGeometry(1.18, 1);
  const shellMat = new THREE.MeshPhysicalMaterial({
    color: 0x0c0809,
    metalness: 0.92,
    roughness: 0.22,
    clearcoat: 1.0,
    clearcoatRoughness: 0.14,
    flatShading: true,
    transparent: true,
    opacity: 0.82
  });
  const shellMesh = new THREE.Mesh(shellGeo, shellMat);
  coreGroup.add(shellMesh);

  // Sharp glowing wireframe edges on the shield shell
  const edgeGeo = new THREE.EdgesGeometry(shellGeo);
  const edgeMat = new THREE.LineBasicMaterial({
    color: curAccent,
    transparent: true,
    opacity: 0.72
  });
  const shellEdges = new THREE.LineSegments(edgeGeo, edgeMat);
  shellEdges.scale.setScalar(1.015);
  coreGroup.add(shellEdges);

  // 3) Three Precision Counter-Rotating Gyroscope / Firewall Rings
  const ringMatA = new THREE.MeshStandardMaterial({
    color: 0x1a1415,
    metalness: 0.95,
    roughness: 0.18,
    emissive: curDeep,
    emissiveIntensity: 0.45
  });
  const ringMatB = new THREE.MeshStandardMaterial({
    color: 0x22191a,
    metalness: 0.92,
    roughness: 0.2,
    emissive: curAccent,
    emissiveIntensity: 0.35
  });

  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.028, 20, 140), ringMatA);
  ring1.rotation.set(Math.PI * 0.34, 0.2, 0);
  coreGroup.add(ring1);

  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.94, 0.018, 16, 140), ringMatB);
  ring2.rotation.set(-Math.PI * 0.28, Math.PI * 0.22, 0.3);
  coreGroup.add(ring2);

  const ring3 = new THREE.Mesh(new THREE.TorusGeometry(2.26, 0.012, 14, 160), ringMatA);
  ring3.rotation.set(Math.PI * 0.46, -0.35, 0.1);
  coreGroup.add(ring3);

  // Glowing arc beacons mounted on the rings
  const beaconGeo = new THREE.SphereGeometry(0.055, 16, 16);
  const beaconMat = new THREE.MeshBasicMaterial({ color: curRim });
  const beacon1 = new THREE.Mesh(beaconGeo, beaconMat);
  beacon1.position.set(1.62, 0, 0);
  ring1.add(beacon1);

  const beacon2 = new THREE.Mesh(beaconGeo, beaconMat);
  beacon2.position.set(-1.94, 0, 0);
  ring2.add(beacon2);

  const beacon3 = new THREE.Mesh(beaconGeo, beaconMat);
  beacon3.position.set(0, 2.26, 0);
  ring3.add(beacon3);

  // 4) Outer Subtle Geodesic Lattice
  const latticeGeo = new THREE.IcosahedronGeometry(2.68, 1);
  const latticeEdges = new THREE.EdgesGeometry(latticeGeo);
  const latticeMat = new THREE.LineBasicMaterial({
    color: curAccent,
    transparent: true,
    opacity: 0.14
  });
  const lattice = new THREE.LineSegments(latticeEdges, latticeMat);
  coreGroup.add(lattice);

  // 5) Orbiting Data / Ember Particles (360 particles)
  const COUNT = 360;
  const pPos = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    const r = 1.85 + Math.random() * 2.85;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    pPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.72;
    pPos[i * 3 + 2] = r * Math.cos(phi);
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: curParticle,
    size: 0.036,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // Sizing
  function resize() {
    const w = hero.clientWidth || window.innerWidth;
    const h = hero.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const scale = w < 640 ? 0.68 : w < 960 ? 0.84 : 1.0;
    coreGroup.scale.setScalar(scale);
  }
  resize();
  window.addEventListener('resize', resize);

  // Mouse & Touch tracking across the whole hero
  let mx = 0, my = 0;
  let smx = 0, smy = 0;
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    my = ((e.clientY - r.top) / r.height - 0.5) * 2;
  }, { passive: true });
  hero.addEventListener('pointerleave', () => {
    mx = 0;
    my = 0;
  });

  // Listen to mood switcher dots
  document.querySelectorAll('.mood-dot').forEach((dot) => {
    dot.addEventListener('click', () => {
      const m = dot.getAttribute('data-mood');
      if (MOODS[m]) targetMood = MOODS[m];
    });
  });

  // Animation loop
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Smooth mouse lerp
    smx += (mx - smx) * 0.055;
    smy += (my - smy) * 0.055;

    // Smooth mood color transition
    curAccent.lerp(targetMood.accent, 0.05);
    curRim.lerp(targetMood.rim, 0.05);
    curDeep.lerp(targetMood.deep, 0.05);
    curParticle.lerp(targetMood.particle, 0.05);

    keyLight.color.copy(curAccent);
    rimLight.color.copy(curRim);
    backLight.color.copy(curDeep);
    innerMat.emissive.copy(curAccent);
    edgeMat.color.copy(curAccent);
    latticeMat.color.copy(curAccent);
    ringMatA.emissive.copy(curDeep);
    ringMatB.emissive.copy(curAccent);
    beaconMat.color.copy(curRim);
    pMat.color.copy(curParticle);

    // Key light tracks mouse across 3D metallic facets!
    keyLight.position.x = 2.6 + smx * 3.8;
    keyLight.position.y = 1.8 - smy * 2.8;
    rimLight.position.x = -3.0 - smx * 2.2;

    // Scroll depth response
    const scrollRatio = Math.min(1.2, (window.scrollY || 0) / (hero.clientHeight || 800));
    camera.position.z = 6.2 + scrollRatio * 2.2;
    camera.position.x = smx * 0.55;
    camera.position.y = 0.15 - smy * 0.35 - scrollRatio * 0.6;
    camera.lookAt(0, 0, 0);

    // Parallax wordmark behind the 3D core
    if (wordmark && !reduced) {
      wordmark.style.transform =
        `translate3d(${(-smx * 22).toFixed(1)}px, ${(-smy * 12 + scrollRatio * 48).toFixed(1)}px, 0)`;
    }

    if (!reduced) {
      // Continuous alive motion
      const pulse = 0.8 + Math.sin(t * 2.2) * 0.28;
      innerMat.emissiveIntensity = pulse;
      innerCore.rotation.y = t * 0.48;
      innerCore.rotation.x = t * 0.25;

      shellMesh.rotation.y = t * 0.22 + smx * 0.5;
      shellMesh.rotation.x = Math.sin(t * 0.3) * 0.2 + smy * 0.4;
      shellEdges.rotation.copy(shellMesh.rotation);

      ring1.rotation.z = t * 0.38;
      ring1.rotation.y = 0.2 + smx * 0.35;
      ring2.rotation.z = -t * 0.28;
      ring2.rotation.x = -Math.PI * 0.28 + smy * 0.35;
      ring3.rotation.z = t * 0.18;

      lattice.rotation.y = -t * 0.08;
      lattice.rotation.x = t * 0.05;

      particles.rotation.y = t * 0.065 + smx * 0.18;
      particles.rotation.x = smy * 0.12;

      coreGroup.position.y = Math.sin(t * 1.1) * 0.12;
      coreGroup.rotation.y = smx * 0.42;
      coreGroup.rotation.x = smy * 0.3;
    }

    renderer.render(scene, camera);
  }
  animate();
}
