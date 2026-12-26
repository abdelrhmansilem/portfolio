const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = window.matchMedia('(hover: hover)').matches;

/* ---------- sticky nav ---------- */
const nav = document.getElementById('nav');
const onNavScroll = () => {
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 24);
};
onNavScroll();
window.addEventListener('scroll', onNavScroll, { passive: true });

/* ---------- reveals with stagger ---------- */
const reveals = Array.from(document.querySelectorAll('.reveal'));
reveals.forEach((el, i) => {
  if (!el.closest('.hero')) {
    el.style.transitionDelay = `${(i % 6) * 60}ms`;
  }
});

if (reducedMotion || !('IntersectionObserver' in window)) {
  reveals.forEach((el) => el.classList.add('in'));
} else {
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          obs.unobserve(entry.target);
        }
      });
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.12 }
  );
  reveals.forEach((el) => obs.observe(el));
}

/* ---------- card pointer tilt ---------- */
if (canHover && !reducedMotion) {
  document.querySelectorAll('.card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `translateY(-6px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}

/* ---------- WebGL open red chrome padlock ---------- */
function fallbackNoWebGL() {
  document.body.classList.add('no-webgl');
}

async function init3D() {
  const canvas = document.getElementById('scene');
  if (!canvas) {
    fallbackNoWebGL();
    return;
  }

  let testCtx = null;
  try {
    testCtx = canvas.getContext('webgl2') || canvas.getContext('webgl');
  } catch (_) {
    testCtx = null;
  }
  if (!testCtx) {
    fallbackNoWebGL();
    return;
  }

  let THREE, RoomEnvironment;
  try {
    THREE = await import('three');
    const envMod = await import('three/addons/environments/RoomEnvironment.js');
    RoomEnvironment = envMod.RoomEnvironment;
  } catch (_) {
    fallbackNoWebGL();
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch (_) {
    fallbackNoWebGL();
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.34;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x070607, 0.05);

  const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0.35, 8.2);
  camera.lookAt(0, 0.15, 0);

  let env = false;
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    env = true;
    pmrem.dispose();
  } catch (_) {
    env = false;
  }

  /* Lights — exact order and values */
  const ambient = new THREE.AmbientLight(0x3a0c14, env ? 0.6 : 1.2);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xfff4ef, env ? 4.4 : 4.6);
  keyLight.position.set(4.5, 6.0, 7.0);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xffd7d2, 1.2);
  fillLight.position.set(-6.0, 2.0, 4.0);
  scene.add(fillLight);

  const frontFill = new THREE.PointLight(0xffe8e2, 300, 22, 2);
  frontFill.position.set(0.4, 1.1, 4.4);
  scene.add(frontFill);

  const redRim = new THREE.PointLight(0xff2b3a, 145, 30, 2);
  redRim.position.set(3.2, 1.4, 4.0);
  scene.add(redRim);

  const backRed = new THREE.PointLight(0xd10f1e, 46, 26, 2);
  backRed.position.set(-4.0, -2.2, -3.2);
  scene.add(backRed);

  const coolRim = new THREE.PointLight(0xc9d6ff, 34, 26, 2);
  coolRim.position.set(-2.6, 2.4, -3.6);
  scene.add(coolRim);

  const hardSpec = new THREE.PointLight(0xfff8f4, 170, 24, 2);
  hardSpec.position.set(-1.6, 2.9, 3.4);
  scene.add(hardSpec);

  /* Materials */
  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xb3121f,
    metalness: 1.0,
    roughness: env ? 0.1 : 0.3,
    envMapIntensity: 2.6,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12
  });

  const keyholeMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e0509,
    metalness: 0.92,
    roughness: 0.28,
    envMapIntensity: 1.3,
    emissive: 0x460812,
    emissiveIntensity: 0.4
  });

  /* World & Padlock group */
  const world = new THREE.Group();
  scene.add(world);

  const lock = new THREE.Group();
  world.add(lock);

  /* Rounded rectangle body */
  const BW = 1.55;
  const BH = 1.42;
  const BR = 0.28;
  const DEPTH = 0.5;
  const BEVEL = 0.1;

  const bodyShape = new THREE.Shape();
  const x0 = -BW / 2;
  const y0 = -BH / 2;
  bodyShape.moveTo(x0 + BR, y0);
  bodyShape.lineTo(x0 + BW - BR, y0);
  bodyShape.quadraticCurveTo(x0 + BW, y0, x0 + BW, y0 + BR);
  bodyShape.lineTo(x0 + BW, y0 + BH - BR);
  bodyShape.quadraticCurveTo(x0 + BW, y0 + BH, x0 + BW - BR, y0 + BH);
  bodyShape.lineTo(x0 + BR, y0 + BH);
  bodyShape.quadraticCurveTo(x0, y0 + BH, x0, y0 + BH - BR);
  bodyShape.lineTo(x0, y0 + BR);
  bodyShape.quadraticCurveTo(x0, y0, x0 + BR, y0);

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: DEPTH,
    bevelEnabled: true,
    bevelThickness: BEVEL,
    bevelSize: BEVEL,
    bevelSegments: 6,
    curveSegments: 24
  });
  bodyGeo.center();
  const bodyMesh = new THREE.Mesh(bodyGeo, chromeMat);
  lock.add(bodyMesh);

  /* Open shackle */
  const shackle = new THREE.Group();
  const arch = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.145, 20, 48, Math.PI), chromeMat);
  shackle.add(arch);

  const legGeo = new THREE.CylinderGeometry(0.145, 0.145, 0.62, 20);
  const leftLeg = new THREE.Mesh(legGeo, chromeMat);
  leftLeg.position.set(-0.5, -0.31, 0);
  shackle.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, chromeMat);
  rightLeg.position.set(0.5, -0.31, 0);
  shackle.add(rightLeg);

  shackle.position.set(0.17, BH / 2 + 0.55, 0.02);
  shackle.rotation.z = -0.42;
  shackle.rotation.x = 0.05;
  lock.add(shackle);

  /* Keyhole */
  const frontZ = DEPTH / 2 + BEVEL - 0.015;
  const keyDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.1, 32), keyholeMat);
  keyDisc.rotation.x = Math.PI / 2;
  keyDisc.position.set(0, 0.08, frontZ);
  lock.add(keyDisc);

  const keyRing = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.018, 12, 40), chromeMat);
  keyRing.position.set(0, 0.08, frontZ + 0.02);
  lock.add(keyRing);

  const slotShape = new THREE.Shape();
  slotShape.moveTo(-0.055, 0.13);
  slotShape.lineTo(0.055, 0.13);
  slotShape.lineTo(0.032, -0.13);
  slotShape.lineTo(-0.032, -0.13);
  slotShape.closePath();

  const slotGeo = new THREE.ExtrudeGeometry(slotShape, {
    depth: 0.08,
    bevelEnabled: false
  });
  slotGeo.center();
  const keySlot = new THREE.Mesh(slotGeo, keyholeMat);
  keySlot.position.set(0, -0.04, frontZ + 0.01);
  lock.add(keySlot);

  /* Responsive base placement */
  let isMobile = window.innerWidth <= 760;
  function applyLayout() {
    isMobile = window.innerWidth <= 760;
    lock.scale.setScalar(isMobile ? 0.82 : 1.02);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  }
  applyLayout();
  window.addEventListener('resize', applyLayout);

  /* Dust field */
  const dustCount = isMobile ? 260 : 620;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const r = 3.4 + Math.random() * (9.6 - 3.4);
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    dustPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    dustPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.8;
    dustPos[i * 3 + 2] = r * Math.cos(phi) - 1.5;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xff9aa2,
    size: 0.02,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  /* Pointer & spring state */
  const pointer = { x: 0, y: 0 };
  const smooth = { x: 0, y: 0 };
  const aim = { x: 0, y: 0 };
  const aimVel = { x: 0, y: 0 };

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  const resetPointer = () => {
    pointer.x = 0;
    pointer.y = 0;
  };
  document.addEventListener('pointerleave', resetPointer);
  document.addEventListener('mouseleave', resetPointer);
  window.addEventListener('blur', resetPointer);

  function renderFrame(t) {
    const vh = window.innerHeight || 1;
    const scrollProgress = Math.min(1, Math.max(0, window.scrollY / vh));

    /* Layer 1: idle drift */
    const idleY = -0.42 + Math.sin(t * 0.22) * 0.2 + Math.sin(t * 0.09) * 0.14;
    const idleX = 0.16 + Math.sin(t * 0.17) * 0.06;
    const idleZ = -0.1 + Math.sin(t * 0.6) * 0.03;

    /* Layer 2: damped spring cursor follow */
    const targetX = -pointer.y * 0.42;
    const targetY = pointer.x * 0.86;
    aimVel.x += (targetX - aim.x) * 0.024;
    aimVel.y += (targetY - aim.y) * 0.024;
    aimVel.x *= 0.9;
    aimVel.y *= 0.9;
    aim.x += aimVel.x;
    aim.y += aimVel.y;

    lock.rotation.set(idleX + aim.x, idleY + aim.y, idleZ);

    const baseX = isMobile ? 0.95 : 2.05;
    const baseY = isMobile ? -1.78 : 0.12;
    const slideX = isMobile ? 0.55 : 2.4;
    lock.position.set(
      baseX - scrollProgress * slideX,
      baseY + Math.sin(t * 0.7) * 0.045,
      0
    );

    /* Layer 3: scroll & eased camera parallax */
    smooth.x += (pointer.x - smooth.x) * 0.045;
    smooth.y += (pointer.y - smooth.y) * 0.045;
    world.rotation.y = smooth.x * 0.3 + scrollProgress * 0.9;
    world.rotation.x = smooth.y * 0.12;
    world.position.y = -scrollProgress * 0.9;

    camera.position.x = smooth.x * 0.32;
    camera.position.y = 0.35 - smooth.y * 0.22;
    camera.position.z = 8.2 + scrollProgress * 1.8;
    camera.lookAt(0, 0.15, 0);

    /* Red rim pulse & dust rotation */
    redRim.intensity = 130 + Math.sin(t * 1.8) * 16;
    dust.rotation.y = t * 0.02;

    /* Fade canvas over first 80% of viewport height */
    const fade = Math.max(0, 1 - scrollProgress / 0.8);
    canvas.style.opacity = fade.toFixed(3);

    renderer.render(scene, camera);
  }

  if (reducedMotion) {
    renderFrame(0);
    return;
  }

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    renderFrame(clock.getElapsedTime());
  }
  animate();
}

init3D();
