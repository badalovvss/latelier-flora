'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const PETAL_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uLayer;
  uniform float uIntensity;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float tipFactor = pow(uv.y, 1.75);
    float breath = sin(uTime * 1.15 - uLayer * 2.4) * 0.055 * tipFactor;
    float silkRipple = sin(uv.x * 5.0 + uTime * 1.5 + uLayer * 3.0) * 0.015 * tipFactor;
    float bloomOpen = uIntensity * 0.075 * tipFactor * (0.35 + uLayer * 0.75);

    pos.z += breath + silkRipple + bloomOpen;
    pos.y += bloomOpen * 0.2;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vViewPosition = -mvPosition.xyz;
    vNormal = normalize(normalMatrix * normal);

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const PETAL_FRAGMENT_SHADER = /* glsl */ `
  uniform vec2 uMouse;
  uniform float uLayer;
  uniform float uIntensity;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vec3 normal = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
    vec3 viewDir = normalize(vViewPosition);

    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.3);

    vec3 keyLight = normalize(vec3(uMouse.x * 1.4 + 0.55, uMouse.y * 1.4 + 0.95, 1.3));
    float diff = max(dot(normal, keyLight), 0.0);

    vec3 halfVec = normalize(keyLight + viewDir);
    float spec = pow(max(dot(normal, halfVec), 0.0), 36.0);

    float microVeins = sin(vUv.x * 32.0 + sin(vUv.y * 6.0) * 1.4) * 0.022 * vUv.y;
    float edgeDist = abs(vUv.x - 0.5) * 2.0;
    float rimGlow = smoothstep(0.66, 1.0, edgeDist) * 0.45 + smoothstep(0.75, 1.0, vUv.y) * 0.58;

    vec3 velvetObsidian = vec3(0.035, 0.035, 0.042);
    vec3 smokedTitanium = vec3(0.19, 0.19, 0.22);
    vec3 pearlSilver = vec3(0.93, 0.94, 0.97);

    vec3 color = mix(velvetObsidian, smokedTitanium, diff * 0.62 + uLayer * 0.16 + microVeins);
    color += pearlSilver * fresnel * (0.58 + uIntensity * 0.22);
    color += pearlSilver * rimGlow * 0.5;
    color += pearlSilver * spec * 0.52;

    float alpha = clamp(0.84 + fresnel * 0.16, 0.0, 0.98);
    gl_FragColor = vec4(color, alpha);
  }
`;

const WRAP_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Kutyur buket kağızının yuxarı kənarlarında zərif hava titrəyişi
    float topFlutter = pow(uv.y, 2.0) * sin(uv.x * 18.0 + uTime * 1.1) * 0.028;
    pos.x += normal.x * topFlutter;
    pos.z += normal.z * topFlutter;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vViewPosition = -mvPosition.xyz;
    vNormal = normalize(normalMatrix * normal);

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const WRAP_FRAGMENT_SHADER = /* glsl */ `
  uniform vec2 uMouse;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vec3 normal = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
    vec3 viewDir = normalize(vViewPosition);

    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.1);
    vec3 lightDir = normalize(vec3(uMouse.x + 0.6, uMouse.y + 0.8, 1.2));
    float diff = max(dot(normal, lightDir), 0.0);

    // Kutyur kağızın üst və alt kənarlarında gümüşü haşiyə parıltısı
    float topRim = smoothstep(0.88, 1.0, vUv.y);
    float bottomRim = smoothstep(0.12, 0.0, vUv.y);
    float seamShimmer = smoothstep(0.92, 1.0, abs(sin(vUv.x * 21.991)));

    vec3 matteBlack = vec3(0.04, 0.04, 0.048);
    vec3 charcoalSilk = vec3(0.16, 0.16, 0.19);
    vec3 silverTrim = vec3(0.9, 0.91, 0.95);

    vec3 color = mix(matteBlack, charcoalSilk, diff * 0.55 + fresnel * 0.45);
    color += silverTrim * (fresnel * 0.45 + topRim * 0.55 + bottomRim * 0.35 + seamShimmer * 0.18);

    // Saplaqların içəridən zərif görünməsi üçün yarı-şəffaf tül-kağız effekti
    float alpha = clamp(0.32 + fresnel * 0.42 + topRim * 0.35, 0.0, 0.82);
    gl_FragColor = vec4(color, alpha);
  }
`;

