"use client";

import { RoundedBox } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState, type RefObject } from "react";
import { CanvasTexture, Group, MathUtils, MeshStandardMaterial, SRGBColorSpace } from "three";
import { drawHeroPage, heroPageNames } from "./hero-pages";

export type BookControls = {
  pitch: number;
  yaw: number;
  dragging: boolean;
  velocity: number;
  hoverX: number;
  hoverY: number;
  open: boolean;
  page: number;
  redraw?: () => void;
};

type SceneProps = {
  controls: RefObject<BookControls>;
  reduced: boolean;
  onReady: () => void;
  onLost: () => void;
};

function texture(width: number, height: number, draw: (context: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

function cover(context: CanvasRenderingContext2D, art?: HTMLImageElement, back = false) {
  const { width, height } = context.canvas;
  const cloth = "#352014";
  const transparentCloth = "#35201400";
  context.fillStyle = cloth;
  context.fillRect(0, 0, width, height);
  if (art && !back) {
    const artworkHeight = 590;
    const scale = Math.max(width / art.width, artworkHeight / art.height);
    const drawWidth = art.width * scale;
    const drawHeight = art.height * scale;
    context.save();
    context.beginPath();
    context.rect(0, 325, width, artworkHeight);
    context.clip();
    context.filter = "grayscale(1) sepia(.55)";
    context.drawImage(art, (width - drawWidth) / 2, 325 + (artworkHeight - drawHeight) / 2, drawWidth, drawHeight);
    context.filter = "none";
    const mask = context.createLinearGradient(0, 325, 0, 915);
    mask.addColorStop(0, cloth);
    mask.addColorStop(0.28, transparentCloth);
    mask.addColorStop(0.72, transparentCloth);
    mask.addColorStop(1, cloth);
    context.fillStyle = mask;
    context.fillRect(0, 325, width, artworkHeight);
    context.restore();
  }
  context.strokeStyle = "#d4a76088";
  context.lineWidth = 2;
  context.strokeRect(33, 35, width - 66, height - 70);
  context.strokeStyle = "#d4a7603e";
  context.strokeRect(45, 47, width - 90, height - 94);
  context.fillStyle = "#efce9b";
  context.textAlign = "center";
  context.font = "600 19px Inter Variable, sans-serif";
  context.letterSpacing = "5px";
  context.fillText("GENTIZE EDITIONS", width / 2, 111);
  context.letterSpacing = "0px";
  context.fillStyle = "#fff1d9";
  context.font = "500 106px Playfair Display Variable, Georgia, serif";
  if (back) {
    context.font = "500 55px Playfair Display Variable, Georgia, serif";
    context.fillText("The Quiet Between", width / 2, 312);
    context.font = "26px Playfair Display Variable, Georgia, serif";
    ["On a remote island, a letter arrives", "with no address. Its search for a reader", "changes the shape of a whole summer."].forEach((line, index) => context.fillText(line, width / 2, 429 + index * 39));
  } else {
    context.fillText("The Quiet", width / 2, 240);
    context.fillText("Between", width / 2, 350);
  }
  context.fillStyle = "#ddb170";
  context.fillRect(width / 2 - 26, back ? 360 : 385, 52, 2);
  context.font = "600 20px Inter Variable, sans-serif";
  context.letterSpacing = "6px";
  context.fillText("ELENA ROWAN", width / 2, 931);
}

function pageEdge(context: CanvasRenderingContext2D, across: boolean) {
  const { width, height } = context.canvas;
  context.fillStyle = "#ede7da";
  context.fillRect(0, 0, width, height);
  const length = across ? height : width;
  for (let index = 0; index < length; index += 3) {
    context.fillStyle = index % 12 === 0 ? "#a5978350" : "#b4a59129";
    if (across) context.fillRect(0, index, width, 1);
    else context.fillRect(index, 0, 1, height);
  }
}

function spine(context: CanvasRenderingContext2D) {
  context.fillStyle = "#472a19";
  context.fillRect(0, 0, 160, 980);
  context.strokeStyle = "#d6a36088";
  context.strokeRect(16, 36, 128, 908);
  context.translate(80, 490);
  context.rotate(Math.PI / 2);
  context.fillStyle = "#fff0d6";
  context.font = "500 45px Playfair Display Variable, Georgia, serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("The Quiet Between  ·  Elena Rowan", 0, 0);
}

function Book({ controls, reduced, onReady, onLost }: SceneProps) {
  const group = useRef<Group>(null);
  const hinge = useRef<Group>(null);
  const leaf = useRef<Group>(null);
  const rightPaper = useRef<MeshStandardMaterial>(null);
  const leftPaper = useRef<MeshStandardMaterial>(null);
  const leafFront = useRef<MeshStandardMaterial>(null);
  const leafBack = useRef<MeshStandardMaterial>(null);
  const pageTurn = useRef({ shown: 0, target: 0, progress: 1 });
  const spring = useRef({ pitch: 0, yaw: 0 });
  const enteredAt = useRef<number | null>(null);
  const callbacks = useRef({ onReady, onLost });
  const [maps, setMaps] = useState<CanvasTexture[] | null>(null);
  const [visible, setVisible] = useState(true);
  const { gl, viewport, invalidate } = useThree();

  useEffect(() => {
    const state = controls.current;
    state.redraw = invalidate;
    return () => { delete state.redraw; };
  }, [controls, invalidate]);

  useEffect(() => { callbacks.current = { onReady, onLost }; }, [onReady, onLost]);
  useEffect(() => {
    const element = gl.domElement;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    function onContextLost(event: Event) { event.preventDefault(); callbacks.current.onLost(); }
    element.addEventListener("webglcontextlost", onContextLost);
    return () => { observer.disconnect(); element.removeEventListener("webglcontextlost", onContextLost); };
  }, [gl]);

  useEffect(() => {
    let active = true;
    let textures: CanvasTexture[] = [];
    const art = new Image();
    const artwork = new Promise<HTMLImageElement | undefined>((resolve) => {
      art.onload = () => resolve(art);
      art.onerror = () => resolve(undefined);
      art.src = "/quiet-between.webp";
    });
    Promise.all([
      artwork,
      document.fonts.load("500 100px Playfair Display Variable").catch(() => []),
      document.fonts.load("600 23px Inter Variable").catch(() => []),
    ]).then(([image]) => {
      if (!active) return;
      textures = [
        texture(700, 980, (context) => cover(context, image)),
        texture(700, 980, (context) => cover(context, undefined, true)),
        texture(160, 980, spine),
        texture(132, 580, (context) => pageEdge(context, false)),
        texture(390, 132, (context) => pageEdge(context, true)),
        ...heroPageNames.map((_, index) => texture(700, 980, (context) => drawHeroPage(context, index))),
      ];
      setMaps(textures);
    });
    return () => { active = false; textures.forEach((map) => map.dispose()); };
  }, []);

  useEffect(() => {
    if (maps) { invalidate(); callbacks.current.onReady(); }
  }, [maps, invalidate]);

  useFrame(({ clock }, delta) => {
    if (!group.current || !hinge.current || !leaf.current || !rightPaper.current || !leftPaper.current || !leafFront.current || !leafBack.current || !maps) return;
    if (visible && !reduced) invalidate();
    const state = controls.current;
    const elapsed = Math.min(0.035, delta);
    if (enteredAt.current === null) enteredAt.current = clock.elapsedTime;
    const entranceTime = MathUtils.clamp((clock.elapsedTime - enteredAt.current) / 1.65, 0, 1);
    const entrance = reduced ? 0 : (1 - entranceTime) ** 3;
    if (!state.dragging && !reduced) {
      state.yaw += state.velocity * elapsed;
      state.velocity *= Math.exp(-6.5 * elapsed);
    }
    const targets = {
      pitch: state.pitch - state.hoverY * 0.18 - entrance * 0.33,
      yaw: state.yaw + state.hoverX * 0.3 + entrance * 0.74,
    };
    for (const axis of ["pitch", "yaw"] as const) {
      const key = axis === "pitch" ? "x" : "y";
      if (reduced) { group.current.rotation[key] = targets[axis]; continue; }
      spring.current[axis] += (targets[axis] - group.current.rotation[key]) * 115 * elapsed;
      spring.current[axis] *= Math.exp(-17 * elapsed);
      group.current.rotation[key] += spring.current[axis] * elapsed;
    }
    const ease = (current: number, target: number, speed: number) => reduced ? target : MathUtils.damp(current, target, speed, elapsed);
    hinge.current.rotation.y = ease(hinge.current.rotation.y, state.open ? -2.35 : 0, 7);
    const opening = Math.abs(hinge.current.rotation.y) / 2.35;
    const turn = pageTurn.current;
    if (!state.open || reduced) {
      Object.assign(turn, { shown: state.page, target: state.page, progress: 1 });
    } else if (turn.progress >= 1 && turn.shown !== state.page) {
      turn.target = turn.shown + Math.sign(state.page - turn.shown);
      turn.progress = 0;
    }

    const turning = turn.progress < 1 && opening > 0.87;
    const forward = turn.target > turn.shown;
    if (turning) {
      turn.progress = Math.min(1, turn.progress + elapsed / 0.53);
      const sweep = MathUtils.smootherstep(turn.progress, 0, 1);
      leaf.current.rotation.y = hinge.current.rotation.y * (forward ? sweep : 1 - sweep);
      leaf.current.position.z = MathUtils.lerp(0.231, 0.257, forward ? sweep : 1 - sweep);
      const page = maps[5 + Math.min(turn.shown, turn.target)];
      leafFront.current.map = page;
      leafBack.current.map = page;
      if (turn.progress === 1) turn.shown = turn.target;
    }
    leaf.current.visible = turning && turn.progress < 1;
    const showingNext = leaf.current.visible && forward;
    rightPaper.current.map = maps[5 + (showingNext ? turn.target : turn.shown)];
    const leftIndex = leaf.current.visible && !forward ? turn.target - 1 : turn.shown - 1;
    leftPaper.current.visible = leftIndex >= 0 && opening > 0.87;
    leftPaper.current.map = maps[5 + Math.max(0, leftIndex)];
    const scale = Math.min(1.18, viewport.width / 3.45, viewport.height / 3.94);
    group.current.scale.setScalar(scale * (1 - opening * 0.19 - entrance * 0.09));
    group.current.position.x = opening * scale * 0.68;
    group.current.position.y = (reduced || state.dragging ? 0 : Math.sin(clock.elapsedTime * 1.35) * 0.095) - entrance * 0.27;
    group.current.rotation.z = 0.15 - opening * 0.11 + entrance * 0.18;
  });

  useEffect(() => { if (visible) invalidate(); }, [visible, invalidate]);
  if (!maps) return null;
  const [front, back, binding, edge, top, title] = maps;
  return <group ref={group} rotation={[-0.5, 1.08, 0.29]}>
    <group ref={hinge} position={[-1.075, 0, 0.267]}>
      <RoundedBox args={[2.2, 3.15, 0.09]} radius={0.033} smoothness={3} position={[1.075, 0, 0]}>
        <meshStandardMaterial color="#59381f" roughness={0.66} />
      </RoundedBox>
      <mesh position={[1.075, 0, 0.046]}><planeGeometry args={[2.135, 3.085]} /><meshStandardMaterial map={front} roughness={0.82} /></mesh>
      <mesh position={[1.075, 0, -0.046]} rotation={[0, Math.PI, 0]}><planeGeometry args={[2.06, 3.01]} /><meshStandardMaterial color="#e2d1b9" roughness={1} /></mesh>
      <mesh position={[1.075, 0, -0.049]} rotation={[0, Math.PI, 0]}><planeGeometry args={[1.99, 2.93]} /><meshStandardMaterial ref={leftPaper} map={title} roughness={0.92} visible={false} /></mesh>
    </group>
    <RoundedBox args={[2.2, 3.15, 0.09]} radius={0.033} smoothness={3} position={[0, 0, -0.267]}>
      <meshStandardMaterial color="#59381f" roughness={0.72} />
    </RoundedBox>
    <mesh position={[0, 0, -0.313]} rotation={[0, Math.PI, 0]}><planeGeometry args={[2.135, 3.085]} /><meshStandardMaterial map={back} roughness={0.88} /></mesh>
    <mesh position={[-0.018, 0, 0]}>
      <boxGeometry args={[2.09, 3.025, 0.45]} />
      <meshStandardMaterial attach="material-0" map={edge} roughness={0.9} />
      <meshStandardMaterial attach="material-1" map={edge} roughness={0.9} />
      <meshStandardMaterial attach="material-2" map={top} roughness={0.9} />
      <meshStandardMaterial attach="material-3" map={top} roughness={0.9} />
      <meshStandardMaterial ref={rightPaper} attach="material-4" map={title} roughness={0.9} />
      <meshStandardMaterial attach="material-5" color="#efe9da" roughness={0.9} />
    </mesh>
    <group ref={leaf} position={[-1.063, 0, 0.231]} visible={false}>
      <mesh position={[1.045, 0, 0.002]}><planeGeometry args={[2.09, 3.025]} /><meshStandardMaterial ref={leafFront} map={title} roughness={0.94} /></mesh>
      <mesh position={[1.045, 0, -0.002]} rotation={[0, Math.PI, 0]}><planeGeometry args={[2.09, 3.025]} /><meshStandardMaterial ref={leafBack} map={title} roughness={0.94} /></mesh>
    </group>
    <RoundedBox args={[0.12, 3.14, 0.62]} radius={0.056} smoothness={4} position={[-1.075, 0, 0]}>
      <meshStandardMaterial color="#53351e" roughness={0.78} />
    </RoundedBox>
    <mesh position={[-1.137, 0, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[0.5, 3.02]} /><meshStandardMaterial map={binding} roughness={0.88} /></mesh>
  </group>;
}

export default function BookScene(props: SceneProps) {
  return <Canvas frameloop="demand" camera={{ position: [0, 0, 7.4], fov: 37 }} dpr={[1, 1.65]} gl={{ alpha: true, antialias: true }}>
    <ambientLight intensity={1.35} />
    <hemisphereLight intensity={1.2} color="#fff4e2" groundColor="#624b38" />
    <directionalLight intensity={2.15} position={[4, 5, 5]} color="#fff3ed" />
    <directionalLight intensity={0.65} position={[-4, 2, -2]} color="#efc68e" />
    <Book {...props} />
  </Canvas>;
}
