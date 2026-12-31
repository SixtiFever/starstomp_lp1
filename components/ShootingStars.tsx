"use client";

import { useEffect, useRef } from "react";

type Star = { x: number; y: number; vx: number; vy: number; age: number; life: number; tail: number; colour: string };
type Twinkle = { x: number; y: number; size: number; speed: number; phase: number };

const COLOURS = ["255,255,255", "191,246,255", "255,217,194"];
const GOLD = "255,199,102";
/** Seconds between shooting stars: a random time between these two. */
const GAP = [1.8, 5];

/** Twinkling stars and shooting stars, drawn on a canvas behind everything else. */
export default function ShootingStars({ signals }: { signals: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stars = starsRef.current;
    const twinkles: Twinkle[] = Array.from({ length: 46 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: 0.6 + Math.random() * 1.3,
      speed: 0.6 + Math.random() * 1.8,
      phase: Math.random() * 6.28,
    }));
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = performance.now();
    let next = 0.8;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (calm.matches) draw(0);
    };

    const spawn = () => {
      const speed = (0.55 + Math.random() * 0.45) * Math.max(width, 700);
      const angle = 0.38 + Math.random() * 0.22;
      const direction = Math.random() < 0.75 ? 1 : -1;
      stars.push({
        x: direction > 0 ? Math.random() * width * 0.8 : width * (0.3 + Math.random() * 0.7),
        y: Math.random() * height * 0.55,
        vx: Math.cos(angle) * speed * direction,
        vy: Math.sin(angle) * speed,
        age: 0,
        life: 0.7 + Math.random() * 0.6,
        tail: 0.16 + Math.random() * 0.1,
        colour: COLOURS[Math.floor(Math.random() * COLOURS.length)],
      });
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const t of twinkles) {
        ctx.fillStyle = `rgba(255,242,224,${0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * t.speed + t.phase))})`;
        ctx.beginPath();
        ctx.arc(t.x * width, t.y * height, t.size, 0, 6.283);
        ctx.fill();
      }
      ctx.lineCap = "round";
      for (const s of stars) {
        const fade = Math.sin(Math.min(1, s.age / s.life) * Math.PI);
        const length = Math.min(s.tail, s.age);
        const [tx, ty] = [s.x - s.vx * length, s.y - s.vy * length];
        const line = ctx.createLinearGradient(tx, ty, s.x, s.y);
        line.addColorStop(0, `rgba(${s.colour},0)`);
        line.addColorStop(1, `rgba(${s.colour},${fade})`);
        ctx.strokeStyle = line;
        ctx.lineWidth = s.colour === GOLD ? 5 : 2.5;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
      }
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const step = Math.min(0.05, (now - last) / 1000);
      last = now;
      next -= step;
      if (next <= 0) {
        spawn();
        next = GAP[0] + Math.random() * (GAP[1] - GAP[0]);
      }
      for (const s of stars) {
        s.age += step;
        s.x += s.vx * step;
        s.y += s.vy * step;
      }
      for (let i = stars.length - 1; i >= 0; i--) if (stars[i].age >= stars[i].life) stars.splice(i, 1);
      draw(now / 1000);
    };

    // People who ask their device for less motion get a still sky.
    const start = () => {
      cancelAnimationFrame(frame);
      stars.length = 0;
      if (calm.matches) draw(0);
      else {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    resize();
    start();
    window.addEventListener("resize", resize);
    calm.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      calm.removeEventListener("change", start);
    };
  }, []);

  // One gold star flies from Zippy's antennae to Home for every sign-up.
  useEffect(() => {
    if (signals === 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const zippy = document.getElementById("zippy")?.getBoundingClientRect();
    const home = document.querySelector("#home-star svg")?.getBoundingClientRect();
    if (!zippy?.width || !home?.width) return; // Phones show the video instead of Zippy and Home.
    const x = zippy.left + zippy.width * 0.5;
    const y = zippy.top + zippy.height * 0.06;
    const life = 1.5;
    starsRef.current.push({
      x,
      y,
      vx: (home.left + home.width / 2 - x) / life,
      vy: (home.top + home.height / 2 - y) / life,
      age: 0,
      life,
      tail: 0.5,
      colour: GOLD,
    });
  }, [signals]);

  return <canvas ref={canvasRef} className="stars" aria-hidden="true" />;
}