const RIBBON_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Bel bağından aşağı süzüldükcə artan ipək dalğalanması
    float flow = pow(uv.x, 1.3);
    pos.x += sin(uv.x * 8.0 - uTime * 1.4 + uPhase) * 0.09 * flow;
    pos.z += cos(uv.x * 6.5 - uTime * 1.1 + uPhase) * 0.08 * flow;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vViewPosition = -mvPosition.xyz;
    vNormal = normalize(normalMatrix * normal);

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const RIBBON_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vec3 normal = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
    vec3 viewDir = normalize(vViewPosition);

    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 1.9);
    float endFade = smoothstep(1.0, 0.82, vUv.x);
    float borderTrim = smoothstep(0.74, 1.0, abs(vUv.y - 0.5) * 2.0);

    vec3 silkDark = vec3(0.08, 0.08, 0.1);
    vec3 silkSilver = vec3(0.92, 0.93, 0.96);

    vec3 color = mix(silkDark, silkSilver, fresnel * 0.72 + borderTrim * 0.48);
    float alpha = (0.45 + fresnel * 0.45 + borderTrim * 0.25) * endFade;

    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.92));
  }
`;

// Həqiqi Ekvador qızılgülü ləçəyi geometriyası
function createSculptedPetalGeometry(widthSegs = 12, heightSegs = 16): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  const vertices: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= heightSegs; iy++) {
    const v = iy / heightSegs;
    const widthEnvelope = Math.sin(Math.pow(v, 0.72) * Math.PI * 0.86);

    for (let ix = 0; ix <= widthSegs; ix++) {
      const u = ix / widthSegs;
      const uCentered = (u - 0.5) * 2.0;

      const x = uCentered * 0.46 * widthEnvelope;
      const y = v * 0.96;

      const cupDepth = (1.0 - uCentered * uCentered) * Math.sin(v * Math.PI) * 0.24;
      const outerCurl = Math.pow(Math.max(0, v - 0.62) / 0.38, 2.0) * -0.15;
      const z = cupDepth + outerCurl;

      vertices.push(x, y, z);
      uvs.push(u, v);
    }
  }

  for (let iy = 0; iy < heightSegs; iy++) {
    for (let ix = 0; ix < widthSegs; ix++) {
      const a = iy * (widthSegs + 1) + ix;
      const b = a + 1;
      const c = (iy + 1) * (widthSegs + 1) + ix;
      const d = c + 1;

      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

// Kutyur buket kağızı (yuxarıda geniş açılan konus, beldə daralan, aşağıda ətək kimi açılan)
function createBouquetWrapGeometry(radialSegs = 72, heightSegs = 32): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  const vertices: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const yBottom = -2.15;
  const yWaist = -0.45;
  const yTop = 1.65;

  for (let iy = 0; iy <= heightSegs; iy++) {
    const v = iy / heightSegs; // 0 (aşağı ətək) -> 1 (yuxarı tac)
    const y = THREE.MathUtils.lerp(yBottom, yTop, v);

    let baseRadius: number;
    if (y < yWaist) {
      // Aşağı ətək hissəsi (beldən aşağı yüngül açılır)
      const tLow = (yWaist - y) / (yWaist - yBottom);
      baseRadius = 0.24 + Math.pow(tLow, 1.15) * 0.52;
    } else {
      // Yuxarı buket yaxalığı (beldən yuxarı gülləri qucaqlayaraq geniş açılır)
      const tHigh = (y - yWaist) / (yTop - yWaist);
      baseRadius = 0.24 + Math.pow(tHigh, 0.88) * 1.58;
    }

    for (let ix = 0; ix <= radialSegs; ix++) {
      const u = ix / radialSegs;
      const theta = u * Math.PI * 2.0;

      // Arxa tərəfi bir az daha hündür kutyur yaxalıq, ön tərəfi gülləri göstərən açıq kəsim
      const backLift = (-Math.cos(theta) * 0.5 + 0.5) * 0.34 * Math.max(0, (y - yWaist) / (yTop - yWaist));
      // Kağızın təbii memarlıq qırışları (pleats)
      const pleatStrength = Math.abs(y - yWaist) * 0.045;
      const pleats = Math.sin(theta * 7.0) * pleatStrength + Math.cos(theta * 14.0) * (pleatStrength * 0.35);

      const r = baseRadius + pleats;
      const x = Math.sin(theta) * r;
      const z = Math.cos(theta) * r;

      vertices.push(x, y + backLift, z);
      uvs.push(u, v);
    }
  }

  for (let iy = 0; iy < heightSegs; iy++) {
    for (let ix = 0; ix < radialSegs; ix++) {
      const a = iy * (radialSegs + 1) + ix;
      const b = a + 1;
      const c = (iy + 1) * (radialSegs + 1) + ix;
      const d = c + 1;

      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

// Zərif qızılgül yarpağı geometriyası
function createLeafGeometry(): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  const vertices: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const wSegs = 8;
  const hSegs = 12;

  for (let iy = 0; iy <= hSegs; iy++) {
    const v = iy / hSegs;
    const widthEnv = Math.sin(v * Math.PI) * (1.0 - v * 0.25);

    for (let ix = 0; ix <= wSegs; ix++) {
      const u = ix / wSegs;
      const uC = (u - 0.5) * 2.0;

      const x = uC * 0.28 * widthEnv;
      const y = v * 0.85;
      const arch = Math.sin(v * Math.PI) * 0.12 - Math.abs(uC) * 0.04;

      vertices.push(x, y, arch);
      uvs.push(u, v);
    }
  }

  for (let iy = 0; iy < hSegs; iy++) {
    for (let ix = 0; ix < wSegs; ix++) {
      const a = iy * (wSegs + 1) + ix;
      const b = a + 1;
      const c = (iy + 1) * (wSegs + 1) + ix;
      const d = c + 1;

      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

// Beldən aşağı süzülən kutyur lent geometriyası
function createSilkRibbonGeometry(
  points: THREE.Vector3[],
  width = 0.13,
  segments = 90
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const geometry = new THREE.BufferGeometry();
  const vertices: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const pt = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();

    const twistAngle = t * Math.PI * 1.6;
    const refVec = new THREE.Vector3(Math.sin(twistAngle), 0.2, Math.cos(twistAngle)).normalize();
    const binormal = new THREE.Vector3().crossVectors(tangent, refVec).normalize();

    const halfW = width * 0.5 * (1.0 - t * 0.18);
    const left = pt.clone().addScaledVector(binormal, -halfW);
    const right = pt.clone().addScaledVector(binormal, halfW);

    vertices.push(left.x, left.y, left.z);
    vertices.push(right.x, right.y, right.z);

    uvs.push(t, 0);
    uvs.push(t, 1);

    if (i < segments) {
      const base = i * 2;
      indices.push(base, base + 1, base + 3);
      indices.push(base, base + 3, base + 2);
    }
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

export default function LusionSculpture3D() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let width = container.clientWidth;
    let height = container.clientHeight;
    const isMobile = width < 768;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    // Hündür və iri buketin tam boyu ilə kadra sığması üçün kamera məsafəsi
    camera.position.set(0, -0.05, isMobile ? 8.6 : 7.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Tam boylu iri buket qrupu
    const bouquetGroup = new THREE.Group();
    bouquetGroup.position.set(isMobile ? 0 : -0.35, -0.1, 0);
    bouquetGroup.rotation.x = 0.22;
    bouquetGroup.rotation.z = -0.06;
    scene.add(bouquetGroup);

    // 1. 9 İri Qızılgüldən İbarət Günbəz (Dome)
    const petalGeo = createSculptedPetalGeometry(isMobile ? 10 : 14, isMobile ? 14 : 18);
    const petalMaterials: THREE.ShaderMaterial[] = [];
    const goldenAngle = 2.39996323;
    const petalsPerRose = isMobile ? 12 : 16;

    // Hər qızılgül başlığının buket günbəzindəki mövqeyi və mailliyi
    const rosePlacements: {
      pos: [number, number, number];
      rot: [number, number, number];
      scale: number;
    }[] = [
      // Mərkəzi tac qızılgül
      { pos: [0, 1.38, 0.04], rot: [0.08, 0, 0], scale: 1.05 },
    ];

    // Daxili halqa (4 iri qızılgül)
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.35;
      const r = 0.66;
      rosePlacements.push({
        pos: [Math.sin(a) * r, 1.15, Math.cos(a) * r],
        rot: [Math.cos(a) * 0.44, a, -Math.sin(a) * 0.44],
        scale: 0.94,
      });
    }

    // Xarici halqa (4 iri qızılgül)
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 1.12;
      const r = 1.14;
      rosePlacements.push({
        pos: [Math.sin(a) * r, 0.84, Math.cos(a) * r],
        rot: [Math.cos(a) * 0.72, a, -Math.sin(a) * 0.72],
        scale: 0.88,
      });
    }

    // Ləçək qatları üçün paylaşılan shader materiallar (yüksək FPS performansı üçün)
    for (let p = 0; p < petalsPerRose; p++) {
      const layerRatio = p / (petalsPerRose - 1);
      const mat = new THREE.ShaderMaterial({
        vertexShader: PETAL_VERTEX_SHADER,
        fragmentShader: PETAL_FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 0 },
          uMouse: { value: new THREE.Vector2(0, 0) },
          uLayer: { value: layerRatio },
          uIntensity: { value: 0.2 },
        },
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      petalMaterials.push(mat);
    }

    const crownGroup = new THREE.Group();
    bouquetGroup.add(crownGroup);

    rosePlacements.forEach((roseSpec, rIdx) => {
      const singleRose = new THREE.Group();
      singleRose.position.set(...roseSpec.pos);
      singleRose.rotation.set(...roseSpec.rot);
      singleRose.scale.setScalar(roseSpec.scale);

      for (let p = 0; p < petalsPerRose; p++) {
        const layerRatio = p / (petalsPerRose - 1);
        const pivot = new THREE.Group();
        pivot.rotation.y = p * goldenAngle + rIdx * 0.9;

        const mesh = new THREE.Mesh(petalGeo, petalMaterials[p]);
        const radius = 0.05 + Math.pow(layerRatio, 0.85) * 0.44;
        const pScale = 0.48 + Math.pow(layerRatio, 0.75) * 0.82;
        const openTilt = 0.14 + Math.pow(layerRatio, 0.9) * 0.88;

        mesh.position.set(0, -0.25 + layerRatio * 0.08, radius);
        mesh.rotation.x = openTilt;
        mesh.scale.setScalar(pScale);

        pivot.add(mesh);
        singleRose.add(pivot);
      }

      crownGroup.add(singleRose);
    });

    // 2. Uzun Toplanmış Buket Saplaqları (Stems)
    const stemMat = new THREE.MeshStandardMaterial({
      color: 0x27272a,
      metalness: 0.78,
      roughness: 0.28,
    });
    const stemGeometries: THREE.TubeGeometry[] = [];

    const stemCount = 11;
    for (let s = 0; s < stemCount; s++) {
      const angle = (s / stemCount) * Math.PI * 2;
      const topR = s === 0 ? 0.04 : 0.35 + (s % 2) * 0.38;
      const waistR = 0.11;
      const bottomR = 0.38 + (s % 3) * 0.09;

      // Spiral yığılmış təbii buket saplağı əyrisi
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.sin(angle) * topR, 0.85, Math.cos(angle) * topR),
        new THREE.Vector3(Math.sin(angle + 0.18) * (topR * 0.48), 0.18, Math.cos(angle + 0.18) * (topR * 0.48)),
        new THREE.Vector3(Math.sin(angle + 0.35) * waistR, -0.45, Math.cos(angle + 0.35) * waistR),
        new THREE.Vector3(Math.sin(angle + 0.52) * (bottomR * 0.65), -1.45, Math.cos(angle + 0.52) * (bottomR * 0.65)),
        new THREE.Vector3(Math.sin(angle + 0.65) * bottomR, -2.38, Math.cos(angle + 0.65) * bottomR),
      ]);

      const tGeo = new THREE.TubeGeometry(curve, 28, 0.026, 8, false);
      stemGeometries.push(tGeo);
      const stemMesh = new THREE.Mesh(tGeo, stemMat);
      bouquetGroup.add(stemMesh);
    }

    // 3. Güllərin Ətrafında Zərif Yarpaqlar
    const leafGeo = createLeafGeometry();
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      metalness: 0.85,
      roughness: 0.22,
      side: THREE.DoubleSide,
    });

    const leafCount = 10;
    for (let l = 0; l < leafCount; l++) {
      const angle = (l / leafCount) * Math.PI * 2 + 0.2;
      const leafMesh = new THREE.Mesh(leafGeo, leafMat);
      leafMesh.position.set(Math.sin(angle) * 1.15, 0.55, Math.cos(angle) * 1.15);
      leafMesh.rotation.y = angle;
      leafMesh.rotation.x = 1.05;
      leafMesh.scale.setScalar(0.95);
      bouquetGroup.add(leafMesh);
    }

    // 4. Lüks Kutyur Buket Kağızı (Yuxarı Yaxalıq & Aşağı Ətək)
    const wrapGeo = createBouquetWrapGeometry(isMobile ? 48 : 72, isMobile ? 24 : 32);
    const wrapMat = new THREE.ShaderMaterial({
      vertexShader: WRAP_VERTEX_SHADER,
      fragmentShader: WRAP_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
      },
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const wrapMesh = new THREE.Mesh(wrapGeo, wrapMat);
    bouquetGroup.add(wrapMesh);

    // 5. Buket Belində Gümüşü-Obsidian Bağlama Halqası və Süzülən İpək Lentlər
    const waistTieGeo = new THREE.TorusGeometry(0.25, 0.032, 16, 64);
    const waistTieMat = new THREE.MeshStandardMaterial({
      color: 0xd4d4d8,
      metalness: 0.92,
      roughness: 0.16,
    });
    const waistTieMesh = new THREE.Mesh(waistTieGeo, waistTieMat);
    waistTieMesh.position.set(0, -0.45, 0);
    waistTieMesh.rotation.x = Math.PI * 0.5;
    bouquetGroup.add(waistTieMesh);

    const ribbon1Geo = createSilkRibbonGeometry([
      new THREE.Vector3(-0.14, -0.45, 0.22),
      new THREE.Vector3(-0.48, -1.05, 0.42),
      new THREE.Vector3(-0.32, -1.75, 0.26),
      new THREE.Vector3(-0.62, -2.42, 0.38),
    ], 0.14);

    const ribbon2Geo = createSilkRibbonGeometry([
      new THREE.Vector3(0.14, -0.45, 0.22),
      new THREE.Vector3(0.46, -1.1, 0.38),
      new THREE.Vector3(0.28, -1.8, 0.22),
      new THREE.Vector3(0.58, -2.45, 0.34),
    ], 0.12);

    const ribbon1Mat = new THREE.ShaderMaterial({
      vertexShader: RIBBON_VERTEX_SHADER,
      fragmentShader: RIBBON_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uPhase: { value: 0.0 },
      },
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const ribbon2Mat = new THREE.ShaderMaterial({
      vertexShader: RIBBON_VERTEX_SHADER,
      fragmentShader: RIBBON_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uPhase: { value: 1.9 },
      },
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const ribbon1Mesh = new THREE.Mesh(ribbon1Geo, ribbon1Mat);
    const ribbon2Mesh = new THREE.Mesh(ribbon2Geo, ribbon2Mat);
    bouquetGroup.add(ribbon1Mesh, ribbon2Mesh);

    // Saplaq və yarpaqların parıltısı üçün studiya işıqları
    const keyLight = new THREE.PointLight(0xffffff, 18, 20);
    keyLight.position.set(3, 3, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xa1a1aa, 14, 20);
    rimLight.position.set(-4, -2, 3);
    scene.add(rimLight);

    // 6. Havada Yuxarı Süzülən Zərif İşıq Zərrəcikləri
    const moteCount = isMobile ? 70 : 130;
    const motePositions = new Float32Array(moteCount * 3);
    const moteSpeeds = new Float32Array(moteCount);

    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = (Math.random() - 0.5) * 6.8;
      motePositions[i * 3 + 1] = (Math.random() - 0.5) * 5.6;
      motePositions[i * 3 + 2] = (Math.random() - 0.5) * 4.2;
      moteSpeeds[i] = 0.14 + Math.random() * 0.24;
    }

    const motesGeo = new THREE.BufferGeometry();
    motesGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));

    const motesMat = new THREE.PointsMaterial({
      color: 0xf4f4f5,
      size: 0.024,
      transparent: true,
      opacity: 0.4,
    });

    const motes = new THREE.Points(motesGeo, motesMat);
    scene.add(motes);

    // Kursor və toxunuş izləmə
    const targetMouse = new THREE.Vector2(0, 0);
    const smoothMouse = new THREE.Vector2(0, 0);
    let targetIntensity = 0.2;
    let smoothIntensity = 0.2;

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
      targetMouse.set(nx, ny);
      targetIntensity = 1.0;
    };

    const onMouseMove = (e: MouseEvent) => updatePointer(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth;
      height = container.clientHeight;
      const mobileNow = width < 768;
      camera.aspect = width / height;
      camera.position.z = mobileNow ? 8.6 : 7.5;
      bouquetGroup.position.x = mobileNow ? 0 : -0.35;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let animId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      const elapsed = clock.getElapsedTime();

      smoothMouse.lerp(targetMouse, 0.055);
      targetIntensity = THREE.MathUtils.lerp(targetIntensity, 0.18, 0.025);
      smoothIntensity = THREE.MathUtils.lerp(smoothIntensity, targetIntensity, 0.07);

      for (let i = 0; i < petalMaterials.length; i++) {
        petalMaterials[i].uniforms.uTime.value = elapsed;
        petalMaterials[i].uniforms.uMouse.value.copy(smoothMouse);
        petalMaterials[i].uniforms.uIntensity.value = smoothIntensity;
      }

      wrapMat.uniforms.uTime.value = elapsed;
      wrapMat.uniforms.uMouse.value.copy(smoothMouse);

      ribbon1Mat.uniforms.uTime.value = elapsed;
      ribbon2Mat.uniforms.uTime.value = elapsed;

      // Buketin zərif fırlanması və kursora əyilməsi
      bouquetGroup.rotation.y = Math.sin(elapsed * 0.35) * 0.35 + smoothMouse.x * 0.55;
      bouquetGroup.rotation.x = 0.22 - smoothMouse.y * 0.24 + Math.cos(elapsed * 0.4) * 0.04;
      bouquetGroup.rotation.z = -0.06 - smoothMouse.x * 0.14;

      const posAttr = motesGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < moteCount; i++) {
        let y = posAttr.getY(i) + moteSpeeds[i] * 0.008;
        if (y > 2.8) y = -2.8;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
      motes.rotation.y = elapsed * 0.04;

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchmove', onTouchMove);
      resizeObserver.disconnect();

      petalGeo.dispose();
      petalMaterials.forEach((m) => m.dispose());
      stemGeometries.forEach((g) => g.dispose());
      stemMat.dispose();
      leafGeo.dispose();
      leafMat.dispose();
      wrapGeo.dispose();
      wrapMat.dispose();
      waistTieGeo.dispose();
      waistTieMat.dispose();
      ribbon1Geo.dispose();
      ribbon2Geo.dispose();
      ribbon1Mat.dispose();
      ribbon2Mat.dispose();
      motesGeo.dispose();
      motesMat.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none opacity-95"
    />
  );
}