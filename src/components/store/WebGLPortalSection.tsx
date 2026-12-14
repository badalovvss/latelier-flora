'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValueEvent,
} from 'framer-motion';

export default function WebGLPortalSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const progressValueRef = useRef(0);
  const [activeStage, setActiveStage] = useState(0);

  // 'start start' -> panel ekrana kilidlənən an (0)
  // 'end end' -> panelin kilidi açılıb yuxarı sürüşməyə başladığı an (1)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 26,
    restDelta: 0.001,
  });

  useMotionValueEvent(smoothScroll, 'change', (v) => {
    progressValueRef.current = v;
    if (v < 0.32) {
      setActiveStage(0);
    } else if (v < 0.64) {
      setActiveStage(1);
    } else {
      setActiveStage(2);
    }
  });

  // 1-ci bənd: [0.00 - 0.31] aralığında kilidli ekranda oxunur
  const text1Opacity = useTransform(smoothScroll, [0.0, 0.06, 0.23, 0.31], [0, 1, 1, 0]);
  const text1Scale = useTransform(smoothScroll, [0.0, 0.07, 0.23, 0.31], [0.92, 1, 1, 1.08]);
  const text1Y = useTransform(smoothScroll, [0.0, 0.07, 0.23, 0.31], [18, 0, 0, -18]);

  // 2-ci bənd: [0.33 - 0.63] aralığında kilidli ekranda oxunur
  const text2Opacity = useTransform(smoothScroll, [0.33, 0.4, 0.55, 0.63], [0, 1, 1, 0]);
  const text2Scale = useTransform(smoothScroll, [0.33, 0.4, 0.55, 0.63], [0.92, 1, 1, 1.08]);
  const text2Y = useTransform(smoothScroll, [0.33, 0.4, 0.55, 0.63], [18, 0, 0, -18]);

  // 3-cü bənd: [0.65 - 1.00] aralığında tam mərkəzdə açılır və paneldən çıxmadan oxunur
  const text3Opacity = useTransform(smoothScroll, [0.65, 0.73, 0.96, 1.0], [0, 1, 1, 1]);
  const text3Scale = useTransform(smoothScroll, [0.65, 0.74, 1.0], [0.92, 1, 1.02]);
  const text3Y = useTransform(smoothScroll, [0.65, 0.74, 1.0], [18, 0, 0]);

  useEffect(() => {
    const container = canvasHostRef.current;
    if (!container) return;

    let width = container.clientWidth;
    let height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x09090b, 0.085);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 60);
    camera.position.set(0, 0, 11);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Studiya İşıqları (Saf Ağ & Gümüşü)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const spotLight1 = new THREE.PointLight(0xffffff, 42, 25);
    spotLight1.position.set(4, 4, 6);
    scene.add(spotLight1);

    const spotLight2 = new THREE.PointLight(0xa1a1aa, 30, 25);
    spotLight2.position.set(-5, -3, 3);
    scene.add(spotLight2);

    // 3D Memarlıq Tunel Halqaları
    const tunnelGroup = new THREE.Group();
    scene.add(tunnelGroup);

    const ringCount = 14;
    const rings: THREE.Mesh[] = [];
    const ringGeo = new THREE.TorusGeometry(3.2, 0.014, 16, 120);

    for (let i = 0; i < ringCount; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? 0xffffff : 0x71717a,
        metalness: 0.9,
        roughness: 0.2,
        transparent: true,
        opacity: 0.38,
      });
      const ring = new THREE.Mesh(ringGeo, mat);
      ring.position.z = 8 - i * 1.9;
      ring.rotation.z = i * 0.24;
      const scale = 1 + (i % 3) * 0.08;
      ring.scale.set(scale, scale, 1);
      tunnelGroup.add(ring);
      rings.push(ring);
    }

    // Mərkəzi Maye-Xrom TorusKnot Heykəli
    const knotGeo = new THREE.TorusKnotGeometry(1.15, 0.34, 180, 32, 2, 3);
    const knotMat = new THREE.MeshPhysicalMaterial({
      color: 0x18181b,
      metalness: 0.95,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 1.0,
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    knotMesh.position.z = -3.5;
    scene.add(knotMesh);

    const pointer = new THREE.Vector2(0, 0);
    const onPointerMove = (e: MouseEvent) => {
      if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) {
        return;
      }
      const rect = container.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    window.addEventListener('mousemove', onPointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth;
      height = container.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    let animId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();
      const p = progressValueRef.current;

      // Scroll-a bağlı tunel içi kamera uçuşu
      camera.position.z = THREE.MathUtils.lerp(11.5, -0.8, p);
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointer.x * 0.65, 0.05);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, pointer.y * 0.45, 0.05);
      camera.lookAt(0, 0, -4);

      rings.forEach((ring, idx) => {
        const dir = idx % 2 === 0 ? 1 : -1;
        ring.rotation.z = idx * 0.24 + t * 0.12 * dir + p * Math.PI * dir;
      });

      knotMesh.rotation.x = t * 0.25 + p * Math.PI * 2;
      knotMesh.rotation.y = t * 0.35 + p * Math.PI * 1.5;

      spotLight1.position.x = Math.cos(t * 0.8) * 5;
      spotLight1.position.y = Math.sin(t * 0.8) * 5;

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onPointerMove);
      ro.disconnect();

      ringGeo.dispose();
      rings.forEach((r) => (r.material as THREE.Material).dispose());
      knotGeo.dispose();
      knotMat.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative h-[280vh] sm:h-[310vh] bg-[#09090B] text-white border-y border-white/10"
    >
      <div className="sticky top-24 md:top-20 h-[calc(100dvh-6rem)] md:h-[calc(100dvh-5rem)] min-h-[480px] overflow-hidden flex items-center justify-center">
        {/* 3D WebGL Tunel Kanvası */}
        <div
          ref={canvasHostRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {/* Mərkəzi Scroll-Linked Tipoqrafiya Qatları */}
        <div className="relative z-10 w-full h-full max-w-4xl mx-auto px-4 pointer-events-none">
          <motion.div
            style={{ opacity: text1Opacity, scale: text1Scale, y: text1Y }}
            className="absolute inset-0 flex flex-col items-center justify-center text-center px-4"
          >
            <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.32em] text-[#A1A1AA] mb-3">
              01 / FƏZA VƏ FORM
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-white">
              Hər buket bir <span className="italic font-normal text-[#A1A1AA]">memarlıq</span> əsəridir
            </h2>
          </motion.div>

          <motion.div
            style={{ opacity: text2Opacity, scale: text2Scale, y: text2Y }}
            className="absolute inset-0 flex flex-col items-center justify-center text-center px-4"
          >
            <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.32em] text-[#A1A1AA] mb-3">
              02 / DƏQİQLİK VƏ ZƏRİFLİK
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-white">
              İşıq, kölgə və <span className="italic font-normal text-[#A1A1AA]">təravət</span> harmoniyası
            </h2>
          </motion.div>

          <motion.div
            style={{ opacity: text3Opacity, scale: text3Scale, y: text3Y }}
            className="absolute inset-0 flex flex-col items-center justify-center text-center px-4"
          >
            <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.32em] text-[#A1A1AA] mb-3">
              03 / L&apos;ATELIER FLORA
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-white">
              Unudulmaz anların <span className="italic font-normal text-[#A1A1AA]">imzası</span>
            </h2>
          </motion.div>
        </div>

        {/* Aşağı Mərhələ Göstəricisi (01 — 02 — 03) */}
        <div className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2.5 pointer-events-none">
          {[0, 1, 2].map((idx) => (
            <span
              key={idx}
              className={`h-1 rounded-full transition-all duration-300 ${
                activeStage === idx ? 'w-10 bg-white' : 'w-3 bg-white/25'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}