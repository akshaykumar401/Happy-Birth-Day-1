import * as THREE from 'three';

/** Creates a glossy circular soft-glow CanvasTexture for snow & stardust sprites */
export function createGlowSpriteTexture(innerColor = '#ffffff', outerColor = 'rgba(255,255,255,0)') {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.35, innerColor);
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/** Creates a diagonal pink-and-white peppermint stripe texture for 3D candy canes */
function createCandyStripeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff5f9';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#ec4899';
  ctx.lineWidth = 22;
  for (let i = -128; i < 256; i += 44) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 128, 128);
    ctx.stroke();
  }
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 4;
  for (let i = -128; i < 256; i += 44) {
    ctx.beginPath();
    ctx.moveTo(i + 14, 0);
    ctx.lineTo(i + 142, 128);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Custom 3D Model 1: Glossy Blush-Pink Medical Heart with Raised White Cross & Gold Halo */
export function createMedicalHeartCross(scale = 1) {
  const group = new THREE.Group();

  const heartShape = new THREE.Shape();
  heartShape.moveTo(0, -0.52);
  heartShape.bezierCurveTo(0.05, -0.52, 0.56, -0.18, 0.58, 0.16);
  heartShape.bezierCurveTo(0.58, 0.44, 0.34, 0.56, 0.15, 0.46);
  heartShape.bezierCurveTo(0.06, 0.41, 0.02, 0.32, 0, 0.28);
  heartShape.bezierCurveTo(-0.02, 0.32, -0.06, 0.41, -0.15, 0.46);
  heartShape.bezierCurveTo(-0.34, 0.56, -0.58, 0.44, -0.58, 0.16);
  heartShape.bezierCurveTo(-0.56, -0.18, -0.05, -0.52, 0, -0.52);

  const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 6,
    curveSegments: 28,
  });
  heartGeo.center();

  const heartMat = new THREE.MeshPhysicalMaterial({
    color: 0x8b5cf6,
    emissive: 0x5b21b6,
    emissiveIntensity: 0.24,
    roughness: 0.16,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.12,
  });

  const heartMesh = new THREE.Mesh(heartGeo, heartMat);
  heartMesh.castShadow = true;
  heartMesh.receiveShadow = true;
  group.add(heartMesh);

  // Raised White Medical Cross (front + back)
  const crossMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfce7f3,
    emissiveIntensity: 0.28,
    roughness: 0.2,
    metalness: 0.05,
  });

  const vBar = new THREE.BoxGeometry(0.14, 0.42, 0.46);
  const hBar = new THREE.BoxGeometry(0.42, 0.14, 0.46);
  const crossV = new THREE.Mesh(vBar, crossMat);
  const crossH = new THREE.Mesh(hBar, crossMat);
  crossV.position.set(0, 0.04, 0);
  crossH.position.set(0, 0.04, 0);
  group.add(crossV, crossH);

  // Orbiting Champagne-Gold Halo Ring
  const haloMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    emissiveIntensity: 0.35,
    metalness: 0.92,
    roughness: 0.18,
  });
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.025, 16, 64), haloMat);
  halo.rotation.x = Math.PI / 2.4;
  halo.rotation.y = Math.PI / 8;
  group.add(halo);

  // Secondary tilted pearl-pink ring
  const halo2 = new THREE.Mesh(
    new THREE.TorusGeometry(0.74, 0.016, 12, 64),
    new THREE.MeshStandardMaterial({
      color: 0xfbcfe8,
      metalness: 0.6,
      roughness: 0.25,
    })
  );
  halo2.rotation.x = -Math.PI / 2.8;
  halo2.rotation.z = Math.PI / 5;
  group.add(halo2);

  group.scale.setScalar(scale);
  return group;
}

