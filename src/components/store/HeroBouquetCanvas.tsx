'use client';

import { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Float, Sparkles, Ring } from '@react-three/drei';
import * as THREE from 'three';

function createBotanicalRosePetalGeometry(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(0.42, 0.5, 20, 22);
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

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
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

const HERO_PALETTES: RosePalette[] = [
  {
    base: '#D6C7B2',
    mid: '#F5EFE6',
    tip: '#FFFFFF',
    sheen: '#FFFFFF',
    emissive: '#3F3A34',
  },
  {
    base: '#4C0519',
    mid: '#BE123C',
    tip: '#FB7185',
    sheen: '#FECDD3',
    emissive: '#3B0714',
  },
  {
    base: '#831843',
    mid: '#EC4899',
    tip: '#FBCFE8',
    sheen: '#FDF2F8',
    emissive: '#500724',
  },
];

function HeroRose({
  position,
  domeTilt,
  spinOffset,
  scale,
  petalGeo,
  petalTexture,
  palette,
}: {
  position: [number, number, number];
  domeTilt: [number, number, number];
  spinOffset: number;
  scale: number;
  petalGeo: THREE.BufferGeometry;
  petalTexture: THREE.CanvasTexture;
  palette: RosePalette;
}) {
  const spinRef = useRef<THREE.Group>(null);

  const petalSpecs = useMemo(() => {
    const count = 22;
    const goldenAngle = 2.39996323;

    return Array.from({ length: count }, (_, i) => {
      const t = i / (count - 1);
      return {
        angle: i * goldenAngle,
        radius: 0.015 + Math.pow(t, 0.85) * 0.11,
        yOffset: (1 - t) * 0.048 - 0.014,
        tilt: 0.14 + t * 0.88,
        pScale: 0.34 + Math.pow(t, 0.65) * 0.68,
      };
    });
  }, []);

  useFrame((state) => {
    if (!spinRef.current) return;
    spinRef.current.rotation.y = spinOffset + state.clock.getElapsedTime() * 0.22;
  });

  return (
    <group position={position} rotation={domeTilt} scale={scale}>
      <group ref={spinRef}>
        <mesh position={[0, 0.03, 0]}>
          <sphereGeometry args={[0.038, 12, 12]} />
          <meshStandardMaterial color={palette.base} roughness={0.6} />
        </mesh>

        {petalSpecs.map((spec, idx) => (
          <group key={idx} rotation={[0, spec.angle, 0]} position={[0, spec.yOffset, 0]}>
            <group position={[0, 0, spec.radius]} rotation={[spec.tilt, 0, 0]}>
              <mesh geometry={petalGeo} scale={spec.pScale}>
                <meshPhysicalMaterial
                  map={petalTexture}
                  emissive={palette.emissive}
                  emissiveIntensity={0.32}
                  roughness={0.46}
                  metalness={0.04}
                  sheen={1.0}
                  sheenRoughness={0.35}
                  sheenColor={palette.sheen}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}

function HeroHologramScene() {
  const bouquetRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const { viewport, pointer } = useThree();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const petalGeo = useMemo(() => createBotanicalRosePetalGeometry(), []);
  const textures = useMemo(() => {
    if (typeof document === 'undefined') return [];
    return HERO_PALETTES.map((pal) => createPetalTexture(pal.base, pal.mid, pal.tip));
  }, []);

  useEffect(() => {
    return () => {
      petalGeo.dispose();
      textures.forEach((tex) => tex.dispose());
    };
  }, [petalGeo, textures]);

  // 7 güllük kompakt holoqram buketi (1 mərkəz + 6 ətraf)
  const roses = useMemo(() => {
    const list: {
      id: number;
      position: [number, number, number];
      domeTilt: [number, number, number];
      spinOffset: number;
      scale: number;
      paletteIdx: number;
    }[] = [
      {
        id: 0,
        position: [0, 0, 0.24],
        domeTilt: [Math.PI * 0.48, 0, 0],
        spinOffset: 0.2,
        scale: 1.05,
        paletteIdx: 0,
      },
    ];

    const count = 6;
    const radius = 0.84;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      list.push({
        id: i + 1,
        position: [x, y, 0.05],
        domeTilt: [Math.PI * 0.48 - y * 0.24, x * 0.24, 0],
        spinOffset: i * 1.05,
        scale: 0.94,
        paletteIdx: i % 2 === 0 ? 1 : 2,
      });
    }

    return list;
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    if (bouquetRef.current) {
      // Telefonda dar ekran (viewport.width < 4) üçün avtomatik kiçilmə
      const isMobileViewport = viewport.width < 4.2;
      const responsiveScale = isMobileViewport
        ? THREE.MathUtils.clamp(viewport.width / 3.9, 0.56, 0.76)
        : THREE.MathUtils.clamp(viewport.width / 6.8, 0.82, 1.08);

      bouquetRef.current.scale.setScalar(responsiveScale);

      // Yüngül avto-fırlanma + kursor/toxunma izləmə
      bouquetRef.current.rotation.z = t * 0.14;
      bouquetRef.current.rotation.x = THREE.MathUtils.lerp(
        bouquetRef.current.rotation.x,
        pointer.y * 0.22,
        0.05
      );
      bouquetRef.current.rotation.y = THREE.MathUtils.lerp(
        bouquetRef.current.rotation.y,
        pointer.x * 0.22,
        0.05
      );
    }

    // Holoqram orbital halqalarının fırlanması
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.25;
      ring1Ref.current.rotation.x = 0.45 + Math.sin(t * 0.5) * 0.08;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.18;
      ring2Ref.current.rotation.y = -0.35 + Math.cos(t * 0.4) * 0.08;
    }
  });

  if (!mounted || textures.length === 0) return null;

  return (
    <>
      <ambientLight intensity={0.75} color="#FFF8F3" />
      <directionalLight position={[3, 5, 6]} intensity={2.4} color="#FFFDF9" />
      <pointLight position={[-3, 2, 4]} intensity={2.0} color="#FDA4AF" />
      <pointLight position={[3, -2, 4]} intensity={1.8} color="#FDE68A" />
      <Environment preset="studio" />

      <Sparkles
        count={28}
        scale={4.2}
        size={1.5}
        speed={0.3}
        opacity={0.5}
        color="#FDE68A"
      />

      <Float speed={1.4} rotationIntensity={0.08} floatIntensity={0.22}>
        <group ref={bouquetRef}>
          {/* Holoqram orbital işıq halqaları */}
          <Ring ref={ring1Ref} args={[1.48, 1.505, 64]} position={[0, 0, -0.1]}>
            <meshBasicMaterial
              color="#D4AF37"
              transparent
              opacity={0.35}
              side={THREE.DoubleSide}
            />
          </Ring>
          <Ring ref={ring2Ref} args={[1.66, 1.675, 64]} position={[0, 0, -0.18]}>
            <meshBasicMaterial
              color="#FBCFE8"
              transparent
              opacity={0.22}
              side={THREE.DoubleSide}
            />
          </Ring>

          {roses.map((r) => (
            <HeroRose
              key={r.id}
              position={r.position}
              domeTilt={r.domeTilt}
              spinOffset={r.spinOffset}
              scale={r.scale}
              petalGeo={petalGeo}
              petalTexture={textures[r.paletteIdx]}
              palette={HERO_PALETTES[r.paletteIdx]}
            />
          ))}
        </group>
      </Float>
    </>
  );
}

export default function HeroBouquetCanvas() {
  return (
    <div className="relative w-full h-[300px] sm:h-[400px] lg:h-[480px] flex items-center justify-center">
      {/* Arxa yumşaq holoqram parıltısı */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-56 h-56 sm:w-80 sm:h-80 rounded-full blur-3xl opacity-30"
        style={{
          background:
            'radial-gradient(circle, rgba(212,175,55,0.45) 0%, rgba(244,63,94,0.2) 55%, transparent 100%)',
        }}
      />

      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 5.2], fov: 38 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <HeroHologramScene />
      </Canvas>
    </div>
  );
}