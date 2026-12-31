"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { makePlanet } from "./planet";

/** Seconds for the planet to turn once under Zippy's boots. */
const TURN_SECONDS = 90;
/** Where in his 20 second idle Zippy starts: facing us, about to look around. */
const START_AT = 11;

/** Zippy on his planet in live 3D. A still picture shows until it is ready, or if 3D isn't available. */
export default function ZippyScene() {
  const boxRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const box = boxRef.current;
    // Upright screens show the video instead, so don't download the 3D there.
    if (!box || !box.clientWidth) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    startScene(box, () => !cancelled && setReady(true))
      .then((cleanUp) => (cancelled ? cleanUp() : (stop = cleanUp)))
      .catch((reason: unknown) => console.warn("Showing the still picture of Zippy instead of 3D:", reason));
    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  return (
    <div id="zippy" ref={boxRef} className={ready ? "scene ready" : "scene"}>
      <img
        src="/zippy-still.webp"
        alt="Zippy, a green alien with three glowing antennae, an aviator cap and big boots, smiling on top of a tiny pink planet"
        width={900}
        height={1100}
      />
    </div>
  );
}

async function startScene(box: HTMLElement, onReady: () => void): Promise<() => void> {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  const cleanUps: (() => void)[] = [() => renderer.dispose()];
  const cleanUp = () => cleanUps.forEach((run) => run());

  try {
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(24, 900 / 1100, 0.1, 100);
    camera.position.set(0, 0.39, 11.8);
    camera.lookAt(0, -0.41, 0);

    const baker = new THREE.PMREMGenerator(renderer);
    const reflections = baker.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = reflections.texture;
    baker.dispose();
    cleanUps.push(() => reflections.dispose());
    addLights(scene);

    const model = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync("/zippy.glb");
    const zippy = model.scene;
    zippy.position.y = -0.035;
    zippy.traverse((part) => {
      if (!(part instanceof THREE.Mesh)) return;
      part.castShadow = part.receiveShadow = true;
      part.frustumCulled = false;
      part.material.envMapIntensity = 0.4;
      if (part.material.name.includes("Glow")) {
        part.material.emissiveIntensity = Math.min(part.material.emissiveIntensity, 1.6);
      }
    });
    const planet = makePlanet();
    scene.add(planet, zippy);
    addAntennaGlow(zippy);

    const mixer = new THREE.AnimationMixer(zippy);
    mixer.clipAction(model.animations[0]).play();
    mixer.setTime(START_AT);

    const draw = () => renderer.render(scene, camera);
    const resize = () => {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(box.clientWidth, box.clientHeight, false);
      draw();
    };
    resize();
    box.append(renderer.domElement);
    renderer.domElement.setAttribute("aria-hidden", "true");
    const watcher = new ResizeObserver(resize);
    watcher.observe(box);
    cleanUps.push(() => {
      watcher.disconnect();
      renderer.domElement.remove();
      scene.traverse((part) => {
        if (part instanceof THREE.Mesh) part.geometry.dispose();
      });
    });

    // People who ask their device for less motion get a still Zippy.
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = new THREE.Timer();
    const play = () =>
      renderer.setAnimationLoop(
        calm.matches
          ? null
          : (now) => {
              timer.update(now);
              const step = Math.min(timer.getDelta(), 0.1);
              mixer.update(step);
              planet.rotation.y -= (step * Math.PI * 2) / TURN_SECONDS;
              draw();
            },
      );
    play();
    calm.addEventListener("change", play);
    cleanUps.push(() => {
      renderer.setAnimationLoop(null);
      calm.removeEventListener("change", play);
    });

    onReady();
    return cleanUp;
  } catch (reason) {
    cleanUp();
    throw reason;
  }
}

function addLights(scene: THREE.Scene): void {
  scene.add(new THREE.HemisphereLight("#b9a4ff", "#8a3f8f", 0.75));

  // Warm main light from the upper left. It casts the shadows.
  const sun = new THREE.DirectionalLight("#ffe0c4", 1.9);
  sun.position.set(-5, 5, 3.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.02;
  sun.shadow.bias = -0.0005;
  Object.assign(sun.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6 });

  // Teal and pink edges from behind.
  const teal = new THREE.DirectionalLight("#6fe9ff", 2.4);
  teal.position.set(4, 3, -5);
  const pink = new THREE.DirectionalLight("#ff8fd0", 1);
  pink.position.set(-5, 2, -4);
  scene.add(sun, teal, pink);
}

/** Puts a soft glow on each antenna ball. The glow is fixed to the ball's bone, so it moves with it. */
function addAntennaGlow(zippy: THREE.Object3D): void {
  zippy.updateMatrixWorld(true);
  const balls = new Map<THREE.Bone, THREE.Box3>();
  const point = new THREE.Vector3();
  zippy.traverse((part) => {
    if (!(part instanceof THREE.SkinnedMesh) || !part.material.name.includes("Glow")) return;
    const skinIndex = part.geometry.attributes.skinIndex;
    for (let i = 0; i < skinIndex.count; i++) {
      const bone = part.skeleton.bones[skinIndex.getX(i)];
      if (!bone.name.startsWith("Antenna")) continue;
      part.localToWorld(part.getVertexPosition(i, point));
      if (!balls.has(bone)) balls.set(bone, new THREE.Box3());
      balls.get(bone)?.expandByPoint(point);
    }
  });

  const glow = new THREE.SpriteMaterial({ map: glowPicture(), transparent: true, depthWrite: false });
  // Moves the glow 8 cm towards the camera, so the ball doesn't hide its bright middle.
  glow.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "vec4 mvPosition = modelViewMatrix[ 3 ];",
      "vec4 mvPosition = modelViewMatrix[ 3 ];\n\tmvPosition.z += 0.08;",
    );
  };
  for (const [bone, ball] of balls) {
    const sprite = new THREE.Sprite(glow);
    bone.worldToLocal(ball.getCenter(sprite.position));
    sprite.scale.setScalar(0.36);
    bone.add(sprite);
  }
}

function glowPicture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    fade.addColorStop(0, "rgba(255,255,255,1)");
    fade.addColorStop(0.18, "rgba(255,245,225,0.85)");
    fade.addColorStop(0.4, "rgba(255,205,190,0.28)");
    fade.addColorStop(1, "rgba(255,190,210,0)");
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 128, 128);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