/** Custom 3D Model 2: Sculpted Pink & Rose-Gold Stethoscope */
export function createPinkStethoscope(scale = 1) {
  const group = new THREE.Group();

  const tubingMat = new THREE.MeshPhysicalMaterial({
    color: 0xa78bfa,
    roughness: 0.3,
    metalness: 0.06,
    clearcoat: 0.7,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    metalness: 0.92,
    roughness: 0.2,
  });

  const pearlMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.18,
    metalness: 0.12,
  });

  // Left & Right Ear Tubes (U-shape)
  const earCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.32, 0.85, 0),
    new THREE.Vector3(-0.42, 0.55, 0.04),
    new THREE.Vector3(-0.22, 0.22, 0.02),
    new THREE.Vector3(0, 0.08, 0),
    new THREE.Vector3(0.22, 0.22, -0.02),
    new THREE.Vector3(0.42, 0.55, -0.04),
    new THREE.Vector3(0.32, 0.85, 0),
  ]);
  const earTube = new THREE.Mesh(new THREE.TubeGeometry(earCurve, 48, 0.038, 12, false), goldMat);
  earTube.castShadow = true;
  group.add(earTube);

  // Soft white ear tips
  const tipGeo = new THREE.SphereGeometry(0.068, 16, 16);
  const leftTip = new THREE.Mesh(tipGeo, pearlMat);
  const rightTip = new THREE.Mesh(tipGeo, pearlMat);
  leftTip.position.set(-0.31, 0.87, 0);
  rightTip.position.set(0.31, 0.87, 0);
  group.add(leftTip, rightTip);

  // Flexible Pink Tubing curving down to chestpiece
  const bodyCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.08, 0),
    new THREE.Vector3(0, -0.25, 0.06),
    new THREE.Vector3(0.24, -0.58, 0.14),
    new THREE.Vector3(0.48, -0.45, 0.2),
    new THREE.Vector3(0.5, -0.18, 0.18),
  ]);
  const bodyTube = new THREE.Mesh(new THREE.TubeGeometry(bodyCurve, 48, 0.046, 14, false), tubingMat);
  bodyTube.castShadow = true;
  group.add(bodyTube);

  // Chestpiece Bell & Diaphragm
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.1, 28), goldMat);
  bell.rotation.x = Math.PI / 2;
  bell.position.set(0.5, -0.14, 0.2);
  bell.castShadow = true;
  group.add(bell);

  const diaphragm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.125, 0.125, 0.03, 28),
    new THREE.MeshPhysicalMaterial({ color: 0xec4899, roughness: 0.2, clearcoat: 0.9 })
  );
  diaphragm.rotation.x = Math.PI / 2;
  diaphragm.position.set(0.5, -0.14, 0.245);
  group.add(diaphragm);

  group.scale.setScalar(scale);
  return group;
}

