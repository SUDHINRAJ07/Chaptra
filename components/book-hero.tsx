"use client";

import dynamic from "next/dynamic";
import { BookText, ChevronLeft, ChevronRight } from "lucide-react";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import type { BookControls } from "./book-scene";
import { heroPageNames } from "./hero-pages";

const Scene = dynamic(() => import("./book-scene"), { ssr: false });
const restingPose = { pitch: -0.2, yaw: 0.5, velocity: 0, hoverX: 0, hoverY: 0, open: false, page: 0 };

class BookFallback extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function BookHero({ onReadingChange }: { onReadingChange?: (open: boolean) => void }) {
  const controls = useRef<BookControls>({ ...restingPose, dragging: false });
  const gesture = useRef({ startX: 0, startY: 0, x: 0, y: 0, startedAt: 0, time: 0, pointer: -1, moved: false, turnPage: false });
  const lastTap = useRef<{ x: number; y: number; time: number; pointerType: string } | null>(null);
  const [interactive, setInteractive] = useState(false);
  const [ready, setReady] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(0);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReduced(media.matches);
    updateMotion();
    media.addEventListener("change", updateMotion);
    const gl = document.createElement("canvas").getContext("webgl2");
    if (gl) {
      setInteractive(true);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
    return () => media.removeEventListener("change", updateMotion);
  }, []);

  function reset() {
    lastTap.current = null;
    Object.assign(controls.current, restingPose);
    setOpen(false);
    onReadingChange?.(false);
    setPage(0);
    controls.current.redraw?.();
  }

  function toggleCover() {
    lastTap.current = null;
    const next = !controls.current.open;
    Object.assign(controls.current, restingPose, { open: next, yaw: next ? -0.18 : restingPose.yaw });
    setOpen(next);
    onReadingChange?.(next);
    setPage(0);
    controls.current.redraw?.();
  }

  function turnPage(direction: number) {
    const state = controls.current;
    if (!state.open) return;
    const next = Math.max(0, Math.min(heroPageNames.length - 1, state.page + direction));
    if (next === state.page) return;
    state.page = next;
    setPage(next);
    state.redraw?.();
  }

  function showPoster() {
    setReady(false);
    setInteractive(false);
    onReadingChange?.(false);
  }

  function release(pointer: number, cancel = false) {
    if (gesture.current.pointer !== pointer) return;
    gesture.current.pointer = -1;
    if (cancel) lastTap.current = null;
    controls.current.dragging = false;
    if (cancel || reduced || performance.now() - gesture.current.time > 100) controls.current.velocity = 0;
    setDragging(false);
  }

  return <div className="hero-art">
    <div className="art-heading"><BookText size={17} /><span>Sample hardcover</span></div>
    <div className="art-sweep" aria-hidden="true" />
    <div className="art-horizon" aria-hidden="true" />
    <div className="book-shadow" aria-hidden="true" />
    <div className={"book-stage" + (dragging ? " is-grabbing" : "") + (ready ? " is-ready" : "") + (open ? " is-reading" : "")}
      role={ready ? "group" : "img"} aria-label={ready ? (open ? "Open hardcover. Swipe or use Left and Right to turn pages. Double-tap or press Enter to close." : "Interactive hardcover book. Double-tap or press Enter to open. Use the arrow keys to rotate or tilt. Press Home to reset.") : "The Quiet Between, a brown hardcover sample book"}
      tabIndex={ready ? 0 : undefined}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          if (!event.repeat) toggleCover();
          return;
        }
        if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home"].includes(event.key)) return;
        event.preventDefault();
        if (event.key === "Home") { reset(); return; }
        const state = controls.current;
        if (state.open) {
          if (event.key === "ArrowLeft") turnPage(-1);
          if (event.key === "ArrowRight") turnPage(1);
          return;
        }
        state.velocity = 0;
        if (event.key === "ArrowLeft") state.yaw -= 0.24;
        if (event.key === "ArrowRight") state.yaw += 0.24;
        if (event.key === "ArrowUp") state.pitch = Math.max(-0.85, state.pitch - 0.18);
        if (event.key === "ArrowDown") state.pitch = Math.min(0.85, state.pitch + 0.18);
        state.redraw?.();
      }}
      onPointerDown={(event) => {
        if (!ready || gesture.current.pointer !== -1 || event.button !== 0) return;
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        const now = performance.now();
        gesture.current = {
          startX: event.clientX, startY: event.clientY, x: event.clientX, y: event.clientY,
          startedAt: now, time: now, pointer: event.pointerId, moved: false, turnPage: controls.current.open,
        };
        controls.current.dragging = true;
        controls.current.velocity = 0;
        setDragging(true);
      }}
      onPointerMove={(event) => {
        const state = controls.current;
        const active = gesture.current;
        if (active.pointer === event.pointerId) {
          active.moved ||= Math.hypot(event.clientX - active.startX, event.clientY - active.startY) > 10;
          if (active.turnPage) return;
          const now = performance.now();
          const dx = (event.clientX - active.x) * 0.009;
          state.yaw += dx;
          state.pitch = Math.max(-0.85, Math.min(0.85, state.pitch + (event.clientY - active.y) * 0.007));
          state.velocity = Math.max(-4.4, Math.min(4.4, dx / Math.max(0.016, (now - active.time) / 1000)));
          state.redraw?.();
          Object.assign(active, { x: event.clientX, y: event.clientY, time: now });
        } else if (!state.open && event.pointerType === "mouse" && !reduced) {
          const rect = event.currentTarget.getBoundingClientRect();
          state.hoverX = (event.clientX - rect.left) / rect.width - 0.5;
          state.hoverY = (event.clientY - rect.top) / rect.height - 0.5;
        }
      }}
      onPointerUp={(event) => {
        const active = gesture.current;
        if (active.pointer !== event.pointerId) return;
        const dx = event.clientX - active.startX;
        const dy = event.clientY - active.startY;
        const time = performance.now();
        release(event.pointerId);
        if (active.turnPage && Math.abs(dx) >= 32 && Math.abs(dx) > Math.abs(dy)) turnPage(dx < 0 ? 1 : -1);

        const previous = lastTap.current;
        lastTap.current = null;
        if (active.moved || Math.hypot(dx, dy) > 10 || time - active.startedAt > 300) return;
        if (previous && previous.pointerType === event.pointerType && time - previous.time < 360 &&
            Math.hypot(previous.x - event.clientX, previous.y - event.clientY) <= 28) {
          toggleCover();
          return;
        }
        lastTap.current = { x: event.clientX, y: event.clientY, time, pointerType: event.pointerType };
      }}
      onPointerCancel={(event) => release(event.pointerId, true)}
      onLostPointerCapture={(event) => release(event.pointerId, true)}
      onPointerLeave={() => { controls.current.hoverX = 0; controls.current.hoverY = 0; }}>
      <div className="book-poster" aria-hidden="true">
        <div className="poster-cover">
          <span>GENTIZE EDITIONS</span><div>The Quiet<br />Between<i /></div>
          <small>ELENA ROWAN</small>
        </div>
      </div>
      {interactive && <BookFallback onError={showPoster}><Scene controls={controls} reduced={reduced} onReady={() => setReady(true)} onLost={showPoster} /></BookFallback>}
    </div>
    {ready && open && <div className="art-caption">
        <div className="art-pages" aria-label="Sample book pages">
          <button type="button" className="icon-button" onClick={() => turnPage(-1)} disabled={page === 0} aria-label="Previous sample page"><ChevronLeft size={17} /></button>
          <output aria-label={heroPageNames[page]}>{page + 1} / {heroPageNames.length}</output>
          <button type="button" className="icon-button" onClick={() => turnPage(1)} disabled={page === heroPageNames.length - 1} aria-label="Next sample page"><ChevronRight size={17} /></button>
        </div>
    </div>}
  </div>;
}
