'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Rotate3d, Sparkles, Play, Pause } from 'lucide-react';

export default function LuxuryBouquet3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const controlsRef = useRef<OrbitControls | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Səhnə və Kamera
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 3.4, 6.8);

    // 2. Renderer (Yüksək keyfiyyətli kölgə və tonlama)
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // 3. 360° Orbit İdarəetmə
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 4.2;
    controls.maxDistance = 9.5;
    controls.minPolarAngle = Math.PI / 6;
    controls.maxPolarAngle = Math.PI / 2.05;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.6;
    controls.target.set(0, 1.35, 0);
    controlsRef.current = controls;

    // 4. Studiya İşıqlandırması
    const ambientLight = new THREE.AmbientLight('#FFF8EE', 1.3);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight('#FFF5E4', 2.4);
    keyLight.position.set(4.5, 8, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight('#C5A059', 2.2, 15);
    rimLight.position.set(-4, 4, -4);
    scene.add(rimLight);

    const warmFill = new THREE.PointLight('#F4C2B8', 1.4, 12);
    warmFill.position.set(3, 2, -3);
    scene.add(warmFill);

    // 5. Ana Kompozisiya Qrupu
    const bouquetGroup = new THREE.Group();
    scene.add(bouquetGroup);

    // Məxmər Zümrüd Hədiyyə Qutusu (Hatbox)
    const velvetMaterial = new THREE.MeshStandardMaterial({
      color: '#1E352B',
      roughness: 0.78,
      metalness: 0.08,
    });

    const boxGeo = new THREE.CylinderGeometry(1.35, 1.28, 1.75, 64);
    const boxMesh = new THREE.Mesh(boxGeo, velvetMaterial);
    boxMesh.position.y = 0.88;
    boxMesh.castShadow = true;
    boxMesh.receiveShadow = true;
    bouquetGroup.add(boxMesh);

    // Qızılı Metalik Haşiyə və Lent
    const goldMaterial = new THREE.MeshStandardMaterial({
      color: '#D4AF37',
      roughness: 0.25,
      metalness: 0.88,
    });

    const topRimGeo = new THREE.TorusGeometry(1.36, 0.032, 20, 64);
    const topRim = new THREE.Mesh(topRimGeo, goldMaterial);
    topRim.rotation.x = Math.PI / 2;
    topRim.position.y = 1.74;
    bouquetGroup.add(topRim);

    const ribbonBandGeo = new THREE.CylinderGeometry(1.365, 1.355, 0.16, 64);
    const ribbonBand = new THREE.Mesh(ribbonBandGeo, goldMaterial);
    ribbonBand.position.y = 1.15;
    bouquetGroup.add(ribbonBand);

    // Ön tərəfdə 3D İpək Bant (Bow)
    const bowGroup = new THREE.Group();
    bowGroup.position.set(0, 1.15, 1.37);
    const loopGeo = new THREE.TorusGeometry(0.22, 0.055, 16, 36);
    const leftLoop = new THREE.Mesh(loopGeo, goldMaterial);
    leftLoop.position.set(-0.2, 0.03, 0);
    leftLoop.rotation.set(0.2, 0.35, 0.45);
    leftLoop.scale.set(1.2, 0.75, 0.6);

    const rightLoop = new THREE.Mesh(loopGeo, goldMaterial);
    rightLoop.position.set(0.2, 0.03, 0);
    rightLoop.rotation.set(0.2, -0.35, -0.45);
    rightLoop.scale.set(1.2, 0.75, 0.6);

    const knotGeo = new THREE.SphereGeometry(0.085, 20, 20);
    const knot = new THREE.Mesh(knotGeo, goldMaterial);
    bowGroup.add(leftLoop, rightLoop, knot);
    bouquetGroup.add(bowGroup);

    // 6. Çoxqatlı 3D Qızılgül Yaradıcısı
    const createRose = (colorHex: string, scale = 1) => {
      const rose = new THREE.Group();
      const petalMat = new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness: 0.42,
        metalness: 0.05,
        side: THREE.DoubleSide,
      });

      // Mərkəzi qönçə
      const coreGeo = new THREE.ConeGeometry(0.14, 0.32, 20);
      const core = new THREE.Mesh(coreGeo, petalMat);
      core.position.y = 0.12;
      rose.add(core);

      // 3 halqa ləçək qatı
      const rings = [
        { count: 5, radius: 0.15, tilt: 0.45, petalSize: 0.2 },
        { count: 7, radius: 0.24, tilt: 0.72, petalSize: 0.26 },
        { count: 9, radius: 0.33, tilt: 0.98, petalSize: 0.31 },
      ];

      rings.forEach((ring, rIdx) => {
        for (let i = 0; i < ring.count; i++) {
          const angle = (i / ring.count) * Math.PI * 2 + rIdx * 0.4;
          const petalGeo = new THREE.SphereGeometry(
            ring.petalSize,
            16,
            14,
            0,
            Math.PI * 1.15,
            0,
            Math.PI * 0.65
          );
          const petal = new THREE.Mesh(petalGeo, petalMat);
          petal.position.set(
            Math.cos(angle) * ring.radius,
            0.08 - rIdx * 0.02,
            Math.sin(angle) * ring.radius
          );
          petal.rotation.y = -angle + Math.PI / 2;
          petal.rotation.x = ring.tilt;
          petal.castShadow = true;
          rose.add(petal);
        }
      });

      rose.scale.setScalar(scale);
      return rose;
    };

    // Buket günbəzində 19 ədəd 3D qızılgül yerləşdirək
    const rosePalette = ['#C86D51', '#D98A7C', '#E8B4A8', '#B84A39', '#F3D5CE'];
    const roseLayout = [
      { x: 0, y: 2.38, z: 0, s: 1.15, rx: 0, rz: 0 },
      // Daxili halqa (6 gül)
      ...Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return {
          x: Math.cos(a) * 0.62,
          y: 2.22,
          z: Math.sin(a) * 0.62,
          s: 1.02,
          rx: Math.sin(a) * 0.38,
          rz: -Math.cos(a) * 0.38,
        };
      }),
      // Xarici halqa (12 gül)
      ...Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2 + 0.25;
        return {
          x: Math.cos(a) * 1.14,
          y: 1.94,
          z: Math.sin(a) * 1.14,
          s: 0.94,
          rx: Math.sin(a) * 0.68,
          rz: -Math.cos(a) * 0.68,
        };
      }),
    ];

    roseLayout.forEach((item, idx) => {
      const color = rosePalette[idx % rosePalette.length];
      const rose = createRose(color, item.s);
      rose.position.set(item.x, item.y, item.z);
      rose.rotation.set(item.rx, idx * 0.7, item.rz);
      bouquetGroup.add(rose);
    });

    // Evkalipt və Yaşıl Yarpaqlar
    const leafMat = new THREE.MeshStandardMaterial({
      color: '#2D4D3F',
      roughness: 0.6,
      side: THREE.DoubleSide,
    });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const leafGeo = new THREE.SphereGeometry(0.28, 12, 12);
      leafGeo.scale(1.6, 0.12, 0.75);
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.position.set(Math.cos(a) * 1.38, 1.82, Math.sin(a) * 1.38);
      leaf.rotation.y = -a;
      leaf.rotation.z = -0.35;
      bouquetGroup.add(leaf);
    }

    // 7. Yumşaq Yer Kölgəsi Diski
    const shadowGeo = new THREE.CircleGeometry(2.4, 48);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: '#1E352B',
      transparent: true,
      opacity: 0.08,
    });
    const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.01;
    scene.add(shadowDisc);

    // 8. Havada Süzülən Qızılı Zərrəciklər
    const particleCount = 45;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 6.5;
      positions[i * 3 + 1] = Math.random() * 4.2 + 0.3;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6.5;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: '#C5A059',
      size: 0.06,
      transparent: true,
      opacity: 0.65,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // 9. Animasiya Dövrü
    let animId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Zərif nəfəs alma (floating) hərəkəti
      bouquetGroup.position.y = Math.sin(elapsed * 1.4) * 0.06;
      particles.rotation.y = elapsed * 0.08;

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // 10. Ekran Ölçüsü Dəyişəndə Uyğunlaşma
    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const toggleRotation = () => {
    const next = !autoRotate;
    setAutoRotate(next);
    if (controlsRef.current) {
      controlsRef.current.autoRotate = next;
    }
  };

  return (
    <div className="relative w-full h-[460px] sm:h-[520px] rounded-[2.2rem] bg-gradient-to-b from-cream-dark/90 via-white to-cream-dark/70 border border-border-soft shadow-[0_25px_60px_-15px_rgba(30,53,43,0.16)] overflow-hidden">
      {/* Üst Sol: 3D İnteraktiv Nişan */}
      <div className="absolute top-4 left-4 z-10 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-border-soft text-xs font-medium text-forest shadow-2xs pointer-events-none">
        <Rotate3d className="w-3.5 h-3.5 text-terracotta animate-spin" style={{ animationDuration: '8s' }} />
        <span>360° fırladın və yaxınlaşdırın</span>
      </div>

      {/* Üst Sağ: Avto-fırlanma Düyməsi */}
      <button
        type="button"
        onClick={toggleRotation}
        className="absolute top-4 right-4 z-10 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-forest text-cream text-xs font-medium hover:bg-forest-light transition-colors shadow-sm cursor-pointer"
      >
        {autoRotate ? (
          <>
            <Pause className="w-3 h-3 text-gold" />
            <span>Dayandır</span>
          </>
        ) : (
          <>
            <Play className="w-3 h-3 text-gold" />
            <span>Fırlat</span>
          </>
        )}
      </button>

      {/* WebGL Canvas Sahəsi */}
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* Alt Məlumat Zolağı */}
      <div className="absolute bottom-4 left-4 right-4 z-10 flex items-center justify-between px-4 py-3 rounded-2xl bg-white/85 backdrop-blur-md border border-border-soft pointer-events-none">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-gold shrink-0" />
          <div>
            <p className="font-serif text-sm sm:text-base font-semibold text-forest leading-none">
              Royal Velvet Hatbox 3D
            </p>
            <p className="text-[11px] text-muted mt-0.5">
              19 Ekvador qızılgülü • Qızılı ipək lent
            </p>
          </div>
        </div>
        <span className="text-xs font-bold text-terracotta">
          İnteraktiv Model
        </span>
      </div>
    </div>
  );
}