/** Custom 3D Model 3: Glowing Beveled Bethlehem / Christmas Star */
export function createBethlehemStar3D(scale = 1) {
  const group = new THREE.Group();

  const starShape = new THREE.Shape();
  const points = 8;
  for (let i = 0; i < points * 2; i++) {
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const isOuter = i % 2 === 0;
    const isCardinal = i % 4 === 0;
    const radius = isOuter ? (isCardinal ? 0.52 : 0.34) : 0.14;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();

  const geo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.03,
    bevelSegments: 4,
  });
  geo.center();

  const mat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.85,
    metalness: 0.88,
    roughness: 0.14,
  });

  const star = new THREE.Mesh(geo, mat);
  group.add(star);

  // Soft Glowing Core Halo Sprite
  const spriteMat = new THREE.SpriteMaterial({
    map: createGlowSpriteTexture('rgba(253, 224, 71, 0.9)', 'rgba(251, 191, 36, 0)'),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const glow = new THREE.Sprite(spriteMat);
  glow.scale.set(1.9, 1.9, 1);
  group.add(glow);

  group.scale.setScalar(scale);
  return group;
}

/** Custom 3D Model 4: Velvet Christmas Gift Box with Crossed Ribbon & Satin Bow */
export function createGiftBox3D({ boxColor = 0xec4899, ribbonColor = 0xfbbf24, size = 0.65 } = {}) {
  const group = new THREE.Group();

  const boxMat = new THREE.MeshPhysicalMaterial({
    color: boxColor,
    roughness: 0.35,
    metalness: 0.08,
    clearcoat: 0.45,
  });
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: ribbonColor,
    metalness: 0.82,
    roughness: 0.22,
  });

  // Base Cube
  const base = new THREE.Mesh(new THREE.BoxGeometry(size, size * 0.82, size), boxMat);
  base.position.y = size * 0.41;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // Overhanging Lid
  const lid = new THREE.Mesh(new THREE.BoxGeometry(size * 1.08, size * 0.22, size * 1.08), boxMat);
  lid.position.y = size * 0.84;
  lid.castShadow = true;
  group.add(lid);

  // Crossed Ribbons
  const rW = size * 0.16;
  const rib1 = new THREE.Mesh(new THREE.BoxGeometry(rW, size * 0.96, size * 1.11), ribbonMat);
  rib1.position.y = size * 0.48;
  const rib2 = new THREE.Mesh(new THREE.BoxGeometry(size * 1.11, size * 0.96, rW), ribbonMat);
  rib2.position.y = size * 0.48;
  group.add(rib1, rib2);

  // Satin Bow Loops on Top
  const loopGeo = new THREE.TorusGeometry(size * 0.14, size * 0.036, 12, 24);
  for (let i = 0; i < 4; i++) {
    const loop = new THREE.Mesh(loopGeo, ribbonMat);
    loop.position.y = size * 1.02;
    loop.rotation.y = (i * Math.PI) / 2 + Math.PI / 4;
    loop.rotation.x = Math.PI / 3;
    const offset = size * 0.11;
    loop.position.x = Math.cos(loop.rotation.y) * offset;
    loop.position.z = -Math.sin(loop.rotation.y) * offset;
    group.add(loop);
  }

  return group;
}

/** Custom 3D Model 5: Cute Glossy Pink & Pearl Medical Capsule */
export function createMedicalCapsule3D(topColor = 0xec4899, scale = 1) {
  const group = new THREE.Group();
  const radius = 0.12;
  const cylLen = 0.16;

  const topMat = new THREE.MeshPhysicalMaterial({
    color: topColor,
    roughness: 0.15,
    metalness: 0.05,
    clearcoat: 1.0,
  });
  const botMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff5f9,
    roughness: 0.18,
    metalness: 0.05,
    clearcoat: 0.95,
  });

  const halfGeo = new THREE.CylinderGeometry(radius, radius, cylLen, 20);
  const capGeo = new THREE.SphereGeometry(radius, 20, 16);

  const topCyl = new THREE.Mesh(halfGeo, topMat);
  topCyl.position.y = cylLen / 2;
  const topCap = new THREE.Mesh(capGeo, topMat);
  topCap.position.y = cylLen;

  const botCyl = new THREE.Mesh(halfGeo, botMat);
  botCyl.position.y = -cylLen / 2;
  const botCap = new THREE.Mesh(capGeo, botMat);
  botCap.position.y = -cylLen;

  group.add(topCyl, topCap, botCyl, botCap);
  group.scale.setScalar(scale);
  return group;
}

