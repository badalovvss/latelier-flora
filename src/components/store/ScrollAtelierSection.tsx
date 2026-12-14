'use client';

import { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Sparkles } from '@react-three/drei';
import { useScroll, useTransform, useSpring, motion, MotionValue } from 'framer-motion';
import * as THREE from 'three';

const STAGES = [
  {
    code: '01 / SEÇİM',
    title: 'Ekvadorun yüksək zirvələrindən',
    italic: 'seçilən ləçəklər',
    desc: 'Hər bir qızılgül yalnız tam yetişmə anında toplanır və soyuq zəncirlə Bakı atelyemizə çatdırılır.',
  },
  {
    code: '02 / MEMARLIQ',
    title: 'Əl işi ilə qurulan',
    italic: 'simmetriya və həcm',
    desc: 'Floristlərimiz hər budağı xüsusi bucaq altında yerləşdirərək buketin 360° mükəmməl formasını yaradır.',
  },
  {
    code: "03 / L'ATELIER FLORA",
    title: 'Unudulmaz anların',
    italic: 'imzası',
    desc: 'Sizin duyğularınızı sözsüz ifadə edən, yaddaşlarda iz buraxan kutyur çiçək sənəti.',
  },
];

// Həqiqi fincanvari (cupped) və yuxarı kənarı geri qatlanmış qızılgül ləçəyi
function createBotanicalRosePetalGeometry(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(0.42, 0.5, 22, 24);
  geo.translate(0, 0.25, 0);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);

    const u = THREE.MathUtils.clamp(x / 0.21, -1, 1);
    const v = THREE.MathUtils.clamp(y / 0.5, 0, 1);

    const widthCurve = Math.sin(Math.pow(v, 0.62) * Math.PI * 0.86) * 1.14 + 0.14;
    const finalX = x * widthCurve;

    const deepCup = (1 - u * u) * Math.sin(v * Math.PI * 0.95) * 0.13;
    const lipCurl =
      v > 0.72
        ? -Math.pow((v - 0.72) / 0.28, 2.1) * (0.058 + (1 - u * u) * 0.038)
        : 0;
    const organicWave = Math.sin(u * Math.PI * 2.0) * Math.pow(v, 1.5) * 0.011;

    pos.setXYZ(i, finalX, y, deepCup + lipCurl + organicWave);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

