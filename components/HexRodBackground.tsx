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

export default function HexRodBackground() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;

    // True bird's-eye centered perspective camera (no tilt, symmetric radial extrusion)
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

    // Exact mathematical pointy-top honeycomb packing in XY plane (facing +Z camera)
    const radius = 0.88;
    const rodRadius = radius * 0.992; // uniform razor-thin hairline seam
    const rodHeight = 4.6;
    const xStep = radius * Math.sqrt(3);
    const yStep = radius * 1.5;

    // Seamless edge overscan past top (behind navbar), bottom, left, and right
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

    // Solid matching backdrop seam plane right beneath the rods (#CFC9BE light, #0B0C10 dark)
    const backdropGeo = new THREE.PlaneGeometry(80, 60);
    const backdropMat = new THREE.MeshBasicMaterial({
      color: initialDark ? 0x0b0c10 : 0xcfc9be,
    });
    const backdrop = new THREE.Mesh(backdropGeo, backdropMat);
    backdrop.position.z = -rodHeight - 0.1;
    scene.add(backdrop);

    // 1. Primary Hexagonal Rod InstancedMesh oriented along Z (top face pointing straight at +Z camera)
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

    // 2. Thin hexagonal top-rim bevel edges (opacity 0.04 at rest, up to 0.55 on dip/wavefront)
    const rimGeometry = new THREE.RingGeometry(
      rodRadius * 0.945,
      rodRadius * 0.996,
      6
    );
    rimGeometry.rotateZ(Math.PI / 6);

    const rimMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const rimMesh = new THREE.InstancedMesh(rimGeometry, rimMaterial, count);
    scene.add(rimMesh);

    // Balanced sculptural lighting rig for strong 3D wall contrast in BOTH modes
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

    // Distinct high-contrast colors
    const lightRodColor = new THREE.Color(0xf2efe9); // warm alabaster
    const darkRodColor = new THREE.Color(0x1a1e26); // matte graphite/obsidian
    const tempRodColor = new THREE.Color();

    const lightRimRest = new THREE.Color(0xd2ccc0);
    const darkRimRest = new THREE.Color(0x212631);
    const accentGold = new THREE.Color(0xd4af37);
    const tempRimColor = new THREE.Color();

    const dummy = new THREE.Object3D();

    let targetDark = initialDark;

    // Single unified expanding wave front state (zero leading gray flash)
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
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      if (raycaster.ray.intersectPlane(gridPlane, hitPoint)) {
        return { x: hitPoint.x, y: hitPoint.y };
      }
      return null;
    };

    const handleRippleEvent = (event: Event) => {
      const detail = (event as CustomEvent<HexRippleEventDetail>).detail;
      if (!detail) return;

      const projected = projectScreenToGrid(detail.x, detail.y);
      ripple.originX = projected ? projected.x : 14;
      ripple.originY = projected ? projected.y : 10;
      ripple.toDark = detail.nextTheme === "dark";
      targetDark = ripple.toDark;

      if (prefersReducedMotion) {
        ripple.active = false;
        for (let i = 0; i < count; i++) {
          rods[i].themeMix = targetDark ? 1 : 0;
          rods[i].waveImpulse = 0;
          rods[i].waveShimmer = 0;
        }
        backdropMat.color.setHex(targetDark ? 0x0b0c10 : 0xcfc9be);
        return;
      }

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
      if (prefersReducedMotion) return;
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
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    window.addEventListener("resize", handleResize);

    let isVisible = true;
    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.01 }
    );
    visibilityObserver.observe(container);

    const updateFrame = (time: number) => {
      // Single unified expanding wave radius (cubic ease-out over ~0.75s)
      let waveRadius = -1;
      const bandWidth = 3.2;
      if (ripple.active) {
        const elapsed = time - ripple.startTime;
        const t = Math.min(1, elapsed / ripple.duration);
        const eased = 1 - Math.pow(1 - t, 3);
        waveRadius = eased * ripple.maxDist;

        // Swap seam backdrop only after wave sweeps completely past center so no gray flashes ahead
        if (t > 0.65) {
          backdropMat.color.setHex(ripple.toDark ? 0x0b0c10 : 0xcfc9be);
        }

        if (t >= 1) {
          ripple.active = false;
          backdropMat.color.setHex(targetDark ? 0x0b0c10 : 0xcfc9be);
        }
      }

      // Compute average dark mix across rods for smooth, subtle point-light & material sync
      let darkSum = 0;

      const gaussianRadius = radius * 3.5;
      const twoSigmaSq = 2 * gaussianRadius * gaussianRadius * 0.42;
      const stiffness = 0.092;
      const damping = 0.78;

      for (let i = 0; i < count; i++) {
        const rod = rods[i];

        const breathe = prefersReducedMotion
          ? 0
          : Math.sin(time * 0.0008 + rod.phase) * 0.065;

        let targetZ = breathe;
        let influence = 0;

        // Per-rod unified wave switch: untouched rods stay 100% crisp in old theme
        if (ripple.active) {
          const dist = Math.hypot(
            rod.x - ripple.originX,
            rod.y - ripple.originY
          );
          const diff = waveRadius - dist;
          if (diff >= 0) {
            // Rod is behind wave front — cleanly transition into new theme
            const targetMix = ripple.toDark ? 1 : 0;
            rod.themeMix += (targetMix - rod.themeMix) * 0.42;

            if (diff < bandWidth) {
              const crest = Math.sin((diff / bandWidth) * Math.PI);
              rod.waveImpulse = -crest * 0.72;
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

          // Light Mode: rise upward (+20% taller = 1.66) casting crisp soft shadows
          // Dark Mode: dip downward (-1.48) into a sculpted 3D crater
          targetZ += rod.themeMix > 0.5 ? -influence * 1.48 : influence * 1.66;
        }

        targetZ += rod.waveImpulse;

        const force = (targetZ - rod.z) * stiffness;
        rod.vz = (rod.vz + force) * damping;
        rod.z += rod.vz;

        // Place rod so its front cap sits at z = rod.z
        dummy.position.set(rod.x, rod.y, rod.z - rodHeight / 2);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        rodMesh.setMatrixAt(i, dummy.matrix);

        tempRodColor.copy(lightRodColor).lerp(darkRodColor, rod.themeMix);
        rodMesh.setColorAt(i, tempRodColor);

        // Thin top-rim edge highlight
        dummy.position.set(rod.x, rod.y, rod.z + 0.008);
        dummy.updateMatrix();
        rimMesh.setMatrixAt(i, dummy.matrix);

        const dipIntensity = Math.min(1, Math.max(0, -rod.z / 1.15));
        const edgeGlow = Math.min(1, Math.max(dipIntensity * 0.9, rod.waveShimmer));

        tempRimColor
          .copy(lightRimRest)
          .lerp(darkRimRest, rod.themeMix)
          .lerp(accentGold, edgeGlow * (rod.themeMix > 0.5 ? 0.9 : 0.35));
        rimMesh.setColorAt(i, tempRimColor);
      }

      const avgDark = darkSum / count;

      // Smoothly modulate only after wave progresses (zero sudden flash)
      rodMaterial.roughness = THREE.MathUtils.lerp(0.82, 0.56, avgDark);
      rodMaterial.metalness = THREE.MathUtils.lerp(0.04, 0.24, avgDark);
      ambientLight.intensity = THREE.MathUtils.lerp(0.62, 0.44, avgDark);
      keyLight.intensity = THREE.MathUtils.lerp(1.75, 1.6, avgDark);
      rimLight.intensity = THREE.MathUtils.lerp(0.42, 0.7, avgDark);

      cursorLight.intensity = avgDark * 10;
      cursorLight.position.set(
        pointer.x,
        pointer.y,
        pointer.active ? 2.1 : -20
      );

      rodMesh.instanceMatrix.needsUpdate = true;
      if (rodMesh.instanceColor) rodMesh.instanceColor.needsUpdate = true;
      rimMesh.instanceMatrix.needsUpdate = true;
      if (rimMesh.instanceColor) rimMesh.instanceColor.needsUpdate = true;

      rimMaterial.opacity = THREE.MathUtils.lerp(
        0.04,
        0.55,
        Math.max(
          avgDark * 0.14,
          ripple.active ? 0.72 : 0,
          pointer.active && avgDark > 0.4 ? 0.58 : 0
        )
      );
    };

    updateFrame(0);
    renderer.render(scene, camera);

    let rafId = 0;
    const animate = (time: number) => {
      if (isVisible) {
        updateFrame(time);
        renderer.render(scene, camera);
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
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-hidden"
    >
      {/* Subtle radial vignette for crisp typography legibility */}
      <div
        aria-hidden="true"
        style={{ background: "var(--hero-vignette)" }}
        className="pointer-events-none absolute inset-0 z-10"
      />
      {/* Seamless bottom fade into next section */}
      <div
        aria-hidden="true"
        style={{ background: "var(--hero-bottom-fade)" }}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-36"
      />
    </div>
  );
}