/** Custom 3D Model 6: Striped Pink & Gold Candy Cane */
export function createCandyCane3D(scale = 1) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.72, 0),
    new THREE.Vector3(0.06, 0.92, 0),
    new THREE.Vector3(0.22, 0.95, 0),
    new THREE.Vector3(0.32, 0.82, 0),
    new THREE.Vector3(0.3, 0.68, 0),
  ]);
  const geo = new THREE.TubeGeometry(curve, 36, 0.062, 14, false);
  const mat = new THREE.MeshPhysicalMaterial({
    map: createCandyStripeTexture(),
    roughness: 0.22,
    clearcoat: 0.85,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.scale.setScalar(scale);
  return mesh;
}

/** Frosted Snowy Winter Pedestal Stage */
export function createSnowPedestal() {
  const group = new THREE.Group();

  // Main Snowy Mound Disk
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xfff8fb,
    roughness: 0.82,
    metalness: 0.02,
  });
  const disk = new THREE.Mesh(new THREE.CylinderGeometry(3.85, 4.15, 0.34, 64), snowMat);
  disk.position.y = -0.17;
  disk.receiveShadow = true;
  group.add(disk);

  // Soft Raised Snow Rim
  const rim = new THREE.Mesh(new THREE.TorusGeometry(3.8, 0.16, 18, 72), snowMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = -0.04;
  rim.receiveShadow = true;
  group.add(rim);

  // Rose-Gold Decorative Base Trim Ring
  const goldTrim = new THREE.Mesh(
    new THREE.TorusGeometry(4.06, 0.055, 16, 72),
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.2,
      metalness: 0.9,
      roughness: 0.2,
    })
  );
  goldTrim.rotation.x = Math.PI / 2;
  goldTrim.position.y = -0.26;
  group.add(goldTrim);

  // Pink Velvet Skirt Under Disk
  const skirt = new THREE.Mesh(
    new THREE.CylinderGeometry(4.12, 4.35, 0.36, 64),
    new THREE.MeshStandardMaterial({
      color: 0x7c3aed,
      roughness: 0.42,
      metalness: 0.14,
    })
  );
  skirt.position.y = -0.5;
  group.add(skirt);

  return group;
}

/** 3D Falling Snowflakes & Pink Stardust Particle Cloud */
export function createSnowParticleSystem(count = 620) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const speeds = new Float32Array(count);

  const cWhite = new THREE.Color('#ffffff');
  const cPink = new THREE.Color('#f9a8d4');
  const cGold = new THREE.Color('#fde68a');

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 18;
    positions[i * 3 + 1] = Math.random() * 10 - 0.5;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 18;
    speeds[i] = Math.random() * 0.65 + 0.35;

    const pick = Math.random();
    const col = pick > 0.78 ? cPink : pick > 0.65 ? cGold : cWhite;
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.16,
    map: createGlowSpriteTexture('rgba(255,255,255,0.95)', 'rgba(255,255,255,0)'),
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geo, mat);
  points.userData = { speeds, count };
  return points;
}

/** Custom 3D Model 7: Frosted Blush-Pink Multi-Tier Christmas Tree with Gold Tinsel & Fairy Lights */
export function createPinkChristmasTree3D(scale = 1) {
  const group = new THREE.Group();

  // Snowy base mound
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xfff8fb, roughness: 0.85 });
  const mound = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.75, 0.22, 48), snowMat);
  mound.position.y = 0.08;
  mound.receiveShadow = true;
  group.add(mound);

  // Trunk
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.24, 0.56, 20),
    new THREE.MeshStandardMaterial({ color: 0x854d27, roughness: 0.9 })
  );
  trunk.position.y = 0.36;
  trunk.castShadow = true;
  group.add(trunk);

  // 3 Frosted Pink Pine Tiers with white snowy rim
  const tiers = [
    { r: 1.38, h: 1.3, y: 1.15, col: 0x6d28d9 },
    { r: 1.06, h: 1.2, y: 1.92, col: 0x8b5cf6 },
    { r: 0.72, h: 1.05, y: 2.6, col: 0xc4b5fd },
  ];

  tiers.forEach((tier) => {
    const coneMat = new THREE.MeshPhysicalMaterial({
      color: tier.col,
      roughness: 0.55,
      metalness: 0.05,
      clearcoat: 0.35,
    });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(tier.r, tier.h, 32), coneMat);
    cone.position.y = tier.y;
    cone.castShadow = true;
    cone.receiveShadow = true;
    group.add(cone);

    // Snow rim frosting ring
    const frost = new THREE.Mesh(new THREE.TorusGeometry(tier.r * 0.96, 0.06, 12, 42), snowMat);
    frost.rotation.x = Math.PI / 2;
    frost.position.y = tier.y - tier.h * 0.48;
    group.add(frost);
  });

  // Spiral Champagne-Gold Tinsel Garland
  const tinselPts = [];
  for (let i = 0; i <= 72; i++) {
    const t = i / 72;
    const angle = t * Math.PI * 7.5;
    const y = 0.62 + t * 2.28;
    const radius = (1 - t * 0.78) * 1.34 + 0.04;
    tinselPts.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
  }
  const tinsel = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tinselPts), 96, 0.028, 8, false),
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xd97706,
      emissiveIntensity: 0.4,
      metalness: 0.9,
      roughness: 0.18,
    })
  );
  group.add(tinsel);

  // Twinkling Fairy Light Bulbs
  const bulbColors = [0xfde047, 0xffffff, 0x6ee7b7, 0xf9a8d4];
  const bulbs = [];
  for (let i = 0; i < 20; i++) {
    const t = (i + 0.5) / 20;
    const a = t * Math.PI * 10;
    const y = 0.72 + t * 2.1;
    const r = (1 - t * 0.76) * 1.32 + 0.07;
    const c = bulbColors[i % bulbColors.length];
    const b = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 12, 12),
      new THREE.MeshStandardMaterial({
        color: c,
        emissive: c,
        emissiveIntensity: 1.4,
        roughness: 0.1,
      })
    );
    b.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    b.userData = { phase: i * 0.7 };
    group.add(b);
    bulbs.push(b);
  }

  // Bethlehem Star Topper
  const star = createBethlehemStar3D(0.72);
  star.position.y = 3.28;
  group.add(star);

  group.scale.setScalar(scale);
  group.userData = { bulbs, star };
  return group;
}

