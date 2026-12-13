'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Rotate3d, Play, Pause, Loader2 } from 'lucide-react';

interface ModelViewer3DProps {
  modelUrl: string;
  sizeMultiplier?: number;
  title?: string;
  subtitle?: string;
  heightClass?: string;
}

export default function ModelViewer3D({
  modelUrl,
  sizeMultiplier = 1,
  title = '3D Kompozisiya',
  subtitle = '360° İnteraktiv Baxış',
  heightClass = 'h-[460px] sm:h-[520px]',
}: ModelViewer3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [loadingModel, setLoadingModel] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !modelUrl) return;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      36,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 2.6, 5.8);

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
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    scene.environmentIntensity = 0.85;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.8;
    controls.maxDistance = 8.5;
    controls.maxPolarAngle = Math.PI / 2.02;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.5;
    controls.target.set(0, 1.25, 0);
    controlsRef.current = controls;

    scene.add(new THREE.AmbientLight('#FFF9F0', 1.2));

    const keyLight = new THREE.DirectionalLight('#FFF6E8', 2.4);
    keyLight.position.set(4.5, 8.5, 5.5);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight('#D4AF37', 1.6, 14);
    rimLight.position.set(-4, 4, -4);
    scene.add(rimLight);

    const shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(2.1, 64),
      new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.35 })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.01;
    scene.add(shadowDisc);

    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    setLoadingModel(true);
    const loader = new GLTFLoader();
    loader.load(
      modelUrl,
      (gltf) => {
        const loadedModel = gltf.scene;
        const box = new THREE.Box3().setFromObject(loadedModel);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = (2.6 * sizeMultiplier) / maxDim;

        loadedModel.scale.setScalar(scale);
        loadedModel.position.sub(center.multiplyScalar(scale));
        loadedModel.position.y += (size.y * scale) / 2;

        loadedModel.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        stageGroup.add(loadedModel);
        setLoadingModel(false);
      },
      undefined,
      () => setLoadingModel(false)
    );

    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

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
      pmremGenerator.dispose();
      envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [modelUrl, sizeMultiplier]);

  const toggleRotation = () => {
    const next = !autoRotate;
    setAutoRotate(next);
    if (controlsRef.current) controlsRef.current.autoRotate = next;
  };

  return (
    <div
      className={`relative w-full ${heightClass} rounded-[2rem] bg-gradient-to-b from-[#1A1E24] via-[#121519] to-[#0B0D0F] border border-border-soft shadow-2xl overflow-hidden`}
    >
      <div className="absolute top-4 left-4 z-10 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0B0D0F]/80 backdrop-blur-md border border-white/10 text-xs font-medium text-forest pointer-events-none">
        <Rotate3d className="w-3.5 h-3.5 text-gold" />
        <span>360° fırladın və yaxınlaşdırın</span>
      </div>

      <button
        type="button"
        onClick={toggleRotation}
        className="absolute top-4 right-4 z-10 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-terracotta text-white text-xs font-medium hover:bg-terracotta-hover transition-colors cursor-pointer"
      >
        {autoRotate ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
        <span>{autoRotate ? 'Dayandır' : 'Fırlat'}</span>
      </button>

      {loadingModel && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0B0D0F]/80 backdrop-blur-xs gap-2 text-forest">
          <Loader2 className="w-7 h-7 animate-spin text-gold" />
          <span className="text-xs font-medium">3D model yüklənir...</span>
        </div>
      )}

      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      <div className="absolute bottom-4 left-4 right-4 z-10 flex items-center justify-between px-4 py-2.5 rounded-2xl bg-[#0B0D0F]/85 backdrop-blur-md border border-white/10 pointer-events-none">
        <div>
          <p className="font-serif text-sm font-semibold text-forest leading-none">{title}</p>
          <p className="text-[11px] text-muted mt-0.5">{subtitle}</p>
        </div>
        <span className="text-[11px] font-bold text-gold uppercase tracking-wider">
          3D Skan
        </span>
      </div>
    </div>
  );
}