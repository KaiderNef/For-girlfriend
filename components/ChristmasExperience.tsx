"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

// ✍️ TÙY CHỈNH NỘI DUNG LÁ THƯ NGAY TẠI ĐÂY
const LETTER_CONFIG = {
  title: "Gửi em, Bé Na 🎄🤍",
  paragraphs: [
    "Noel năm nay thật đặc biệt vì có em bên cạnh.",
    "Cảm ơn em đã luôn mang lại sự ấm áp và bình yên cho anh, từ những ngày ở Đà Lạt cho đến tận hôm nay.",
    "Chúc cô gái của anh một mùa Giáng Sinh thật vui, thật nhiều hoa hồng trắng – hồng phấn và luôn rạng rỡ nhé!",
  ],
  signature: "— Thương em nhiều —",
  date: "Noel 2026",
};

const FLOWER_IMAGES = [
  "/flowers_1.png",
  "/flowers_2.png",
  "/flowers_3.png",
  "/flowers_4.png",
];

type Stage = "roof" | "diving" | "inside" | "bloom" | "envelope" | "opened";

interface FloatingPetal {
  id: number;
  tx: string;
  ty: string;
  size: number;
  rot: string;
  delay: string;
  duration: string;
  variant: "pink" | "peach" | "white" | "yellow";
}

interface BurstFlower {
  id: number;
  src: string;
  tx: string;
  ty: string;
  size: number;
  rot: string;
  delay: string;
  duration: string;
  scale: number;
  zIndex: number;
}