/** Custom 3D Model 8: Interactive Glass Snow Globe with Mini Pink Tree & White Clinic Cottage */
export function create3DSnowGlobe(scale = 1) {
  const group = new THREE.Group();

  // Ornate Rose-Gold & Pink Pedestal Base
  const baseMat = new THREE.MeshPhysicalMaterial({
    color: 0x7c3aed,
    roughness: 0.28,
    metalness: 0.25,
    clearcoat: 0.85,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    metalness: 0.92,
    roughness: 0.18,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.38, 0.56, 48), baseMat);
  base.position.y = 0.28;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const ringTop = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.06, 16, 48), goldMat);
  ringTop.rotation.x = Math.PI / 2;
  ringTop.position.y = 0.56;
  group.add(ringTop);

  const ringBot = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.065, 16, 48), goldMat);
  ringBot.rotation.x = Math.PI / 2;
  ringBot.position.y = 0.05;
  group.add(ringBot);

  // Inner Snowy Floor inside Globe
  const snowFloor = new THREE.Mesh(
    new THREE.SphereGeometry(1.16, 40, 24, 0, Math.PI * 2, Math.PI * 0.56, Math.PI * 0.44),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88 })
  );
  snowFloor.position.y = 1.56;
  group.add(snowFloor);

  const floorCap = new THREE.Mesh(
    new THREE.CircleGeometry(1.14, 48),
    new THREE.MeshStandardMaterial({ color: 0xfff5f9, roughness: 0.9 })
  );
  floorCap.rotation.x = -Math.PI / 2;
  floorCap.position.y = 1.1;
  group.add(floorCap);

  // Mini Pink Christmas Tree inside
  const miniTree = createPinkChristmasTree3D(0.38);
  miniTree.position.set(-0.46, 1.08, 0.12);
  group.add(miniTree);

  // Mini Ivory Medical Clinic Cottage inside
  const cottage = new THREE.Group();
  cottage.position.set(0.36, 1.1, -0.05);
  cottage.rotation.y = -0.3;

  const walls = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.48, 0.54),
    new THREE.MeshStandardMaterial({ color: 0xfff7fa, roughness: 0.65 })
  );
  walls.position.y = 0.24;
  cottage.add(walls);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(0.56, 0.36, 4),
    new THREE.MeshPhysicalMaterial({ color: 0xbe185d, roughness: 0.4, clearcoat: 0.4 })
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 0.65;
  cottage.add(roof);

  // Glowing golden clinic windows
  const winMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xfbbf24,
    emissiveIntensity: 1.5,
  });
  const winL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.04), winMat);
  winL.position.set(-0.18, 0.26, 0.27);
  const winR = winL.clone();
  winR.position.x = 0.18;
  cottage.add(winL, winR);

  // Door
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.24, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.35 })
  );
  door.position.set(0, 0.12, 0.27);
  cottage.add(door);

  // Tiny Pink Cross Sign on Roof Front
  const crossMat = new THREE.MeshStandardMaterial({ color: 0xec4899, emissive: 0xf472b6, emissiveIntensity: 0.6 });
  const cV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.15, 0.04), crossMat);
  const cH = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.05, 0.04), crossMat);
  cV.position.set(0, 0.56, 0.24);
  cH.position.set(0, 0.56, 0.24);
  cottage.add(cV, cH);

  group.add(cottage);

  // Swirling internal snow particles inside sphere
  const pCount = 120;
  const pPos = new Float32Array(pCount * 3);
  const pSpeed = new Float32Array(pCount);
  for (let i = 0; i < pCount; i++) {
    const r = Math.random() * 1.05;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    pPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pPos[i * 3 + 1] = 1.62 + r * Math.cos(ph) * 0.72;
    pPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    pSpeed[i] = 0.25 + Math.random() * 0.55;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const innerSnow = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      size: 0.085,
      map: createGlowSpriteTexture('#ffffff', 'rgba(255,255,255,0)'),
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    })
  );
  innerSnow.userData = { speeds: pSpeed, count: pCount };
  group.add(innerSnow);

  // Translucent Glossy Glass Dome
  const glass = new THREE.Mesh(
    new THREE.SphereGeometry(1.36, 56, 42),
    new THREE.MeshPhysicalMaterial({
      color: 0xf0f9ff,
      transparent: true,
      opacity: 0.22,
      roughness: 0.06,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      depthWrite: false,
    })
  );
  glass.position.y = 1.64;
  group.add(glass);

  group.scale.setScalar(scale);
  group.userData = { innerSnow, miniTree };
  return group;
}

