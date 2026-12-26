"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface RodState {
  x: number;
  y: number;
  z: number;
  vz: number;
  phase: number;
  themeMix: number; // 0 = light, 1 = dark
  waveImpulse: number;
  waveShimmer: number;
}

interface HexRippleEventDetail {
  x: number;
  y: number;
  nextTheme: "light" | "dark";
}

export default function HexRodBackground({
  variant = "hero",
}: {
  variant?: "hero" | "footer";
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isFooter = variant === "footer";

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;

    // True bird's-eye centered perspective camera (symmetric radial extrusion)
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.5, 120);
    const cameraZ = 18;
    camera.position.set(0, 0, cameraZ);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;

    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.pointerEvents = "none";
    container.appendChild(renderer.domElement);

    // Exact mathematical pointy-top honeycomb packing in XY plane
    const radius = 0.88;
    const rodRadius = radius * 0.992;
    const rodHeight = 4.6;
    const xStep = radius * Math.sqrt(3);
    const yStep = radius * 1.5;

    // Seamless edge overscan
    const cols = 27;
    const rows = 19;
    const initialDark = document.documentElement.classList.contains("dark");
    const rods: RodState[] = [];

    for (let r = -Math.floor(rows / 2) - 1; r <= Math.floor(rows / 2) + 2; r++) {
      const y = r * yStep;
      const offsetX = Math.abs(r) % 2 === 1 ? xStep / 2 : 0;
      for (let c = -Math.floor(cols / 2) - 1; c <= Math.floor(cols / 2) + 1; c++) {
        const x = c * xStep + offsetX;
        rods.push({
          x,
          y,
          z: 0,
          vz: 0,
          phase: x * 0.28 + y * 0.31,
          themeMix: initialDark ? 1 : 0,
          waveImpulse: 0,
          waveShimmer: 0,
        });
      }
    }

    const count = rods.length;

    // Solid matching backdrop seam plane right beneath the rods
    const backdropGeo = new THREE.PlaneGeometry(80, 60);
    const backdropMat = new THREE.MeshBasicMaterial({
      color: initialDark ? 0x0b0c10 : 0xcfc9be,
    });
    const backdrop = new THREE.Mesh(backdropGeo, backdropMat);
    backdrop.position.z = -rodHeight - 0.1;
    scene.add(backdrop);

    // 1. Primary Hexagonal Rod InstancedMesh
    const rodGeometry = new THREE.CylinderGeometry(
      rodRadius,
      rodRadius,
      rodHeight,
      6,
      1
    );
    rodGeometry.rotateX(Math.PI / 2);

    const rodMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: initialDark ? 0.56 : 0.82,
      metalness: initialDark ? 0.24 : 0.04,
    });
    const rodMesh = new THREE.InstancedMesh(rodGeometry, rodMaterial, count);
    rodMesh.castShadow = true;
    rodMesh.receiveShadow = true;
    scene.add(rodMesh);

    // 2. Reactive hexagonal top-rim edge mesh — ENABLED IN BOTH LIGHT & DARK MODE
    const rimGeometry = new THREE.RingGeometry(
      rodRadius * 0.945,
      rodRadius * 0.996,
      6
    );
    rimGeometry.rotateZ(Math.PI / 6);

    const rimMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 1, // per-rod visual brightness encoded smoothly via vertex color + resting alpha scaling
      depthWrite: false,
    });
    const rimMesh = new THREE.InstancedMesh(rimGeometry, rimMaterial, count);
    scene.add(rimMesh);

    // Lighting Rig
    const ambientLight = new THREE.AmbientLight(
      0xffffff,
      initialDark ? 0.44 : 0.62
    );
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(
      initialDark ? 0xe5ebf7 : 0xfffaf0,
      initialDark ? 1.6 : 1.75
    );
    keyLight.position.set(-14, 15, 22);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 60;
    keyLight.shadow.camera.left = -26;
    keyLight.shadow.camera.right = 26;
    keyLight.shadow.camera.top = 20;
    keyLight.shadow.camera.bottom = -20;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.radius = 4;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(
      initialDark ? 0x7c93b8 : 0xc8c1b4,
      initialDark ? 0.7 : 0.42
    );
    rimLight.position.set(15, -13, 12);
    scene.add(rimLight);

    // Subtle cursor-following accent point light catching exposed inner walls in Dark Mode
    const cursorLight = new THREE.PointLight(
      0xd4af37,
      initialDark ? 10 : 0,
      11,
      1.8
    );
    cursorLight.position.set(0, 0, 2.2);
    scene.add(cursorLight);

    // Rod surface colors
    const lightRodColor = new THREE.Color(0xf2efe9); // warm alabaster
    const darkRodColor = new THREE.Color(0x1a1e26); // matte graphite/obsidian
    const tempRodColor = new THREE.Color();

    // Edge colors (blended against rod surface to emulate crisp opacity: 0.22 light rest -> 0.62 bronze, 0.06 dark rest -> 0.58 gold)
    const lightRestEdge = lightRodColor.clone().lerp(new THREE.Color(0xa69f93), 0.22);
    const lightActiveEdge = lightRodColor.clone().lerp(new THREE.Color(0x8a6214), 0.62);
    const darkRestEdge = darkRodColor.clone().lerp(new THREE.Color(0x8e929b), 0.08);
    const darkActiveEdge = darkRodColor.clone().lerp(new THREE.Color(0xd4af37), 0.58);

    const tempRestEdge = new THREE.Color();
    const tempActiveEdge = new THREE.Color();
    const tempFinalEdge = new THREE.Color();

    const dummy = new THREE.Object3D();

    let targetDark = initialDark;
    let isVisible = true;
    let needsStaticSnapRender = false;

    const displacementScale = isFooter ? 0.45 : 1.0;

    // Single unified expanding wave front state
    const ripple = {
      active: false,
      startTime: 0,
      duration: 750,
      originX: 12,
      originY: 8,
      maxDist: 42,
      toDark: initialDark,
    };

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const gridPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const hitPoint = new THREE.Vector3();

    const projectScreenToGrid = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      if (raycaster.ray.intersectPlane(gridPlane, hitPoint)) {
        return { x: hitPoint.x, y: hitPoint.y };
      }
      return null;
    };

    const snapAllToTheme = (dark: boolean) => {
      ripple.active = false;
      const mix = dark ? 1 : 0;
      for (let i = 0; i < count; i++) {
        rods[i].themeMix = mix;
        rods[i].waveImpulse = 0;
        rods[i].waveShimmer = 0;
      }
      backdropMat.color.setHex(dark ? 0x0b0c10 : 0xcfc9be);
      rodMaterial.roughness = dark ? 0.56 : 0.82;
      rodMaterial.metalness = dark ? 0.24 : 0.04;
      ambientLight.intensity = dark ? 0.44 : 0.62;
      keyLight.intensity = dark ? 1.6 : 1.75;
      rimLight.intensity = dark ? 0.7 : 0.42;
      cursorLight.intensity = dark ? 10 : 0;
      needsStaticSnapRender = true;
    };

    const handleRippleEvent = (event: Event) => {
      const detail = (event as CustomEvent<HexRippleEventDetail>).detail;
      if (!detail) return;

      targetDark = detail.nextTheme === "dark";

      // If off-screen OR reduced motion, snap immediately & render 1 crisp frame on next visibility
      if (!isVisible || prefersReducedMotion) {
        snapAllToTheme(targetDark);
        return;
      }

      const projected = projectScreenToGrid(detail.x, detail.y);
      ripple.originX = projected ? projected.x : 14;
      ripple.originY = projected ? projected.y : 10;
      ripple.toDark = targetDark;

      let maxD = 0;
      for (let i = 0; i < count; i++) {
        const d = Math.hypot(
          rods[i].x - ripple.originX,
          rods[i].y - ripple.originY
        );
        if (d > maxD) maxD = d;
      }
      ripple.maxDist = maxD + 3.5;
      ripple.startTime = performance.now();
      ripple.active = true;
    };

    window.addEventListener("hex-theme-ripple", handleRippleEvent);

    const pointer = {
      active: false,
      x: 0,
      y: 0,
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (prefersReducedMotion || !isVisible) return;
      const rect = container.getBoundingClientRect();
      if (
        event.clientY < rect.top - 60 ||
        event.clientY > rect.bottom + 60
      ) {
        pointer.active = false;
        return;
      }

      const pt = projectScreenToGrid(event.clientX, event.clientY);
      if (pt) {
        pointer.x = pt.x;
        pointer.y = pt.y;
        pointer.active = true;
      }
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      if (width === 0 || height === 0) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    window.addEventListener("resize", handleResize);

    const updateFrame = (time: number) => {
      let waveRadius = -1;
      const bandWidth = 3.2;
      if (ripple.active) {
        const elapsed = time - ripple.startTime;
        const t = Math.min(1, elapsed / ripple.duration);
        const eased = 1 - Math.pow(1 - t, 3);
        waveRadius = eased * ripple.maxDist;

        if (t > 0.65) {
          backdropMat.color.setHex(ripple.toDark ? 0x0b0c10 : 0xcfc9be);
        }

        if (t >= 1) {
          ripple.active = false;
          backdropMat.color.setHex(targetDark ? 0x0b0c10 : 0xcfc9be);
        }
      }

      let darkSum = 0;

      const gaussianRadius = radius * 3.5;
      const twoSigmaSq = 2 * gaussianRadius * gaussianRadius * 0.42;
      const stiffness = 0.092;
      const damping = 0.78;

      for (let i = 0; i < count; i++) {
        const rod = rods[i];

        const breathe = prefersReducedMotion
          ? 0
          : Math.sin(time * 0.0008 + rod.phase) * 0.065 * displacementScale;

        let targetZ = breathe;
        let influence = 0;

        if (ripple.active) {
          const dist = Math.hypot(
            rod.x - ripple.originX,
            rod.y - ripple.originY
          );
          const diff = waveRadius - dist;
          if (diff >= 0) {
            const targetMix = ripple.toDark ? 1 : 0;
            rod.themeMix += (targetMix - rod.themeMix) * 0.42;

            if (diff < bandWidth) {
              const crest = Math.sin((diff / bandWidth) * Math.PI);
              rod.waveImpulse = -crest * 0.72 * displacementScale;
              rod.waveShimmer = crest;
            } else {
              rod.waveImpulse *= 0.85;
              rod.waveShimmer *= 0.85;
            }
          }
        } else {
          rod.themeMix += ((targetDark ? 1 : 0) - rod.themeMix) * 0.25;
          rod.waveImpulse *= 0.84;
          rod.waveShimmer *= 0.84;
        }

        darkSum += rod.themeMix;

        if (!prefersReducedMotion && pointer.active) {
          const dx = rod.x - pointer.x;
          const dy = rod.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          influence = Math.exp(-distSq / twoSigmaSq);

          // Light Mode: rise upward (+); Dark Mode: dip downward (-)
          const maxLift = (rod.themeMix > 0.5 ? -1.48 : 1.66) * displacementScale;
          targetZ += influence * maxLift;
        }

        targetZ += rod.waveImpulse;

        const force = (targetZ - rod.z) * stiffness;
        rod.vz = (rod.vz + force) * damping;
        rod.z += rod.vz;

        // Rod body
        dummy.position.set(rod.x, rod.y, rod.z - rodHeight / 2);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        rodMesh.setMatrixAt(i, dummy.matrix);

        tempRodColor.copy(lightRodColor).lerp(darkRodColor, rod.themeMix);
        rodMesh.setColorAt(i, tempRodColor);

        // Top-rim architectural edge (always visible in both Light & Dark Mode)
        dummy.position.set(rod.x, rod.y, rod.z + 0.008);
        dummy.updateMatrix();
        rimMesh.setMatrixAt(i, dummy.matrix);

        // Proportional edge intensity from rise (light) or dip (dark) or ripple wavefront
        const motionFactor =
          rod.themeMix > 0.5
            ? Math.min(1, Math.max(0, -rod.z / (1.15 * displacementScale)))
            : Math.min(1, Math.max(0, rod.z / (1.25 * displacementScale)));
        const edgeGlow = Math.min(1, Math.max(motionFactor, rod.waveShimmer));

        tempRestEdge.copy(lightRestEdge).lerp(darkRestEdge, rod.themeMix);
        tempActiveEdge.copy(lightActiveEdge).lerp(darkActiveEdge, rod.themeMix);
        tempFinalEdge.copy(tempRestEdge).lerp(tempActiveEdge, edgeGlow);
        rimMesh.setColorAt(i, tempFinalEdge);
      }

      const avgDark = darkSum / count;

      rodMaterial.roughness = THREE.MathUtils.lerp(0.82, 0.56, avgDark);
      rodMaterial.metalness = THREE.MathUtils.lerp(0.04, 0.24, avgDark);
      ambientLight.intensity = THREE.MathUtils.lerp(0.62, 0.44, avgDark);
      keyLight.intensity = THREE.MathUtils.lerp(1.75, 1.6, avgDark);
      rimLight.intensity = THREE.MathUtils.lerp(0.42, 0.7, avgDark);

      cursorLight.intensity = avgDark * (isFooter ? 5.5 : 10);
      cursorLight.position.set(
        pointer.x,
        pointer.y,
        pointer.active ? 2.1 : -20
      );

      rodMesh.instanceMatrix.needsUpdate = true;
      if (rodMesh.instanceColor) rodMesh.instanceColor.needsUpdate = true;
      rimMesh.instanceMatrix.needsUpdate = true;
      if (rimMesh.instanceColor) rimMesh.instanceColor.needsUpdate = true;
    };

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        const wasVisible = isVisible;
        isVisible = entry.isIntersecting;
        if (isVisible && !wasVisible && needsStaticSnapRender) {
          updateFrame(performance.now());
          renderer.render(scene, camera);
          needsStaticSnapRender = false;
        }
      },
      { threshold: 0.01 }
    );
    visibilityObserver.observe(container);

    // Initial synchronous render
    updateFrame(0);
    renderer.render(scene, camera);

    let rafId = 0;
    const animate = (time: number) => {
      if (isVisible) {
        updateFrame(time);
        renderer.render(scene, camera);
        needsStaticSnapRender = false;
      }
      rafId = window.requestAnimationFrame(animate);
    };
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      visibilityObserver.disconnect();
      window.removeEventListener("hex-theme-ripple", handleRippleEvent);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
      window.removeEventListener("resize", handleResize);
      backdropGeo.dispose();
      backdropMat.dispose();
      rodGeometry.dispose();
      rodMaterial.dispose();
      rimGeometry.dispose();
      rimMaterial.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isFooter]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 h-full w-full overflow-hidden ${
        isFooter ? "opacity-45 dark:opacity-50" : "opacity-100"
      }`}
    >
      {/* Subtle radial vignette for text legibility */}
      {!isFooter && (
        <div
          aria-hidden="true"
          style={{ background: "var(--hero-vignette)" }}
          className="pointer-events-none absolute inset-0 z-10"
        />
      )}

      {/* Hero: seamless bottom fade into solid Principal's Desk section */}
      {!isFooter && (
        <div
          aria-hidden="true"
          style={{ background: "var(--hero-bottom-fade)" }}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-32"
        />
      )}

      {/* Footer: smooth top 140px mask emerging gracefully from solid Tenure section */}
      {isFooter && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[140px] bg-gradient-to-b from-surface via-surface/65 to-transparent"
        />
      )}
    </div>
  );
}
