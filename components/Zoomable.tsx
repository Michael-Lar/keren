"use client";

import { useEffect, useRef, useState } from "react";

const MAX_SCALE = 4;
const TAP_ZOOM = 2.5;
const DOUBLE_TAP_MS = 300;
/** Pointer travel (px) below which a press counts as a tap, not a drag. */
const TAP_SLOP = 6;

interface Transform {
  scale: number;
  x: number;
  y: number;
}

interface ZoomableProps {
  children: React.ReactNode;
  /** Called with true while zoomed in, so the lightbox can pause swipe navigation. */
  onZoomChange: (zoomed: boolean) => void;
}

/**
 * Zoom and pan for the lightbox photo.
 * Touch: pinch, or double-tap to zoom toward that spot; drag to pan.
 * Desktop: double-click, or trackpad pinch (ctrl + wheel); drag to pan.
 */
export default function Zoomable({ children, onZoomChange }: ZoomableProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState<Transform>({ scale: 1, x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const tRef = useRef(t);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef({ dist: 0, px: 0, py: 0, start: t, travel: 0 });
  const lastTap = useRef(0);

  const zoomed = t.scale > 1;
  useEffect(() => onZoomChange(zoomed), [zoomed, onZoomChange]);

  /** Keep scale in range and the photo covering its frame (no panning into empty space). */
  function apply(next: Transform) {
    const el = ref.current;
    const scale = Math.min(MAX_SCALE, Math.max(1, next.scale));
    const maxX = el ? (el.offsetWidth * (scale - 1)) / 2 : 0;
    const maxY = el ? (el.offsetHeight * (scale - 1)) / 2 : 0;
    const clamped =
      scale === 1
        ? { scale, x: 0, y: 0 }
        : { scale, x: Math.max(-maxX, Math.min(maxX, next.x)), y: Math.max(-maxY, Math.min(maxY, next.y)) };
    tRef.current = clamped;
    setT(clamped);
  }

  /** Zoom to `scale`, keeping the point under (clientX, clientY) roughly in place. */
  function zoomAt(scale: number, clientX: number, clientY: number) {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const cur = tRef.current;
    const ox = clientX - (rect.left + rect.width / 2);
    const oy = clientY - (rect.top + rect.height / 2);
    const k = scale / cur.scale;
    apply({ scale, x: ox - (ox - cur.x) * k, y: oy - (oy - cur.y) * k });
  }

  function beginGesture() {
    const pts = [...pointers.current.values()];
    const [a, b] = pts;
    gesture.current = {
      dist: b ? Math.hypot(a.x - b.x, a.y - b.y) : 0,
      px: a?.x ?? 0,
      py: a?.y ?? 0,
      start: tRef.current,
      travel: gesture.current.travel,
    };
  }

  // Trackpad pinch arrives as ctrl+wheel; it needs a non-passive listener to stop page zoom
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      zoomAt(tRef.current.scale * Math.exp(-e.deltaY * 0.01), e.clientX, e.clientY);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
    // zoomAt only reads refs, so binding once is safe
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={ref}
      style={{
        touchAction: "none",
        cursor: zoomed ? (dragging ? "grabbing" : "grab") : "zoom-in",
      }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.current.size === 1) gesture.current.travel = 0;
        beginGesture();
        setDragging(true);
      }}
      onPointerMove={(e) => {
        if (!pointers.current.has(e.pointerId)) return;
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const g = gesture.current;
        const pts = [...pointers.current.values()];

        if (pts.length === 2 && g.dist > 0) {
          const [a, b] = pts;
          g.travel = Infinity; // a pinch is never a tap
          apply({ ...g.start, scale: (g.start.scale * Math.hypot(a.x - b.x, a.y - b.y)) / g.dist });
        } else if (pts.length === 1) {
          const dx = e.clientX - g.px;
          const dy = e.clientY - g.py;
          g.travel = Math.max(g.travel, Math.hypot(dx, dy));
          if (g.start.scale > 1) apply({ ...g.start, x: g.start.x + dx, y: g.start.y + dy });
        }
      }}
      onPointerUp={(e) => {
        pointers.current.delete(e.pointerId);
        if (pointers.current.size > 0) {
          beginGesture(); // one finger lifted mid-pinch: continue as a pan
          return;
        }
        setDragging(false);
        if (tRef.current.scale < 1.05) apply({ scale: 1, x: 0, y: 0 });

        if (gesture.current.travel < TAP_SLOP) {
          const now = Date.now();
          if (now - lastTap.current < DOUBLE_TAP_MS) {
            lastTap.current = 0;
            if (tRef.current.scale > 1) apply({ scale: 1, x: 0, y: 0 });
            else zoomAt(TAP_ZOOM, e.clientX, e.clientY);
          } else {
            lastTap.current = now;
          }
        }
      }}
      onPointerCancel={(e) => {
        pointers.current.delete(e.pointerId);
        if (pointers.current.size === 0) setDragging(false);
      }}
    >
      <div
        style={{
          transform: `translate(${t.x}px, ${t.y}px) scale(${t.scale})`,
          transformOrigin: "center",
          transition: dragging ? "none" : "transform 0.35s var(--ease-out)",
          willChange: "transform",
        }}
      >
        {children}
      </div>
    </div>
  );
}
