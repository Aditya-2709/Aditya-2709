/* ============================================================================
   FULL-VIEWPORT SCROLLABLE & MORPHING 3D POINT-CLOUD SCULPTURE + TELEMETRY HUD
   4 Morphing Topologies: NEURAL SPHERE, FLUX TORUS KNOT, MATRIX LATTICE, HELIX HORIZON
   ============================================================================ */
window.addEventListener('load', function () {
  const stage = document.getElementById('three-scroll-stage');
  if (!stage || typeof THREE === 'undefined') return;
  const prefersReducedMotion = Boolean(window.FOUNDER_REDUCED_MOTION);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 6.4);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  stage.appendChild(renderer.domElement);

  function createDotSprite() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const c = canvas.getContext('2d');
    const grad = c.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.55, 'rgba(255,255,255,0.92)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = grad;
    c.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(canvas);
  }

  const sprite = createDotSprite();

  const PARTICLE_COUNT = 2600;
  const formNames = ['NEURAL SPHERE', 'FLUX TORUS KNOT', 'MATRIX LATTICE', 'HELIX HORIZON'];

  const shapes = [
    new Float32Array(PARTICLE_COUNT * 3), // 0: Neural Sphere
    new Float32Array(PARTICLE_COUNT * 3), // 1: Flux Torus Knot
    new Float32Array(PARTICLE_COUNT * 3), // 2: Matrix Cube Lattice
    new Float32Array(PARTICLE_COUNT * 3), // 3: Helix Horizon
  ];

  const goldenRatio = (1 + Math.sqrt(5)) / 2;

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const t = i / PARTICLE_COUNT;

    // 0: Fibonacci Neural Sphere
    const theta = (2 * Math.PI * i) / goldenRatio;
    const phi = Math.acos(1 - (2 * (i + 0.5)) / PARTICLE_COUNT);
    const rSphere = 1.72 + (i % 7 === 0 ? 0.14 : 0);
    shapes[0][i * 3] = rSphere * Math.sin(phi) * Math.cos(theta);
    shapes[0][i * 3 + 1] = rSphere * Math.cos(phi);
    shapes[0][i * 3 + 2] = rSphere * Math.sin(phi) * Math.sin(theta);

    // 1: Flux Torus Knot (p=3, q=4)
    const u = t * Math.PI * 2 * 3;
    const p = 3;
    const q = 4;
    const rKnot = 1.15 + 0.42 * Math.cos(q * u);
    const tubeAngle = ((i % 29) / 29) * Math.PI * 2;
    const tubeR = 0.24;
    const cx = rKnot * Math.cos(p * u);
    const cy = rKnot * Math.sin(p * u);
    const cz = 0.55 * Math.sin(q * u);
    shapes[1][i * 3] = cx + tubeR * Math.cos(tubeAngle) * Math.cos(p * u);
    shapes[1][i * 3 + 1] = cy + tubeR * Math.cos(tubeAngle) * Math.sin(p * u);
    shapes[1][i * 3 + 2] = cz + tubeR * Math.sin(tubeAngle);

    // 2: Matrix 3D Cube Lattice
    const ix = i % 14;
    const iy = Math.floor(i / 14) % 14;
    const iz = Math.floor(i / 196) % 14;
    const spacing = 0.21;
    shapes[2][i * 3] = (ix - 6.5) * spacing;
    shapes[2][i * 3 + 1] = (iy - 6.5) * spacing;
    shapes[2][i * 3 + 2] = (iz - 6.5) * spacing;

    // 3: Double Helix + Orbital Horizon Ring
    if (i < PARTICLE_COUNT * 0.72) {
      const strand = i % 2 === 0 ? 0 : Math.PI;
      const hT = (i / (PARTICLE_COUNT * 0.72)) * 2 - 1;
      const angle = hT * Math.PI * 4.5 + strand;
      const rad = 1.15 + 0.18 * Math.sin(hT * 6);
      shapes[3][i * 3] = Math.cos(angle) * rad;
      shapes[3][i * 3 + 1] = hT * 2.1;
      shapes[3][i * 3 + 2] = Math.sin(angle) * rad;
    } else {
      const ringT = ((i - PARTICLE_COUNT * 0.72) / (PARTICLE_COUNT * 0.28)) * Math.PI * 2;
      const ringRad = 1.95 + (i % 5) * 0.12;
      shapes[3][i * 3] = Math.cos(ringT) * ringRad;
      shapes[3][i * 3 + 1] = Math.sin(ringT * 3) * 0.14;
      shapes[3][i * 3 + 2] = Math.sin(ringT) * ringRad;
    }
  }

  const geometry = new THREE.BufferGeometry();
  const currentPositions = new Float32Array(shapes[0]);
  const colors = new Float32Array(PARTICLE_COUNT * 3);
  const crispWhite = new THREE.Color('#F4F7F5');
  const emerald = new THREE.Color('#10B981');
  const phosphorGlow = new THREE.Color('#6EE7B7');

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const y = currentPositions[i * 3 + 1];
    const blend = Math.max(0, Math.min(1, (y + 1.8) / 3.6));
    const col = new THREE.Color();
    if (i % 6 === 0) {
      col.copy(phosphorGlow);
    } else {
      col.lerpColors(emerald, crispWhite, blend);
    }
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(currentPositions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const isAmbientMode = stage.getAttribute('data-ambient-only') === 'true';

  const material = new THREE.PointsMaterial({
    size: 0.064,
    map: sprite,
    vertexColors: true,
    transparent: true,
    opacity: isAmbientMode ? 0.34 : 0.92,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const sculptureGroup = new THREE.Group();
  const pointCloud = new THREE.Points(geometry, material);
  sculptureGroup.add(pointCloud);

  const ringGeo = new THREE.RingGeometry(2.15, 2.18, 96);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: isAmbientMode ? 0.16 : 0.34,
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = Math.PI / 2.5;
  sculptureGroup.add(ringMesh);

  const outerRingGeo = new THREE.RingGeometry(2.45, 2.47, 96);
  const outerRingMat = new THREE.MeshBasicMaterial({
    color: 0xf4f7f5,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: isAmbientMode ? 0.08 : 0.16,
  });
  const outerRingMesh = new THREE.Mesh(outerRingGeo, outerRingMat);
  outerRingMesh.rotation.x = -Math.PI / 3.1;
  outerRingMesh.rotation.y = 0.4;
  sculptureGroup.add(outerRingMesh);

  scene.add(sculptureGroup);

  const dustCount = 260;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount * 3; i++) {
    dustPos[i] = (Math.random() - 0.5) * 14;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    size: 0.042,
    map: sprite,
    color: 0x34d399,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  scene.add(dustPoints);

  let autoMorph = true;
  let activeShapeIndex = parseInt(stage.getAttribute('data-initial-shape') || '0', 10) || 0;
  const shapeBtns = document.querySelectorAll('.shape-btn');
  const hudPct = document.getElementById('hud-scroll-pct');
  const hudForm = document.getElementById('hud-form-label');
  const hudCoords = document.getElementById('hud-coords');
  const hudModeBtn = document.getElementById('hud-mode-toggle');
  const hudNextBtn = document.getElementById('hud-next-shape');

  function updateShapeButtons(idx) {
    shapeBtns.forEach((b, i) => {
      if (i === idx) {
        b.classList.remove('bg-white/5', 'text-mist', 'border-white/10');
        b.classList.add('bg-phosphor/20', 'text-phosphor-light', 'border-phosphor/50');
      } else {
        b.classList.remove('bg-phosphor/20', 'text-phosphor-light', 'border-phosphor/50');
        b.classList.add('bg-white/5', 'text-mist', 'border-white/10');
      }
    });
  }

  updateShapeButtons(activeShapeIndex);

  shapeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeShapeIndex = parseInt(btn.getAttribute('data-shape') || '0', 10);
      autoMorph = false;
      if (hudModeBtn) hudModeBtn.textContent = 'AUTO-MORPH: OFF';
      updateShapeButtons(activeShapeIndex);
    });
  });

  if (hudModeBtn) {
    hudModeBtn.addEventListener('click', () => {
      autoMorph = !autoMorph;
      hudModeBtn.textContent = autoMorph ? 'AUTO-MORPH: ON' : 'AUTO-MORPH: OFF';
    });
  }

  if (hudNextBtn) {
    hudNextBtn.addEventListener('click', () => {
      autoMorph = false;
      if (hudModeBtn) hudModeBtn.textContent = 'AUTO-MORPH: OFF';
      activeShapeIndex = (activeShapeIndex + 1) % shapes.length;
      updateShapeButtons(activeShapeIndex);
    });
  }

  const heroZone = document.getElementById('hero-3d-interaction-zone');
  let dragging = false;
  let prev = { x: 0, y: 0 };
  let userRotOffset = { x: 0.15, y: 0.3 };

  if (heroZone) {
    heroZone.addEventListener('mousedown', (e) => {
      dragging = true;
      prev = { x: e.clientX, y: e.clientY };
    });
    heroZone.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        dragging = true;
        prev = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    }, { passive: true });
  }

  window.addEventListener('mouseup', () => {
    dragging = false;
  });
  window.addEventListener('touchend', () => {
    dragging = false;
  });

  window.addEventListener('mousemove', (e) => {
    if (dragging) {
      userRotOffset.y += (e.clientX - prev.x) * 0.009;
      userRotOffset.x += (e.clientY - prev.y) * 0.009;
      prev = { x: e.clientX, y: e.clientY };
    } else if (!prefersReducedMotion) {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      userRotOffset.y += nx * 0.0016;
      userRotOffset.x = ny * 0.22;
    }
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (dragging && e.touches.length === 1) {
      userRotOffset.y += (e.touches[0].clientX - prev.x) * 0.01;
      userRotOffset.x += (e.touches[0].clientY - prev.y) * 0.01;
      prev = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  }, { passive: true });

  let lastScrollY = window.scrollY;
  let scrollVelocity = 0;

  window.addEventListener('scroll', () => {
    const currentY = window.scrollY;
    scrollVelocity += (currentY - lastScrollY) * 0.00045;
    lastScrollY = currentY;
  }, { passive: true });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function getScrollChoreography(progress, isMobile) {
    if (isAmbientMode) {
      const xScale = isMobile ? 0.3 : 1.0;
      return {
        x: 2.15 * xScale * Math.cos(progress * Math.PI),
        y: 0.1,
        z: -0.9,
        s: isMobile ? 0.72 : 0.92,
        shape: activeShapeIndex,
      };
    }

    const xScale = isMobile ? 0.35 : 1.0;
    const baseScale = isMobile ? 0.72 : 1.0;

    const keyframes = [
      { p: 0.0, x: 1.75 * xScale, y: 0.05, z: 0.1, s: 1.05 * baseScale, shape: 0 },
      { p: 0.26, x: -2.05 * xScale, y: 0.18, z: -0.65, s: 0.95 * baseScale, shape: 1 },
      { p: 0.56, x: 2.1 * xScale, y: -0.08, z: -0.45, s: 1.0 * baseScale, shape: 2 },
      { p: 0.85, x: -0.65 * xScale, y: 0.12, z: -0.2, s: 1.08 * baseScale, shape: 3 },
      { p: 1.0, x: 0.0, y: -0.15, z: 0.45, s: 1.18 * baseScale, shape: 3 },
    ];

    for (let i = 0; i < keyframes.length - 1; i++) {
      const k0 = keyframes[i];
      const k1 = keyframes[i + 1];
      if (progress >= k0.p && progress <= k1.p) {
        const localT = (progress - k0.p) / (k1.p - k0.p);
        const ease = localT * localT * (3 - 2 * localT);
        return {
          x: lerp(k0.x, k1.x, ease),
          y: lerp(k0.y, k1.y, ease),
          z: lerp(k0.z, k1.z, ease),
          s: lerp(k0.s, k1.s, ease),
          shape: localT < 0.5 ? k0.shape : k1.shape,
        };
      }
    }
    return keyframes[keyframes.length - 1];
  }

  const clock = new THREE.Clock();
  let smoothScroll = 0;

  function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const rawProgress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    smoothScroll += (rawProgress - smoothScroll) * 0.085;

    const isMobile = window.innerWidth < 1024;
    const targetPose = getScrollChoreography(smoothScroll, isMobile);

    if (!isAmbientMode && autoMorph && activeShapeIndex !== targetPose.shape) {
      activeShapeIndex = targetPose.shape;
      updateShapeButtons(activeShapeIndex);
    }

    const targetArr = shapes[activeShapeIndex];
    const posAttr = geometry.attributes.position;
    const posArr = posAttr.array;

    for (let i = 0; i < PARTICLE_COUNT * 3; i += 3) {
      posArr[i] += (targetArr[i] - posArr[i]) * 0.065;
      posArr[i + 1] += (targetArr[i + 1] - posArr[i + 1]) * 0.065;
      posArr[i + 2] += (targetArr[i + 2] - posArr[i + 2]) * 0.065;
    }
    posAttr.needsUpdate = true;

    sculptureGroup.position.x += (targetPose.x - sculptureGroup.position.x) * 0.08;
    const bob = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.3) * 0.08;
    sculptureGroup.position.y += (targetPose.y + bob - sculptureGroup.position.y) * 0.08;
    sculptureGroup.position.z += (targetPose.z - sculptureGroup.position.z) * 0.08;

    const breathe = targetPose.s * (prefersReducedMotion ? 1 : 1 + Math.sin(elapsed * 1.9) * 0.025);
    sculptureGroup.scale.set(breathe, breathe, breathe);

    scrollVelocity *= 0.92;
    if (!prefersReducedMotion) {
      userRotOffset.y += 0.003 + scrollVelocity;
    }
    const scrollSpinY = smoothScroll * Math.PI * 3.0 + userRotOffset.y;
    const scrollSpinX = smoothScroll * Math.PI * 0.9 + userRotOffset.x;

    pointCloud.rotation.y += (scrollSpinY - pointCloud.rotation.y) * 0.1;
    pointCloud.rotation.x += (scrollSpinX - pointCloud.rotation.x) * 0.1;

    if (!prefersReducedMotion) {
      ringMesh.rotation.z = elapsed * 0.28 + smoothScroll * 4;
      outerRingMesh.rotation.z = -elapsed * 0.18 - smoothScroll * 3;
      dustPoints.rotation.y = -elapsed * 0.03 - smoothScroll * 0.8;
    }

    if (hudPct) hudPct.textContent = `${String(Math.round(smoothScroll * 100)).padStart(2, '0')}%`;
    if (hudForm) hudForm.textContent = formNames[activeShapeIndex];
    if (hudCoords) {
      const fmt = (n) => (n >= 0 ? '+' : '') + n.toFixed(2);
      hudCoords.textContent = `POS: X${fmt(sculptureGroup.position.x)} Y${fmt(sculptureGroup.position.y)} Z${fmt(sculptureGroup.position.z)}`;
    }

    renderer.render(scene, camera);
  }
  animate();
});
