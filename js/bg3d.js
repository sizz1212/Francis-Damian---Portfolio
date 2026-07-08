/* =========================================================
   3D AMBIENT BACKGROUND — floating wireframe geometry
   Deep teal / teal-accent / black, drifting behind the page.
========================================================= */
(function () {
  const canvas = document.getElementById('bg3d');
  if (!canvas || typeof THREE === 'undefined') return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch (e) {
    return; // WebGL unavailable — page still works fine without the 3D layer
  }
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 18;

  function setSize() {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  }
  setSize();

  // Deep teal · teal accent · black — same tokens as the page palette.
  const palette = [0x0d3b3e, 0x12717a, 0x0a0a0a, 0x1f5559];
  const geoBuilders = [
    () => new THREE.IcosahedronGeometry(1, 0),
    () => new THREE.OctahedronGeometry(1, 0),
    () => new THREE.TetrahedronGeometry(1, 0)
  ];

  const isSmall = window.innerWidth < 720;
  const COUNT = isSmall ? 7 : 14;
  const shapes = [];

  for (let i = 0; i < COUNT; i++) {
    const geometry = geoBuilders[i % geoBuilders.length]();
    const material = new THREE.MeshBasicMaterial({
      color: palette[i % palette.length],
      wireframe: true,
      transparent: true,
      opacity: 0.22 + Math.random() * 0.22
    });
    const mesh = new THREE.Mesh(geometry, material);

    const scale = 0.7 + Math.random() * 2.1;
    mesh.scale.setScalar(scale);
    mesh.position.set(
      (Math.random() - 0.5) * 34,
      (Math.random() - 0.5) * 22,
      (Math.random() - 0.5) * 16 - 4
    );

    mesh.userData = {
      rotSpeedX: (Math.random() - 0.5) * 0.006,
      rotSpeedY: (Math.random() - 0.5) * 0.006,
      floatSpeed: 0.2 + Math.random() * 0.3,
      floatAmp: 0.6 + Math.random() * 1.2,
      floatOffset: Math.random() * Math.PI * 2,
      baseY: mesh.position.y
    };

    scene.add(mesh);
    shapes.push(mesh);
  }

  let mouseX = 0, mouseY = 0;
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX / window.innerWidth - 0.5;
    mouseY = e.clientY / window.innerHeight - 0.5;
  }, { passive: true });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(setSize, 150);
  });

  let running = true;
  document.addEventListener('visibilitychange', () => {
    running = document.visibilityState === 'visible';
    if (running && !prefersReducedMotion) requestAnimationFrame(animate);
  });

  const clock = new THREE.Clock();

  function animate() {
    if (!running) return;
    const t = clock.getElapsedTime();

    shapes.forEach((mesh) => {
      mesh.rotation.x += mesh.userData.rotSpeedX;
      mesh.rotation.y += mesh.userData.rotSpeedY;
      mesh.position.y =
        mesh.userData.baseY +
        Math.sin(t * mesh.userData.floatSpeed + mesh.userData.floatOffset) * mesh.userData.floatAmp;
    });

    camera.position.x += (mouseX * 3 - camera.position.x) * 0.02;
    camera.position.y += (-mouseY * 2 - camera.position.y) * 0.02;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
    if (!prefersReducedMotion) requestAnimationFrame(animate);
  }

  // Respect reduced-motion: render a single still frame, no animation loop.
  if (prefersReducedMotion) {
    renderer.render(scene, camera);
  } else {
    animate();
  }
})();