// Qızılgül yarpağı geometrisi
function createBotanicalLeafGeometry(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(0.22, 0.42, 12, 16);
  geo.translate(0, 0.21, 0);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = THREE.MathUtils.clamp(x / 0.11, -1, 1);
    const v = THREE.MathUtils.clamp(y / 0.42, 0, 1);

    const bladeWidth = Math.sin(Math.pow(v, 0.75) * Math.PI) * 1.08;
    const arch = -Math.pow(v, 1.8) * 0.08 + Math.abs(u) * 0.018;

    pos.setXYZ(i, x * bladeWidth, y, arch);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

// Prosedural Ləçək Rəng & Damar Teksturası
function createPetalTexture(baseHex: string, midHex: string, tipHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 256, 0, 0);
    grad.addColorStop(0.0, baseHex);
    grad.addColorStop(0.48, midHex);
    grad.addColorStop(1.0, tipHex);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.lineWidth = 1.0;
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(128 + i * 4, 256);
      ctx.quadraticCurveTo(128 + i * 11, 128, 128 + i * 16, 0);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface RosePalette {
  base: string;
  mid: string;
  tip: string;
  sheen: string;
  emissive: string;
}

const ROSE_PALETTES: RosePalette[] = [
  // 1. İpək Şampan & Ağ (Vendela White)
  {
    base: '#D6C7B2',
    mid: '#F5EFE6',
    tip: '#FFFFFF',
    sheen: '#FFFFFF',
    emissive: '#3F3A34',
  },
  // 2. Kral Ekvador Qırmızısı (Freedom Red)
  {
    base: '#4C0519',
    mid: '#BE123C',
    tip: '#FB7185',
    sheen: '#FECDD3',
    emissive: '#3B0714',
  },
  // 3. Qızılgül Çəhrayısı (Pink O'Hara)
  {
    base: '#831843',
    mid: '#EC4899',
    tip: '#FBCFE8',
    sheen: '#FDF2F8',
    emissive: '#500724',
  },
  // 4. İngilis Bağçası Şaftalı-Mərcan (Juliet Rose)
  {
    base: '#9A3412',
    mid: '#F43F5E',
    tip: '#FDBA74',
    sheen: '#FFEDD5',
    emissive: '#431407',
  },
];

// Öz simmetrik günbəz bucağı ilə müştəriyə doğru baxan 3D Qızılgül
function RealisticRose({
  position,
  domeTilt,
  spinOffset,
  targetScale,
  petalGeo,
  leafGeo,
  petalTexture,
  palette,
  appearStart,
  appearEnd,
  smoothProgress,
}: {
  position: [number, number, number];
  domeTilt: [number, number, number];
  spinOffset: number;
  targetScale: number;
  petalGeo: THREE.BufferGeometry;
  leafGeo: THREE.BufferGeometry;
  petalTexture: THREE.CanvasTexture;
  palette: RosePalette;
  appearStart: number;
  appearEnd: number;
  smoothProgress: MotionValue<number>;
}) {
  const outerRef = useRef<THREE.Group>(null);
  const spinRef = useRef<THREE.Group>(null);
  const petalPivots = useRef<(THREE.Group | null)[]>([]);

  const petalSpecs = useMemo(() => {
    const count = 26;
    const goldenAngle = 2.39996323;

    return Array.from({ length: count }, (_, i) => {
      const t = i / (count - 1);
      const angle = i * goldenAngle;
      const radius = 0.015 + Math.pow(t, 0.85) * 0.115;
      const yOffset = (1 - t) * 0.052 - 0.015;

      const closedTilt = 0.08 + t * 0.4;
      const openTilt = 0.14 + t * 0.92;
      const scale = 0.34 + Math.pow(t, 0.65) * 0.7;

      return {
        angle,
        radius,
        yOffset,
        closedTilt,
        openTilt,
        scale,
      };
    });
  }, []);

  useFrame((state) => {
    if (!outerRef.current || !spinRef.current) return;
    const p = smoothProgress.get();
    const t = state.clock.getElapsedTime();

    const localP = THREE.MathUtils.clamp(
      (p - appearStart) / Math.max(0.01, appearEnd - appearStart),
      0,
      1
    );
    const eased = 1 - Math.pow(1 - localP, 3);

    outerRef.current.scale.setScalar(Math.max(0.0001, targetScale * eased));
    spinRef.current.rotation.y = spinOffset + p * 1.25 + t * 0.16;

    for (let i = 0; i < petalSpecs.length; i++) {
      const pivot = petalPivots.current[i];
      if (!pivot) continue;
      const spec = petalSpecs[i];
      pivot.rotation.x = THREE.MathUtils.lerp(spec.closedTilt, spec.openTilt, eased);
    }
  });

  return (
    <group ref={outerRef} position={position} rotation={domeTilt}>
      <group ref={spinRef}>
        <mesh position={[0, 0.032, 0]}>
          <sphereGeometry args={[0.04, 14, 14]} />
          <meshStandardMaterial color={palette.base} roughness={0.6} />
        </mesh>

        {petalSpecs.map((spec, idx) => (
          <group
            key={idx}
            rotation={[0, spec.angle, 0]}
            position={[0, spec.yOffset, 0]}
          >
            <group
              ref={(el) => {
                petalPivots.current[idx] = el;
              }}
              position={[0, 0, spec.radius]}
              rotation={[spec.closedTilt, 0, 0]}
            >
              <mesh geometry={petalGeo} scale={[spec.scale, spec.scale, spec.scale]}>
                <meshPhysicalMaterial
                  map={petalTexture}
                  emissive={palette.emissive}
                  emissiveIntensity={0.26}
                  roughness={0.5}
                  metalness={0.02}
                  sheen={1.0}
                  sheenRoughness={0.4}
                  sheenColor={palette.sheen}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          </group>
        ))}

        {/* Zümrüd yaşıl yarpaqlar */}
        {[0, 1.25, 2.5, 3.75, 5.0].map((leafAngle, lIdx) => (
          <group key={lIdx} rotation={[0, leafAngle, 0]} position={[0, -0.032, 0]}>
            <mesh
              geometry={leafGeo}
              position={[0, 0, 0.115]}
              rotation={[1.4, 0, 0]}
              scale={[0.92, 0.98, 0.92]}
            >
              <meshStandardMaterial
                color="#166534"
                emissive="#052E16"
                emissiveIntensity={0.3}
                roughness={0.42}
                metalness={0.06}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

// 13 qızılgüldən ibarət kompakt, simmetrik və yığcam buket (1 mərkəz + 6 daxili + 6 xarici)
function RealisticBouquetScene({
  smoothProgress,
}: {
  smoothProgress: MotionValue<number>;
}) {
  const bouquetRef = useRef<THREE.Group>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const petalGeo = useMemo(() => createBotanicalRosePetalGeometry(), []);
  const leafGeo = useMemo(() => createBotanicalLeafGeometry(), []);

  const textures = useMemo(() => {
    if (typeof document === 'undefined') return [];
    return ROSE_PALETTES.map((pal) => createPetalTexture(pal.base, pal.mid, pal.tip));
  }, []);

  useEffect(() => {
    return () => {
      petalGeo.dispose();
      leafGeo.dispose();
      textures.forEach((tex) => tex.dispose());
    };
  }, [petalGeo, leafGeo, textures]);

  const roses = useMemo(() => {
    const items: {
      id: number;
      position: [number, number, number];
      domeTilt: [number, number, number];
      spinOffset: number;
      targetScale: number;
      paletteIdx: number;
      appearStart: number;
      appearEnd: number;
    }[] = [];

    const computeSymmetricDomeTilt = (x: number, y: number): [number, number, number] => {
      const tiltStrength = 0.21;
      const rotX = Math.PI * 0.48 - y * tiltStrength;
      const rotY = x * tiltStrength;
      return [rotX, rotY, 0];
    };

    // 1. Mərkəzi baş gül
    items.push({
      id: 0,
      position: [0, 0, 0.28],
      domeTilt: [Math.PI * 0.48, 0, 0],
      spinOffset: 0.3,
      targetScale: 0.96,
      paletteIdx: 0,
      appearStart: 0.0,
      appearEnd: 0.16,
    });

    // 2. Daxili halqa (6 simmetrik gül — radius 0.78)
    const innerCount = 6;
    const innerRadius = 0.78;
    for (let i = 0; i < innerCount; i++) {
      const angle = (i / innerCount) * Math.PI * 2;
      const x = Math.cos(angle) * innerRadius;
      const y = Math.sin(angle) * innerRadius;
      const z = 0.12;

      items.push({
        id: i + 1,
        position: [x, y, z],
        domeTilt: computeSymmetricDomeTilt(x, y),
        spinOffset: i * (Math.PI / 3),
        targetScale: 0.92,
        paletteIdx: i % 2 === 0 ? 1 : 2,
        appearStart: 0.08,
        appearEnd: 0.34,
      });
    }

    // 3. Xarici simmetrik halqa (6 gül — daxili halqanın aralarındakı boşluqlara yerləşir, radius 1.44)
    const outerCount = 6;
    const outerRadius = 1.44;
    for (let i = 0; i < outerCount; i++) {
      const angle = (i / outerCount) * Math.PI * 2 + Math.PI / 6;
      const x = Math.cos(angle) * outerRadius;
      const y = Math.sin(angle) * outerRadius;
      const z = -0.08;

      items.push({
        id: i + 7,
        position: [x, y, z],
        domeTilt: computeSymmetricDomeTilt(x, y),
        spinOffset: i * (Math.PI / 3) + 0.5,
        targetScale: 0.88,
        paletteIdx: i % 2 === 0 ? 0 : 3,
        appearStart: 0.28,
        appearEnd: 0.62,
      });
    }

    return items;
  }, []);

  useFrame((state) => {
    if (!bouquetRef.current) return;
    const p = smoothProgress.get();
    const t = state.clock.getElapsedTime();

    bouquetRef.current.rotation.z = p * Math.PI * 0.65 + Math.sin(t * 0.2) * 0.035;
    bouquetRef.current.rotation.x = Math.sin(p * Math.PI) * 0.07;
    bouquetRef.current.rotation.y = Math.cos(p * Math.PI) * 0.07;

    // Daha yığcam buket ölçüsü
    const scale = 0.72 + p * 0.14;
    bouquetRef.current.scale.setScalar(scale);
  });

  if (!mounted || textures.length === 0) return null;

  return (
    <>
      <ambientLight intensity={0.72} color="#FFF8F3" />
      <directionalLight position={[3, 5, 7]} intensity={2.45} color="#FFFDF9" />
      <pointLight position={[-4, 2, 5]} intensity={2.0} color="#FDA4AF" />
      <pointLight position={[4, -3, 5]} intensity={1.8} color="#FDE68A" />
      <Environment preset="studio" />

      <Sparkles
        count={32}
        scale={6.4}
        size={1.4}
        speed={0.25}
        opacity={0.38}
        color="#FDE68A"
      />

      <Float speed={1.1} rotationIntensity={0.05} floatIntensity={0.18}>
        <group ref={bouquetRef}>
          {roses.map((r) => (
            <RealisticRose
              key={r.id}
              position={r.position}
              domeTilt={r.domeTilt}
              spinOffset={r.spinOffset}
              targetScale={r.targetScale}
              petalGeo={petalGeo}
              leafGeo={leafGeo}
              petalTexture={textures[r.paletteIdx]}
              palette={ROSE_PALETTES[r.paletteIdx]}
              appearStart={r.appearStart}
              appearEnd={r.appearEnd}
              smoothProgress={smoothProgress}
            />
          ))}
        </group>
      </Float>
    </>
  );
}

export default function ScrollAtelierSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 85,
    damping: 26,
    mass: 0.45,
  });

  useEffect(() => {
    const unsubscribe = scrollYProgress.on('change', (v) => {
      if (v < 0.34) setActiveIndex(0);
      else if (v < 0.68) setActiveIndex(1);
      else setActiveIndex(2);
    });
    return () => unsubscribe();
  }, [scrollYProgress]);

  const textOpacity = useTransform(
    scrollYProgress,
    [0, 0.12, 0.28, 0.34, 0.44, 0.62, 0.68, 0.78, 0.96, 1],
    [0.2, 1, 1, 0.2, 1, 1, 0.2, 1, 1, 0.85]
  );

  const textY = useTransform(scrollYProgress, [0, 1], [16, -16]);
  const currentStage = STAGES[activeIndex];

  return (
    <section
      ref={containerRef}
      className="relative h-[260vh] bg-[#09090B] text-white select-none"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 z-0">
          <Canvas
            dpr={[1, 1.5]}
            camera={{ position: [0, 0, 6.0], fov: 40 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          >
            <RealisticBouquetScene smoothProgress={smoothProgress} />
          </Canvas>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-1"
          style={{
            background:
              'radial-gradient(circle at center, rgba(9,9,11,0.74) 0%, rgba(9,9,11,0.36) 46%, rgba(9,9,11,0.82) 100%)',
          }}
        />

        <motion.div
          style={{ opacity: textOpacity, y: textY }}
          className="relative z-10 max-w-2xl mx-auto px-6 text-center space-y-4 pointer-events-none"
        >
          <p className="text-[11px] sm:text-xs uppercase tracking-[0.32em] text-gold font-semibold">
            {currentStage.code}
          </p>

          <h2 className="font-serif text-3xl sm:text-5xl lg:text-[3.35rem] font-semibold tracking-tight text-white leading-[1.12] drop-shadow-[0_6px_28px_rgba(0,0,0,0.95)]">
            {currentStage.title}{' '}
            <span className="italic font-normal text-[#F4F4F5]">
              {currentStage.italic}
            </span>
          </h2>

          <p className="text-xs sm:text-sm text-[#E4E4E7] max-w-md mx-auto leading-relaxed drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
            {currentStage.desc}
          </p>
        </motion.div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2">
          {STAGES.map((stage, idx) => (
            <span
              key={stage.code}
              className={`h-1 rounded-full transition-all duration-300 ${
                idx === activeIndex ? 'w-8 bg-white' : 'w-2 bg-white/30'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}