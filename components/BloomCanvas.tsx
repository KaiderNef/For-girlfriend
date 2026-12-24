/** @author Kiet, Nguyen Xuan Tuan */
"use client";

import { useEffect, useRef } from "react";

const SOURCES = ["/flowers_1.png", "/flowers_2.png", "/flowers_3.png", "/flowers_4.png"];
const PETAL_COLORS = [
  ["#ffe4ec", "#f472b6"],
  ["#ffedd5", "#fb7185"],
  ["#ffffff", "#f9a8d4"],
  ["#fef9c3", "#fbbf24"],
];
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

function sprite(size: number, draw: (c: CanvasRenderingContext2D) => void) {
  const el = document.createElement("canvas");
  el.width = el.height = size;
  draw(el.getContext("2d")!);
  return el;
}

export default function BloomCanvas({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);

  // Tải sẵn ảnh từ đầu để lúc bung không bị khựng
  useEffect(() => {
    imagesRef.current = SOURCES.map((src) => {
      const img = new Image();
      img.src = src;
      return img;
    });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!active || !canvas || !ctx) return;

    let raf = 0;
    let cancelled = false;
    let w = 0;
    let h = 0;
    let cache: HTMLCanvasElement | null = null;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      cache = null;
    };
    resize();
    window.addEventListener("resize", resize);

    const start = async () => {
      await Promise.all(imagesRef.current.map((i) => i.decode().catch(() => {})));
      if (cancelled) return;

      // Vẽ bóng đổ 1 lần duy nhất vào sprite
      const flowerSprites = imagesRef.current
        .filter((i) => i.naturalWidth > 0)
        .map((img) =>
          sprite(320, (c) => {
            const s = 280 / Math.max(img.naturalWidth, img.naturalHeight);
            const iw = img.naturalWidth * s;
            const ih = img.naturalHeight * s;
            c.shadowColor = "rgba(74,29,44,0.3)";
            c.shadowBlur = 16;
            c.shadowOffsetY = 8;
            c.drawImage(img, (320 - iw) / 2, (320 - ih) / 2, iw, ih);
          })
        );

      const petalSprites = PETAL_COLORS.map(([light, dark]) =>
        sprite(64, (c) => {
          const g = c.createLinearGradient(32, 60, 32, 4);
          g.addColorStop(0, dark);
          g.addColorStop(1, light);
          c.fillStyle = g;
          c.beginPath();
          c.moveTo(32, 60);
          c.bezierCurveTo(2, 40, 8, 2, 26, 6);
          c.lineTo(32, 13);
          c.lineTo(38, 6);
          c.bezierCurveTo(56, 2, 62, 40, 32, 60);
          c.fill();
        })
      );

      const count = w < 700 ? 110 : 180;
      // Xếp theo xoắn ốc hoa hướng dương: phủ kín, không bị chỗ dày chỗ thưa
      const flowers = Array.from({ length: count }, (_, i) => {
        const r = Math.sqrt((i + 0.5) / count);
        const a = i * GOLDEN;
        return {
          x: Math.cos(a) * r * 0.68,
          y: Math.sin(a) * r * 0.72,
          delay: r * 2.6 + Math.random() * 0.15,
          scale: 0.8 + Math.random() * 0.45,
          rot: (Math.random() - 0.5) * 0.9,
          img: i % Math.max(1, flowerSprites.length),
        };
      }).reverse(); // lớp trong đè lên lớp ngoài như một bông hoa

      const petals = Array.from({ length: w < 700 ? 90 : 160 }, (_, i) => {
        const a = Math.random() * Math.PI * 2;
        const d = 0.2 + Math.random() * 0.5;
        return {
          x: Math.cos(a) * d,
          y: Math.sin(a) * d,
          delay: Math.random() * 2.8,
          size: 16 + Math.random() * 24,
          spin: (Math.random() - 0.5) * 2,
          phase: Math.random() * Math.PI * 2,
          fall: 20 + Math.random() * 35,
          img: i % petalSprites.length,
        };
      });

      const DURATION = 2.2;
      const settled = 2.6 + 0.15 + DURATION;

      const drawFlowers = (c: CanvasRenderingContext2D, t: number) => {
        if (!flowerSprites.length) return;
        const base = Math.sqrt((w * h) / count) * 3;
        for (const f of flowers) {
          const p = clamp((t - f.delay) / DURATION);
          if (p === 0) continue;
          const e = easeOut(p);
          // đi theo đường xoáy nhẹ khi xoè ra
          const swirl = (1 - e) * 1.4;
          const cos = Math.cos(swirl);
          const sin = Math.sin(swirl);
          const dx = f.x * w;
          const dy = f.y * h;
          const size = base * f.scale * (0.15 + 0.85 * e);
          c.save();
          c.globalAlpha = clamp(p * 4);
          c.translate(w / 2 + (dx * cos - dy * sin) * e, h * (0.55 - 0.05 * e) + (dx * sin + dy * cos) * e);
          c.rotate(f.rot * e - (1 - e) * 1.2);
          c.drawImage(flowerSprites[f.img], -size / 2, -size / 2, size, size);
          c.restore();
        }
      };

      const t0 = performance.now();
      const frame = (now: number) => {
        const t = Math.max(0, (now - t0) / 1000);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        if (t < settled) {
          drawFlowers(ctx, t);
        } else {
          // Hoa đã đứng yên: gộp thành 1 ảnh để đỡ tốn máy
          if (!cache) {
            cache = document.createElement("canvas");
            cache.width = canvas.width;
            cache.height = canvas.height;
            const c = cache.getContext("2d")!;
            c.scale(dpr, dpr);
            drawFlowers(c, settled);
          }
          ctx.drawImage(cache, 0, 0, w, h);
        }

        for (const p of petals) {
          const age = t - p.delay;
          if (age <= 0) continue;
          const e = easeOut(clamp(age / 2.8));
          const x = w / 2 + p.x * w * 1.1 * e + Math.sin(age * 1.6 + p.phase) * 22 * e;
          let y = h * 0.55 + p.y * h * 1.1 * e + Math.max(0, age - 1.2) * p.fall;
          y = ((((y + 40) % (h + 80)) + h + 80) % (h + 80)) - 40;
          ctx.save();
          ctx.globalAlpha = clamp(age * 3);
          ctx.translate(x, y);
          ctx.rotate(p.phase + age * p.spin);
          ctx.scale(0.35 + 0.65 * Math.abs(Math.cos(age * 2 + p.phase)), 1); // lật cánh hoa
          ctx.drawImage(petalSprites[p.img], -p.size / 2, -p.size / 2, p.size, p.size);
          ctx.restore();
        }
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    };
    start();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: "fixed", inset: 0, width: "100%", height: "100%", zIndex: 45, pointerEvents: "none" }}
    />
  );
}