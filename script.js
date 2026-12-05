import * as THREE from 'three';

// =====================================
// 1. BASIC THREE.JS SETUP
// =====================================

const container = document.getElementById('scene-container');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x090c12);
scene.fog = new THREE.FogExp2(0x090c12, 0.035);

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);

camera.position.set(0, 4.2, 12);
camera.lookAt(0, 2.1, 0);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: false
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.35;

container.appendChild(renderer.domElement);

// =====================================
// 2. LIGHTING
// =====================================

scene.add(new THREE.AmbientLight(0xffffff, 1.2));

const moonLight = new THREE.DirectionalLight(0xffd9e8, 2.5);
moonLight.position.set(-4, 8, 5);
moonLight.castShadow = true;
scene.add(moonLight);

const pinkLight = new THREE.PointLight(0xff72ae, 45, 18);
pinkLight.position.set(0, 4, 3);
scene.add(pinkLight);

const backLight = new THREE.PointLight(0x9b78ff, 35, 20);
backLight.position.set(0, 5, -5);
scene.add(backLight);

// =====================================
// 3. GROUND
// =====================================

const groundGeometry = new THREE.PlaneGeometry(100, 100);

const groundMaterial = new THREE.MeshStandardMaterial({
  color: 0x101c17,
  roughness: 0.9
});

const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.position.y = 0;
ground.receiveShadow = true;
scene.add(ground);

// =====================================
// 4. CREATE A 3D TULIP PETAL
// =====================================

function createPetal() {

  const geometry = new THREE.BufferGeometry();

  const positions = [];
  const colors = [];
  const indices = [];

  const rows = 20;
  const columns = 16;

  for (let i = 0; i <= rows; i++) {

    const v = i / rows;

    for (let j = 0; j <= columns; j++) {

      const u = (j / columns) * 2 - 1;

      const width = 0.025 + 0.17 *
        Math.sin(v * Math.PI * 0.72);

      const x = u * width;

      const y = v * 0.66 +
        Math.pow(Math.abs(u), 2) * 0.035 * v;

      const z = 0.14 * (1 - u * u) +
        0.08 * v * v;

      positions.push(x, y, z);

      const color = new THREE.Color();
      color.setHSL(
        0.94 + v * 0.015,
        0.55 + v * 0.1,
        0.37 + v * 0.23
      );

      colors.push(color.r, color.g, color.b);
    }
  }

  for (let i = 0; i < rows; i++) {

    for (let j = 0; j < columns; j++) {

      const a = i * (columns + 1) + j;
      const b = a + columns + 1;

      indices.push(a, b, a + 1);
      indices.push(b, b + 1, a + 1);
    }
  }

  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3)
  );

  geometry.setAttribute(
    'color',
    new THREE.Float32BufferAttribute(colors, 3)
  );

  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    roughness: 0.38,
    metalness: 0.02
  });

  const petal = new THREE.Mesh(geometry, material);
  petal.castShadow = true;
  petal.receiveShadow = true;

  return petal;
}

// =====================================
// 5. CREATE A TULIP FLOWER
// =====================================

const flowers = [];

function createTulip(x, z, height, size) {

  const root = new THREE.Group();

  root.position.set(x, 0, z);
  scene.add(root);

  // STEM

  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.02, height * 0.3, 0),
    new THREE.Vector3(-0.03, height * 0.7, 0),
    new THREE.Vector3(0, height, 0)
  ]);

  const stemGeometry = new THREE.TubeGeometry(
    stemCurve, 24, 0.035, 8, false
  );

  const stemMaterial = new THREE.MeshStandardMaterial({
    color: 0x39834b,
    roughness: 0.7
  });

  const stem = new THREE.Mesh(stemGeometry, stemMaterial);
  stem.castShadow = true;
  root.add(stem);

  // LEAVES

  function createLeaf(side, positionY) {

    const leafGeometry = new THREE.BufferGeometry();

    const vertices = [];
    const leafIndices = [];

    const segments = 20;

    for (let i = 0; i <= segments; i++) {

      const t = i / segments;

      const length = 0.85 * t;
      const width = 0.22 * Math.sin(Math.PI * t);

      const centerX = side * length;
      const centerY = positionY + t * 0.5;
      const centerZ = -0.03 + 0.12 * Math.sin(t * Math.PI);

      vertices.push(
        centerX - width,
        centerY,
        centerZ
      );

      vertices.push(
        centerX,
        centerY + 0.06 * Math.sin(t * Math.PI),
        centerZ + 0.035
      );

      vertices.push(
        centerX + width,
        centerY,
        centerZ
      );
    }

    for (let i = 0; i < segments; i++) {

      const a = i * 3;

      leafIndices.push(
        a, a + 1, a + 3,
        a + 1, a + 4, a + 3,
        a + 1, a + 2, a + 4,
        a + 2, a + 5, a + 4
      );
    }

    leafGeometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(vertices, 3)
    );

    leafGeometry.setIndex(leafIndices);
    leafGeometry.computeVertexNormals();

    const leaf = new THREE.Mesh(
      leafGeometry,
      new THREE.MeshStandardMaterial({
        color: 0x3d914d,
        side: THREE.DoubleSide,
        roughness: 0.65
      })
    );

    leaf.castShadow = true;
    root.add(leaf);
  }

  createLeaf(1, height * 0.32);
  createLeaf(-1, height * 0.48);

  // FLOWER HEAD

  const bloom = new THREE.Group();
  bloom.position.y = height;
  root.add(bloom);

  const flowerSize = new THREE.Group();
  bloom.add(flowerSize);

  // Six curved petals

  for (let i = 0; i < 6; i++) {

    const petal = createPetal();

    petal.rotation.y = i * Math.PI / 3;

    flowerSize.add(petal);
  }

  // GOLDEN CENTER

  const center = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 16, 16),
    new THREE.MeshStandardMaterial({
      color: 0xf8d77a,
      roughness: 0.5
    })
  );

  center.position.y = 0.18;
  flowerSize.add(center);

  // SMALL STAMENS

  for (let i = 0; i < 5; i++) {

    const angle = i * Math.PI * 2 / 5;

    const stamen = new THREE.Mesh(
      new THREE.CylinderGeometry(0.009, 0.009, 0.16, 6),
      new THREE.MeshStandardMaterial({
        color: 0xffd77d
      })
    );

    stamen.position.set(
      Math.cos(angle) * 0.04,
      0.24,
      Math.sin(angle) * 0.04
    );

    flowerSize.add(stamen);
  }

  flowerSize.scale.setScalar(size);

  // Initially closed

  bloom.scale.setScalar(0.001);

  flowers.push({
    root,
    bloom,
    size,
    delay: Math.random() * 1.5,
    sway: Math.random() * Math.PI * 2
  });
}