/** Custom 3D Model 9: 3-Tier Frosted Pink Christmas Birthday Cake with Animated Candle Flames */
export function createBirthdayCake3D(scale = 1) {
  const group = new THREE.Group();

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    metalness: 0.92,
    roughness: 0.18,
  });
  const creamMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff8fb,
    roughness: 0.42,
    clearcoat: 0.35,
  });

  // Ornate Porcelain & Gold Pedestal Platter
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.72, 0.34, 36), goldMat);
  foot.position.y = 0.17;
  group.add(foot);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.66, 0.12, 48), goldMat);
  plate.position.y = 0.38;
  plate.receiveShadow = true;
  group.add(plate);

  // Bottom Tier (Berry Rose Velvet)
  const tier3 = new THREE.Mesh(
    new THREE.CylinderGeometry(1.36, 1.38, 0.62, 48),
    new THREE.MeshPhysicalMaterial({ color: 0x7c3aed, roughness: 0.4, clearcoat: 0.35 })
  );
  tier3.position.y = 0.75;
  tier3.castShadow = true;
  tier3.receiveShadow = true;
  group.add(tier3);

  // Middle Tier (Soft Lavender Velvet)
  const tier2 = new THREE.Mesh(
    new THREE.CylinderGeometry(1.02, 1.04, 0.56, 48),
    new THREE.MeshPhysicalMaterial({ color: 0xc4b5fd, roughness: 0.36, clearcoat: 0.4 })
  );
  tier2.position.y = 1.32;
  tier2.castShadow = true;
  group.add(tier2);

  // Top Tier (Ivory Mascarpone Frosting)
  const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.7, 0.48, 48), creamMat);
  tier1.position.y = 1.82;
  tier1.castShadow = true;
  group.add(tier1);

  // Cream Pearl Piping Beads along tier seams
  const beadGeo = new THREE.SphereGeometry(0.068, 12, 12);
  [
    { r: 1.35, y: 1.05, count: 22 },
    { r: 1.01, y: 1.59, count: 18 },
    { r: 0.67, y: 2.04, count: 14 },
  ].forEach(({ r, y, count }) => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const bead = new THREE.Mesh(beadGeo, i % 3 === 0 ? new THREE.MeshStandardMaterial({ color: 0xfde047, metalness: 0.7, roughness: 0.25 }) : creamMat);
      bead.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      group.add(bead);
    }
  });

  // Strawberries & Holly accents on top tier
  const berryGeo = new THREE.ConeGeometry(0.085, 0.17, 16);
  const berryMat = new THREE.MeshPhysicalMaterial({ color: 0xe11d48, roughness: 0.25, clearcoat: 0.8 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.6 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const berry = new THREE.Mesh(berryGeo, berryMat);
    berry.position.set(Math.cos(a) * 0.48, 2.12, Math.sin(a) * 0.48);
    berry.rotation.x = Math.PI;
    group.add(berry);

    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.025, 0.16), leafMat);
    leaf.position.set(Math.cos(a) * 0.48, 2.07, Math.sin(a) * 0.48);
    leaf.rotation.y = a;
    group.add(leaf);
  }

  // 3 Spiral Candles with Animated Flames
  const candlePositions = [
    [-0.24, 0],
    [0, 0.12],
    [0.24, -0.05],
  ];
  const flames = [];
  const smokes = [];
  const candleMat = new THREE.MeshPhysicalMaterial({ color: 0xf9a8d4, roughness: 0.25, clearcoat: 0.8 });

  candlePositions.forEach(([cx, cz], i) => {
    const h = i === 1 ? 0.62 : 0.48;
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, h, 16), candleMat);
    candle.position.set(cx, 2.06 + h / 2, cz);
    candle.castShadow = true;
    group.add(candle);

    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.068, 0.22, 14),
      new THREE.MeshBasicMaterial({ color: 0xfde047 })
    );
    flame.position.set(cx, 2.06 + h + 0.12, cz);

    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowSpriteTexture('rgba(251,191,36,0.9)', 'rgba(245,158,11,0)'),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    glow.scale.set(0.55, 0.55, 1);
    flame.add(glow);
    group.add(flame);
    flames.push(flame);

    // Subtle rising smoke puff when extinguished
    const smoke = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowSpriteTexture('rgba(255,255,255,0.65)', 'rgba(255,255,255,0)'),
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    smoke.position.set(cx, 2.06 + h + 0.18, cz);
    smoke.scale.set(0.32, 0.32, 1);
    group.add(smoke);
    smokes.push(smoke);
  });

  // Floating cut slice wedge (hidden until sliceCut=true)
  const sliceGroup = new THREE.Group();
  const wedgeGeo = new THREE.CylinderGeometry(1.0, 1.0, 0.56, 20, 1, false, 0, Math.PI / 5);
  const wedge = new THREE.Mesh(wedgeGeo, new THREE.MeshPhysicalMaterial({ color: 0xf472b6, roughness: 0.4, clearcoat: 0.4 }));
  sliceGroup.add(wedge);
  const wedgeTop = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.08, 20, 1, false, 0, Math.PI / 5), creamMat);
  wedgeTop.position.y = 0.28;
  sliceGroup.add(wedgeTop);
  sliceGroup.position.set(1.9, 1.35, 0.9);
  sliceGroup.rotation.y = -0.8;
  sliceGroup.visible = false;
  group.add(sliceGroup);

  group.scale.setScalar(scale);
  group.userData = { flames, smokes, sliceGroup };
  return group;
}

