import React, { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { HelixConfig } from "./helixConfig";
import { buildStripTexture } from "./helixTexture";
import { buildRibbonGeometry, ribbonFragmentShader, ribbonVertexShader } from "./helixGeometry";

export type HelixPhase = "in" | "loop" | "out" | "hidden";

export interface HelixSceneHandle {
  replayIn: () => void;
  replayOut: () => void;
  resetCamera: () => void;
  getCanvas: () => HTMLCanvasElement | null;
  /** Paints the solid background into the WebGL canvas (for recording). */
  setSolidBackground: (on: boolean) => void;
  /** Renders a single frame at a given pixel size and returns a PNG data URL. */
  snapshot: (width: number, height: number, transparent: boolean) => string;
}

interface HelixSceneProps {
  config: HelixConfig;
  playing: boolean;
  /** Native artboard size used for the camera aspect. */
  artboard: { width: number; height: number };
}

const IN_DURATION = 2.6;
const OUT_DURATION = 2.2;
const ease = (x: number) => 1 - Math.pow(1 - x, 3);

export const HelixScene = forwardRef<HelixSceneHandle, HelixSceneProps>(
  ({ config, playing, artboard }, ref) => {
    const hostRef = useRef<HTMLDivElement>(null);
    const configRef = useRef(config);
    const playingRef = useRef(playing);
    configRef.current = config;
    playingRef.current = playing;

    const engine = useRef<{
      renderer: THREE.WebGLRenderer;
      scene: THREE.Scene;
      camera: THREE.PerspectiveCamera;
      controls: OrbitControls;
      pivot: THREE.Group;
      mesh: THREE.Mesh;
      material: THREE.ShaderMaterial;
      length: number;
      aspect: number;
      phase: HelixPhase;
      phaseTime: number;
      offset: number;
      spin: number;
    } | null>(null);

    /* ---------- init ---------- */
    useEffect(() => {
      const host = hostRef.current!;
      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      host.appendChild(renderer.domElement);
      renderer.domElement.style.display = "block";
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, artboard.width / artboard.height, 0.1, 200);
      camera.position.set(0, 0, 18);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.enablePan = true;
      controls.minDistance = 4;
      controls.maxDistance = 60;

      const pivot = new THREE.Group();
      scene.add(pivot);

      const material = new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: null },
          uRepeats: { value: 1 },
          uOffset: { value: 0 },
          uReveal: { value: 0 },
          uHide: { value: 0 },
          uDepthFade: { value: configRef.current.depthFade },
          uBackTint: { value: new THREE.Color(configRef.current.background) },
        },
        vertexShader: ribbonVertexShader,
        fragmentShader: ribbonFragmentShader,
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: true,
      });
      const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
      pivot.add(mesh);

      engine.current = {
        renderer,
        scene,
        camera,
        controls,
        pivot,
        mesh,
        material,
        length: 1,
        aspect: 1,
        phase: "in",
        phaseTime: 0,
        offset: 0,
        spin: 0,
      };

      const resize = () => {
        const w = host.clientWidth || 1;
        const h = host.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(host);

      const clock = new THREE.Clock();
      let raf = 0;
      const tick = () => {
        raf = requestAnimationFrame(tick);
        const e = engine.current!;
        const dt = Math.min(clock.getDelta(), 0.05);
        const cfg = configRef.current;
        if (playingRef.current) {
          e.phaseTime += dt;
          e.spin += dt * cfg.rotationSpeed;
          e.offset -= dt * cfg.scrollSpeed * 4;
          if (e.phase === "in" && e.phaseTime >= IN_DURATION) {
            e.phase = "loop";
            e.phaseTime = 0;
          } else if (e.phase === "out" && e.phaseTime >= OUT_DURATION) {
            e.phase = "hidden";
            e.phaseTime = 0;
          }
        }
        const u = e.material.uniforms;
        if (e.phase === "in") {
          u.uReveal.value = ease(Math.min(1, e.phaseTime / IN_DURATION));
          u.uHide.value = 0;
        } else if (e.phase === "out") {
          u.uReveal.value = 1;
          u.uHide.value = ease(Math.min(1, e.phaseTime / OUT_DURATION));
        } else if (e.phase === "hidden") {
          u.uReveal.value = 0;
          u.uHide.value = 0;
        } else {
          u.uReveal.value = 1;
          u.uHide.value = 0;
        }
        u.uOffset.value = e.offset;
        e.mesh.rotation.y = e.spin;
        e.pivot.rotation.x = THREE.MathUtils.degToRad(cfg.tiltX);
        e.pivot.rotation.z = THREE.MathUtils.degToRad(cfg.tiltZ);
        e.controls.update();
        e.renderer.render(e.scene, e.camera);
      };
      tick();

      return () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        controls.dispose();
        mesh.geometry.dispose();
        (material.uniforms.uMap.value as THREE.Texture | null)?.dispose();
        material.dispose();
        renderer.dispose();
        renderer.domElement.remove();
        engine.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    /* ---------- geometry (shape + dimensions) ---------- */
    useEffect(() => {
      const e = engine.current;
      if (!e) return;
      const { geometry, length } = buildRibbonGeometry(config);
      e.mesh.geometry.dispose();
      e.mesh.geometry = geometry;
      e.length = length;
      e.material.uniforms.uRepeats.value = Math.max(1, length / (config.fontSize * e.aspect));
    }, [config.shape, config.height, config.radius, config.turns, config.fontSize]);

    /* ---------- texture (text, boxes, colors) ---------- */
    useEffect(() => {
      const e = engine.current;
      if (!e) return;
      let cancelled = false;
      const build = () => {
        if (cancelled || !engine.current) return;
        const max = Math.min(e.renderer.capabilities.maxTextureSize, 16384);
        const { texture, aspect } = buildStripTexture(config, max);
        (e.material.uniforms.uMap.value as THREE.Texture | null)?.dispose();
        e.material.uniforms.uMap.value = texture;
        e.aspect = aspect;
        e.material.uniforms.uRepeats.value = Math.max(1, e.length / (config.fontSize * aspect));
      };
      build();
      // re-render once web fonts are ready (glyph metrics change)
      document.fonts?.ready.then(build);
      return () => {
        cancelled = true;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
      config.text,
      config.borderRadius,
      config.padding,
      config.boxStyle,
      config.highlightEvery,
      config.symbolBadges,
      config.symbolScale,
      config.textColor,
      config.accents.join(","),
      config.fontSize,
    ]);

    /* ---------- cheap uniforms ---------- */
    useEffect(() => {
      const e = engine.current;
      if (!e) return;
      e.material.uniforms.uDepthFade.value = config.depthFade;
      (e.material.uniforms.uBackTint.value as THREE.Color).set(config.background);
    }, [config.depthFade, config.background]);

    useImperativeHandle(ref, () => ({
      replayIn: () => {
        const e = engine.current;
        if (!e) return;
        e.phase = "in";
        e.phaseTime = 0;
      },
      replayOut: () => {
        const e = engine.current;
        if (!e) return;
        e.phase = "out";
        e.phaseTime = 0;
      },
      resetCamera: () => {
        const e = engine.current;
        if (!e) return;
        e.camera.position.set(0, 0, 18);
        e.controls.target.set(0, 0, 0);
        e.controls.update();
      },
      getCanvas: () => engine.current?.renderer.domElement ?? null,
      setSolidBackground: (on) => {
        const e = engine.current;
        if (!e) return;
        e.scene.background = on ? new THREE.Color(configRef.current.background) : null;
      },
      snapshot: (width, height, transparent) => {
        const e = engine.current;
        if (!e) return "";
        const { renderer, camera, scene } = e;
        const prevSize = renderer.getSize(new THREE.Vector2());
        const prevRatio = renderer.getPixelRatio();
        const prevAspect = camera.aspect;
        const prevBg = scene.background;
        renderer.setPixelRatio(1);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        scene.background = transparent ? null : new THREE.Color(configRef.current.background);
        renderer.render(scene, camera);
        const url = renderer.domElement.toDataURL("image/png");
        scene.background = prevBg;
        renderer.setPixelRatio(prevRatio);
        renderer.setSize(prevSize.x, prevSize.y, false);
        camera.aspect = prevAspect;
        camera.updateProjectionMatrix();
        return url;
      },
    }));

    return (
      <div
        ref={hostRef}
        className="absolute inset-0 cursor-grab active:cursor-grabbing"
        style={{ backgroundColor: config.background }}
      />
    );
  }
);

HelixScene.displayName = "HelixScene";
