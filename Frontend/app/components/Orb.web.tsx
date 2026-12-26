import React, { useEffect, useRef } from "react";
export default function Orb({ busy }: { busy: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  // Preserve the particle positions and rotation across chat state changes.
  const active = useRef(busy);
  useEffect(() => {
    active.current = busy;
  }, [busy]);
  useEffect(() => {
    const c = ref.current!,
      ctx = c.getContext("2d");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (!ctx) return;
    let id = 0,
      t = 0,
      last = 0,
      mx = 0,
      my = 0;
    const move = (e: PointerEvent) => {
      mx = e.clientX / innerWidth - 0.5;
      my = e.clientY / innerHeight - 0.5;
    };
    const { sin, cos } = Math;
    // Fibonacci sphere, sampled more sparsely on small screens.
    const count = innerWidth < 600 ? 8500 : 16500;
    const dots = Array.from({ length: count }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / count,
        r = Math.sqrt(1 - y * y),
        a = i * 2.39996323;
      const dust = i % 9 === 0;
      return [
        cos(a) * r,
        y,
        sin(a) * r,
        dust ? 1 + Math.random() ** 3 * 0.64 : 1,
        Math.random(),
      ];
    });
    const colors = Array.from(
      { length: 100 },
      (_, i) =>
        "hsl(" +
        (245 + i * 1.52) +
        " 100% " +
        (72 + 12 * Math.cos(i * 0.07)) +
        "%)",
    );
    function frame(now: number) {
      if (!ctx) return;
      if (!motion.matches) id = requestAnimationFrame(frame);
      if (now - last < 32 && last) return;
      last = now;
      t += active.current ? 0.048 : 0.012;
      ctx.clearRect(0, 0, 800, 800);
      ctx.globalCompositeOperation = "lighter";
      const angle = t * 0.42 + mx * 0.65,
        ca = cos(angle),
        sa = sin(angle);
      for (const [x, y, z, dust, j] of dots) {
        const u = x * ca - z * sa,
          v = z * ca + x * sa;
        const h =
          sin(3 * u + 2 * v + t) +
          cos(4 * y - 2 * v + t * 0.7) +
          sin(4 * v + 3 * y + my);
        const k = sin(10 * y + 4 * u + h * 2 + t);
        const r = 229 * dust * (1 + 0.058 * h + 0.022 * k);
        const xx = u * r,
          yy = y * r + 13 * h;
        const rim = 1 - Math.abs(v);
        const f = Math.min(
          99,
          Math.max(0, Math.floor(47 + 31 * u - 26 * y + 9 * h)),
        );
        ctx.fillStyle = colors[f];
        ctx.globalAlpha =
          (dust > 1 ? 0.36 : 0.24 + 0.34 * rim ** 3 + 0.16 * k) *
          (v < 0 ? 0.44 : 1) *
          (0.5 + 0.5 * j);
        const size = (1.4 + j * 2.1) * Math.sqrt(16500 / count);
        ctx.fillRect(400 + xx, 400 + yy, size, size);
      }
    }
    // Restart the loop if reduced motion is switched off while the tab is open.
    const restart = () => {
      cancelAnimationFrame(id);
      frame(0);
    };
    motion.addEventListener("change", restart);
    frame(0);
    window.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(id);
      motion.removeEventListener("change", restart);
      window.removeEventListener("pointermove", move);
    };
  }, []);
  return (
    <canvas
      aria-hidden="true"
      className={busy ? "pulse" : ""}
      ref={ref}
      width="800"
      height="800"
    />
  );
}