/** Custom 3D Model 10: Glossy Lathe Holiday Balloon with Knot & Curved Ribbon */
export function createBalloon3D(colorHex = '#ec4899', scale = 1) {
  const group = new THREE.Group();

  const pts = [
    new THREE.Vector2(0.01, -0.52),
    new THREE.Vector2(0.16, -0.45),
    new THREE.Vector2(0.36, -0.2),
    new THREE.Vector2(0.45, 0.08),
    new THREE.Vector2(0.43, 0.32),
    new THREE.Vector2(0.28, 0.52),
    new THREE.Vector2(0.01, 0.58),
  ];
  const balloonGeo = new THREE.LatheGeometry(pts, 32);
  const balloonMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(colorHex),
    roughness: 0.14,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });

  const body = new THREE.Mesh(balloonGeo, balloonMat);
  body.castShadow = true;
  group.add(body);

  // Knot
  const knot = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.12, 16), balloonMat);
  knot.position.y = -0.55;
  group.add(knot);

  // Curved Ribbon String
  const ribbonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.58, 0),
    new THREE.Vector3(0.08, -0.9, 0.04),
    new THREE.Vector3(-0.08, -1.25, -0.04),
    new THREE.Vector3(0.04, -1.55, 0.02),
  ]);
  const ribbon = new THREE.Mesh(
    new THREE.TubeGeometry(ribbonCurve, 24, 0.014, 6, false),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, metalness: 0.8, roughness: 0.25 })
  );
  group.add(ribbon);

  group.scale.setScalar(scale);
  return group;
}