// =====================================
// 6. PLANT THE TULIP GARDEN
// =====================================

createTulip(-3.3, 0, 2.5, 0.95);
createTulip(-2.2, -1, 2.9, 1.05);
createTulip(-1.1, 0.4, 2.3, 0.9);
createTulip(0, -1.1, 3.2, 1.15);
createTulip(1.1, 0.3, 2.5, 0.95);
createTulip(2.2, -0.8, 3, 1.05);
createTulip(3.2, 0.4, 2.4, 0.95);
createTulip(-0.1, 1.2, 2.1, 0.85);
createTulip(1.7, 1.3, 2.2, 0.85);

// =====================================
// 7. MAGICAL FLOATING PARTICLES
// =====================================

const particleCount = 350;

const particlePositions = [];

for (let i = 0; i < particleCount; i++) {

  particlePositions.push(
    (Math.random() - 0.5) * 18,
    Math.random() * 8,
    (Math.random() - 0.5) * 12
  );
}

const particleGeometry = new THREE.BufferGeometry();

particleGeometry.setAttribute(
  'position',
  new THREE.Float32BufferAttribute(particlePositions, 3)
);

const particleMaterial = new THREE.PointsMaterial({
  color: 0xffb9d7,
  size: 0.045,
  transparent: true,
  opacity: 0.8,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});

const particles = new THREE.Points(
  particleGeometry,
  particleMaterial
);

scene.add(particles);

// =====================================
// 8. SURPRISE BUTTON
// =====================================

let revealed = false;
let startTime = 0;

const welcome = document.getElementById('welcome');
const birthdayMessage = document.getElementById('birthdayMessage');
const bottomText = document.getElementById('bottomText');

function revealSurprise() {

  if (revealed) return;

  revealed = true;
  startTime = performance.now();

  welcome.classList.add('hide');

  bottomText.style.opacity = '1';

  setTimeout(() => {
    birthdayMessage.classList.add('show');
  }, 6500);
}

document.getElementById('revealButton')
  .addEventListener('click', revealSurprise);

document.getElementById('replayButton')
  .addEventListener('click', () => {

    birthdayMessage.classList.remove('show');

    bottomText.style.opacity = '1';
  });

// =====================================
// 9. ANIMATION
// =====================================

const clock = new THREE.Clock();

function animate() {

  requestAnimationFrame(animate);

  const elapsed = clock.getElapsedTime();

  flowers.forEach((flower) => {

    // Gentle wind

    flower.root.rotation.z =
      Math.sin(elapsed * 0.65 + flower.sway) * 0.035;

    flower.root.rotation.x =
      Math.cos(elapsed * 0.5 + flower.sway) * 0.018;

    // Slowly bloom after clicking

    if (revealed) {

      const timeSinceReveal =
        (performance.now() - startTime) / 1000;

      const progress = THREE.MathUtils.clamp(
        (timeSinceReveal - flower.delay) / 3,
        0,
        1
      );

      // Smooth easing

      const eased = 1 - Math.pow(1 - progress, 3);

      flower.bloom.scale.setScalar(
        flower.size * eased
      );
    }
  });

  // Floating magical particles

  particles.rotation.y = elapsed * 0.025;
  particles.rotation.x =
    Math.sin(elapsed * 0.2) * 0.04;

  pinkLight.intensity =
    40 + Math.sin(elapsed * 1.5) * 8;

  renderer.render(scene, camera);
}

animate();

// =====================================
// 10. RESPONSIVE SCREEN
// =====================================

window.addEventListener('resize', () => {

  camera.aspect =
    window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );
});

// =====================================
// 11. FINISH LOADING
// =====================================

window.addEventListener('load', () => {

  setTimeout(() => {

    document.getElementById('loading')
      .classList.add('done');

  }, 900);

});