export default function ChristmasExperience({
  onBackToOldSlide,
}: {
  onBackToOldSlide?: () => void;
}) {
  const [stage, setStage] = useState<Stage>("roof");
  const [countdown, setCountdown] = useState(8);
  const [petals, setPetals] = useState<FloatingPetal[]>([]);
  const [burstFlowers, setBurstFlowers] = useState<BurstFlower[]>([]);
  const snowCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Hiệu ứng tuyết rơi ngoài trời
  useEffect(() => {
    const canvas = snowCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const flakes = Array.from({ length: 120 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 1.2 + Math.random() * 2.8,
      vy: 0.6 + Math.random() * 1.4,
      vx: (Math.random() - 0.5) * 0.5,
      alpha: 0.35 + Math.random() * 0.55,
    }));

    const renderSnow = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      flakes.forEach((f) => {
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.y * 0.01) * 0.35;
        if (f.y > canvas.height) {
          f.y = -6;
          f.x = Math.random() * canvas.width;
        }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
        ctx.fill();
      });
      animId = requestAnimationFrame(renderSnow);
    };
    renderSnow();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  // Bắn 80 bông hoa màu nước rời + 100 cánh hoa bay tung tóe
  const triggerBloomBurst = () => {
    const variants: FloatingPetal["variant"][] = ["pink", "peach", "white", "yellow"];

    const petalList: FloatingPetal[] = Array.from({ length: 100 }, (_, i) => {
      const angle = Math.random() * Math.PI * 2;
      const dist = 160 + Math.random() * 720;
      return {
        id: i,
        tx: `calc(50% + ${Math.cos(angle) * dist}px)`,
        ty: `calc(55% + ${Math.sin(angle) * dist}px)`,
        size: 16 + Math.random() * 32,
        rot: `${(Math.random() - 0.5) * 720}deg`,
        delay: `${Math.random() * 2.2}s`,
        duration: `${3.2 + Math.random() * 3.5}s`,
        variant: variants[Math.floor(Math.random() * variants.length)],
      };
    });

    const flowerList: BurstFlower[] = Array.from({ length: 80 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 80 + (Math.random() - 0.5) * 0.35;
      const dist = 100 + Math.random() * 680;
      return {
        id: i,
        src: FLOWER_IMAGES[i % FLOWER_IMAGES.length],
        tx: `calc(50% + ${Math.cos(angle) * dist}px)`,
        ty: `calc(55% + ${Math.sin(angle) * dist}px)`,
        size: 90 + Math.random() * 115,
        rot: `${(Math.random() - 0.5) * 140}deg`,
        delay: `${Math.random() * 1.9}s`,
        duration: `${2.8 + Math.random() * 2.4}s`,
        scale: 0.85 + Math.random() * 0.5,
        zIndex: Math.floor(Math.random() * 20),
      };
    });

    setPetals(petalList);
    setBurstFlowers(flowerList);
  };

  // Bước 1: Nhấn Ông già Noel -> nhảy vào ống khói -> vào nhà thả quà
  const handleSantaClick = () => {
    if (stage !== "roof") return;
    setStage("diving");
    setTimeout(() => {
      setStage("inside");
    }, 1050);
  };

  // Bước 2: Nhấn hộp quà -> bung biển hoa + hoa rời + cánh hoa -> hiện phong thư
  const handleGiftClick = () => {
    if (stage !== "inside") return;
    setStage("bloom");
    setCountdown(8);
    triggerBloomBurst();

    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    setTimeout(() => {
      setStage("envelope");
    }, 8000);
  };

  return (
    <div className="xmas-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@500;600;700&display=swap');

        .xmas-root {
          position: relative;
          width: 100vw;
          height: 100vh;
          overflow: hidden;
          background: #0a1224;
          color: #ffffff;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          user-select: none;
        }

        /* Cảnh 1: Ngoài nhà (dùng /house-outside.png) */
        .outside-scene {
          position: fixed;
          inset: 0;
          z-index: 10;
          background-image: url('/house-outside.png');
          background-size: cover;
          background-position: center bottom;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: opacity 0.6s ease, transform 0.6s ease;
        }
        .outside-scene.hidden-stage {
          opacity: 0;
          transform: scale(1.08);
          pointer-events: none;
        }
        .xmas-snow {
          position: fixed;
          inset: 0;
          z-index: 12;
          pointer-events: none;
        }
        .xmas-santa-roof-btn {
          position: fixed;
          bottom: 40vh;
          left: 50%;
          transform: translateX(-80%);
          background: transparent;
          border: none;
          display: flex;
          flex-direction: column;
          align-items: center;
          cursor: pointer;
          z-index: 25;
          filter: drop-shadow(0 16px 24px rgba(0, 0, 0, 0.55));
          transition: transform 0.25s ease;
        }
        .xmas-santa-roof-btn:hover {
          transform: translateX(-80%) scale(1.06);
        }
        .xmas-pill {
          margin-bottom: 10px;
          padding: 8px 18px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.96);
          color: #be123c;
          font-size: 14px;
          font-weight: 700;
          box-shadow: 0 8px 22px rgba(0, 0, 0, 0.35);
          white-space: nowrap;
          animation: floatPill 1.8s ease-in-out infinite;
        }
        @keyframes floatPill {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        .santa-dive {
          animation: santaDiveChimney 1s cubic-bezier(0.5, 0, 0.75, 1) forwards;
          pointer-events: none;
        }
        @keyframes santaDiveChimney {
          0% { transform: translateX(-80%) translateY(0) scale(1) rotate(0deg); opacity: 1; }
          35% { transform: translateX(-20%) translateY(-60px) scale(1.06) rotate(14deg); opacity: 1; }
          100% { transform: translateX(-10%) translateY(110px) scale(0.22) rotate(-20deg); opacity: 0; }
        }

        /* Cảnh 2: Trong nhà (Ông già Noel xuất hiện + thả hộp quà) */
        .inside-scene {
          position: fixed;
          inset: 0;
          z-index: 30;
          background-image: url('/house-inside.png');
          background-size: cover;
          background-position: center;
          animation: insideFadeZoom 0.85s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes insideFadeZoom {
          0% { opacity: 0; transform: scale(1.1); }
          100% { opacity: 1; transform: scale(1); }
        }
        .santa-inside-wrap {
          position: fixed;
          bottom: 10vh;
          left: 50%;
          transform: translateX(-105%);
          z-index: 34;
          pointer-events: none;
          filter: drop-shadow(0 20px 32px rgba(0, 0, 0, 0.45));
          animation: santaEnterInside 1s cubic-bezier(0.22, 1, 0.36, 1) forwards, santaBob 2.6s ease-in-out 1.1s infinite;
        }
        @keyframes santaEnterInside {
          0% { transform: translateX(-105%) translateY(-65vh) scale(0.5) rotate(-10deg); opacity: 0; }
          70% { transform: translateX(-105%) translateY(12px) scale(1.03) rotate(2deg); opacity: 1; }
          100% { transform: translateX(-105%) translateY(0) scale(1) rotate(0deg); opacity: 1; }
        }
        @keyframes santaBob {
          0%, 100% { transform: translateX(-105%) translateY(0); }
          50% { transform: translateX(-105%) translateY(-10px); }
        }
        .gift-drop-btn {
          position: fixed;
          bottom: 10vh;
          left: 50%;
          transform: translateX(12%);
          background: transparent;
          border: none;
          cursor: pointer;
          z-index: 36;
          display: flex;
          flex-direction: column;
          align-items: center;
          filter: drop-shadow(0 20px 30px rgba(0, 0, 0, 0.45));
          animation: giftDropFromSanta 1.1s cubic-bezier(0.34, 1.56, 0.64, 1) 0.55s both, giftWiggle 2.4s ease-in-out 1.8s infinite;
          transition: transform 0.2s ease;
        }
        .gift-drop-btn:hover {
          transform: translateX(12%) scale(1.08);
        }
        @keyframes giftDropFromSanta {
          0% { transform: translateX(-45%) translateY(-38vh) scale(0.25) rotate(-25deg); opacity: 0; }
          65% { transform: translateX(12%) translateY(14px) scale(1.06) rotate(4deg); opacity: 1; }
          100% { transform: translateX(12%) translateY(0) scale(1) rotate(0deg); opacity: 1; }
        }
        @keyframes giftWiggle {
          0%, 100% { transform: translateX(12%) rotate(0deg); }
          25% { transform: translateX(12%) rotate(-3deg); }
          75% { transform: translateX(12%) rotate(3deg); }
        }

        /* Cảnh 3: Biển hoa + 80 bông hoa rời + 100 cánh hoa bay */
        .flower-field-backdrop {
          position: fixed;
          inset: 0;
          z-index: 40;
          pointer-events: none;
          background-image: url('/flowers-bg.png');
          background-size: cover;
          background-position: center;
          opacity: 0;
          transform: scale(0.35);
          transition: opacity 2s cubic-bezier(0.16, 1, 0.3, 1), transform 2.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .flower-field-backdrop.active {
          opacity: 1;
          transform: scale(1);
        }
        .burst-layer {
          position: fixed;
          inset: 0;
          z-index: 45;
          pointer-events: none;
          overflow: hidden;
        }
        .burst-flower {
          position: absolute;
          left: 50%;
          top: 55%;
          object-fit: contain;
          opacity: 0;
          filter: drop-shadow(0 12px 24px rgba(74, 29, 44, 0.25));
          animation: flowerFlyOut cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes flowerFlyOut {
          0% {
            left: 50%;
            top: 55%;
            transform: translate(-50%, -50%) scale(0.1) rotate(0deg);
            opacity: 0;
          }
          15% { opacity: 1; }
          100% {
            left: var(--tx);
            top: var(--ty);
            transform: translate(-50%, -50%) scale(var(--s)) rotate(var(--r));
            opacity: 0.96;
          }
        }
        .petal {
          position: absolute;
          border-radius: 60% 0 60% 40%;
          opacity: 0;
          animation: petalFly linear forwards;
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.12);
        }
        .petal.pink {
          background: radial-gradient(circle at 30% 30%, #ffe4ec 0%, #f472b6 75%, #db2777 100%);
        }
        .petal.peach {
          background: radial-gradient(circle at 30% 30%, #ffedd5 0%, #fda4af 75%, #f43f5e 100%);
        }
        .petal.white {
          background: radial-gradient(circle at 30% 30%, #ffffff 0%, #fff1f2 75%, #f9a8d4 100%);
        }
        .petal.yellow {
          background: radial-gradient(circle at 30% 30%, #fef9c3 0%, #fde047 75%, #f59e0b 100%);
        }
        @keyframes petalFly {
          0% {
            left: 50%;
            top: 55%;
            transform: translate(-50%, -50%) scale(0.1) rotate(0deg);
            opacity: 0;
          }
          12% { opacity: 1; }
          85% { opacity: 0.95; }
          100% {
            left: var(--tx);
            top: var(--ty);
            transform: translate(-50%, -50%) scale(1.15) rotate(var(--r));
            opacity: 0.88;
          }
        }

        /* Cảnh 4 & 5: Phong thư & Lá thư HTML */
        .letter-overlay {
          position: fixed;
          inset: 0;
          z-index: 60;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: rgba(255, 241, 242, 0.16);
          backdrop-filter: blur(2px);
        }
        .envelope-btn {
          background: transparent;
          border: none;
          cursor: pointer;
          transition: transform 0.28s ease;
          filter: drop-shadow(0 22px 45px rgba(74, 29, 44, 0.45));
          animation: letterFloatIn 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .envelope-btn:hover {
          transform: scale(1.06) rotate(-1deg);
        }
        .letter-paper {
          position: relative;
          width: min(92vw, 500px);
          max-height: 86vh;
          overflow-y: auto;
          padding: 42px 36px 36px;
          border-radius: 18px;
          background:
            radial-gradient(circle at top left, rgba(255, 241, 242, 0.85), transparent 45%),
            radial-gradient(circle at bottom right, rgba(254, 243, 199, 0.6), transparent 45%),
            #fffaf3;
          border: 1px solid #f2d5c4;
          box-shadow:
            0 28px 70px rgba(45, 18, 28, 0.48),
            inset 0 0 0 6px rgba(255, 255, 255, 0.75);
          color: #4a2f32;
          animation: letterFloatIn 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          user-select: text;
        }
        .letter-close-btn {
          position: absolute;
          top: 14px;
          right: 16px;
          width: 32px;
          height: 32px;
          border-radius: 999px;
          border: 1px solid #f2c6d0;
          background: rgba(255, 255, 255, 0.85);
          color: #a34d60;
          font-size: 16px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .letter-date {
          font-size: 13px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #b57c85;
          margin-bottom: 10px;
          font-weight: 600;
        }
        .letter-title {
          font-family: 'Dancing Script', cursive;
          font-size: 36px;
          font-weight: 700;
          color: #b84a62;
          margin: 0 0 20px;
          line-height: 1.25;
        }
        .letter-body p {
          font-family: 'Dancing Script', cursive;
          font-size: 25px;
          line-height: 1.6;
          margin: 0 0 16px;
          color: #4a2f32;
        }
        .letter-signature {
          font-family: 'Dancing Script', cursive;
          font-size: 28px;
          font-weight: 700;
          color: #a34056;
          text-align: right;
          margin-top: 26px;
        }
        @keyframes letterFloatIn {
          0% { transform: translateY(45px) scale(0.8); opacity: 0; }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }

        /* Nút điều hướng & đếm ngược */
        .xmas-back-btn {
          position: fixed;
          left: 20px;
          top: 20px;
          z-index: 80;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 18px;
          border-radius: 999px;
          border: 1px solid rgba(254, 205, 211, 0.5);
          background: rgba(15, 23, 42, 0.6);
          color: #ffe4e6;
          font-size: 14px;
          font-weight: 500;
          text-decoration: none;
          cursor: pointer;
          backdrop-filter: blur(8px);
        }
        .xmas-countdown {
          position: fixed;
          right: 24px;
          top: 22px;
          z-index: 80;
          padding: 8px 18px;
          border-radius: 999px;
          border: 1px solid rgba(251, 207, 232, 0.6);
          background: rgba(15, 23, 42, 0.6);
          color: #fce7f3;
          font-size: 14px;
          font-weight: 600;
          backdrop-filter: blur(8px);
        }
      `}</style>

      {onBackToOldSlide ? (
        <button onClick={onBackToOldSlide} className="xmas-back-btn">
          ← Về slide Hoa hồng Đà Lạt
        </button>
      ) : (
        <Link href="/" className="xmas-back-btn">
          ← Về slide Hoa hồng Đà Lạt
        </Link>
      )}

      {stage === "bloom" && (
        <div className="xmas-countdown">🌸 Hoa đang nở ngập màn hình... ({countdown}s)</div>
      )}

      {/* CẢNH 1: Ngoài nhà + Tuyết + Ông già Noel */}
      {(stage === "roof" || stage === "diving") && (
        <>
          <div className={`outside-scene ${stage === "diving" ? "hidden-stage" : ""}`} />
          <canvas ref={snowCanvasRef} className="xmas-snow" />
          <button
            onClick={handleSantaClick}
            disabled={stage !== "roof"}
            className={`xmas-santa-roof-btn ${stage === "diving" ? "santa-dive" : ""}`}
          >
            {stage === "roof" && (
              <span className="xmas-pill">Nhấn vào Ông già Noel 🎅</span>
            )}
            <img
              src="/santa.png"
              alt="Santa Claus"
              style={{ width: "170px", height: "215px", objectFit: "contain" }}
            />
          </button>
        </>
      )}

      {/* CẢNH 2: Bên trong nhà + Ông già Noel xuất hiện thả hộp quà */}
      {stage === "inside" && (
        <div className="inside-scene">
          <div className="santa-inside-wrap">
            <img
              src="/santa.png"
              alt="Santa Claus trong nhà"
              style={{ width: "260px", height: "320px", objectFit: "contain" }}
            />
          </div>

          <button onClick={handleGiftClick} className="gift-drop-btn">
            <img
              src="/gift.png"
              alt="Hộp quà Giáng Sinh"
              style={{ width: "215px", height: "215px", objectFit: "contain" }}
            />
          </button>
        </div>
      )}

      {/* CẢNH 3: Biển hoa nền + 80 bông hoa rời + 100 cánh hoa bay */}
      <div
        className={`flower-field-backdrop ${
          stage === "bloom" || stage === "envelope" || stage === "opened" ? "active" : ""
        }`}
      />

      {(stage === "bloom" || stage === "envelope" || stage === "opened") && (
        <div className="burst-layer">
          {burstFlowers.map((f) => (
            <img
              key={`f-${f.id}`}
              src={f.src}
              alt=""
              className="burst-flower"
              style={
                {
                  width: `${f.size}px`,
                  height: `${f.size}px`,
                  zIndex: f.zIndex,
                  animationDelay: f.delay,
                  animationDuration: f.duration,
                  "--tx": f.tx,
                  "--ty": f.ty,
                  "--s": f.scale,
                  "--r": f.rot,
                } as React.CSSProperties
              }
            />
          ))}
          {petals.map((p) => (
            <div
              key={`p-${p.id}`}
              className={`petal ${p.variant}`}
              style={
                {
                  width: `${p.size}px`,
                  height: `${p.size * 0.72}px`,
                  zIndex: 25,
                  animationDelay: p.delay,
                  animationDuration: p.duration,
                  "--tx": p.tx,
                  "--ty": p.ty,
                  "--r": p.rot,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* CẢNH 4: Phong thư sáp đỏ */}
      {stage === "envelope" && (
        <div className="letter-overlay">
          <button onClick={() => setStage("opened")} className="envelope-btn">
            <img
              src="/envelope.png"
              alt="Phong thư Giáng Sinh"
              style={{ width: "360px", maxWidth: "88vw", objectFit: "contain" }}
            />
          </button>
        </div>
      )}

      {/* CẢNH 5: Lá thư HTML tùy chỉnh */}
      {stage === "opened" && (
        <div className="letter-overlay">
          <div className="letter-paper">
            <button
              onClick={() => setStage("envelope")}
              className="letter-close-btn"
              title="Gấp thư lại"
              aria-label="Gấp thư lại"
            >
              ✕
            </button>
            <div className="letter-date">{LETTER_CONFIG.date}</div>
            <h2 className="letter-title">{LETTER_CONFIG.title}</h2>
            <div className="letter-body">
              {LETTER_CONFIG.paragraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
            </div>
            <div className="letter-signature">{LETTER_CONFIG.signature}</div>
          </div>
        </div>
      )}
    </div>
  );
}