/** Custom 3D Model 11: Hinged Wax-Sealed 3D Pink Holiday Envelope */
export function createEnvelope3D(scale = 1) {
  const group = new THREE.Group();

  const paperMat = new THREE.MeshPhysicalMaterial({
    color: 0xede9fe,
    roughness: 0.46,
    clearcoat: 0.22,
    side: THREE.DoubleSide,
  });
  const backMat = new THREE.MeshPhysicalMaterial({
    color: 0xa78bfa,
    roughness: 0.42,
    side: THREE.DoubleSide,
  });

  // Main Envelope Pocket Body
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.65, 0.12), paperMat);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Inner sliding letter card
  const letter = new THREE.Mesh(
    new THREE.BoxGeometry(2.22, 1.38, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 })
  );
  letter.position.set(0, 0.02, 0.01);
  group.add(letter);

  // Pink stripe header on letter
  const letterStripe = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 0.08, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xec4899 })
  );
  letterStripe.position.set(0, 0.52, 0.015);
  letter.add(letterStripe);

  // Front pocket overlay cover
  const frontLip = new THREE.Mesh(new THREE.BoxGeometry(2.58, 1.15, 0.04), backMat);
  frontLip.position.set(0, -0.25, 0.075);
  group.add(frontLip);

  // Hinged Triangular Top Flap Pivot (at top edge y = +0.825)
  const flapPivot = new THREE.Group();
  flapPivot.position.set(0, 0.825, 0.085);

  const flapShape = new THREE.Shape();
  flapShape.moveTo(-1.3, 0);
  flapShape.lineTo(1.3, 0);
  flapShape.lineTo(0, -1.0);
  flapShape.closePath();
  const flapGeo = new THREE.ExtrudeGeometry(flapShape, { depth: 0.03, bevelEnabled: false });
  const flapMesh = new THREE.Mesh(flapGeo, new THREE.MeshPhysicalMaterial({ color: 0xc4b5fd, roughness: 0.38, clearcoat: 0.32 }));
  flapPivot.add(flapMesh);
  group.add(flapPivot);

  // Amethyst-Gold Wax Seal with Tiny White Medical Cross
  const sealGroup = new THREE.Group();
  sealGroup.position.set(0, -0.05, 0.14);
  const sealDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.3, 0.08, 28),
    new THREE.MeshPhysicalMaterial({ color: 0x6d28d9, roughness: 0.2, metalness: 0.28, clearcoat: 0.9 })
  );
  sealDisc.rotation.x = Math.PI / 2;
  sealGroup.add(sealDisc);

  const crossMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfce7f3, emissiveIntensity: 0.3 });
  const cv = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.1), crossMat);
  const ch = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.1), crossMat);
  sealGroup.add(cv, ch);
  group.add(sealGroup);

  group.scale.setScalar(scale);
  group.userData = { flapPivot, letter, sealGroup };
  return group;
}

/** Disposes geometries, materials, and textures recursively */
export function disposeObject3D(root) {
  root.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        Object.values(m).forEach((val) => {
          if (val && typeof val === 'object' && val.isTexture) val.dispose();
        });
        m.dispose();
      });
    }
  });
}
