/** @author Kiet, Nguyen Xuan Tuan */
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import BloomCanvas from "./BloomCanvas";

// ✍️ TÙY CHỈNH NỘI DUNG LÁ THƯ NGAY TẠI ĐÂY
const LETTER_CONFIG = {
  title: "Gửi em, Bé BUBU CUTE cụa a 🎄🤍",
  paragraphs: [
    "Yêu em 100 xị hè",
    "chúc em luôn vui vẻ, hạnh phúc, xinh đẹp và ít phá ck nhiều xị hè.",
    "Cảm ơn em đã luôn bên cạnh a, yêu thương a, quan tâm anh nhèo hè",
    "Hy vọng em sẽ lun hạnh phúc, và sẽ luôn yêu a như a yêu em nhé.",
  ],
  signature: "Nguyễn Xuân Tuấn Kiệt — yêu em nhiều —",
  date: "3/1/2026",
};

type Stage = "roof" | "diving" | "inside" | "bloom" | "envelope" | "opened";

export default function ChristmasExperience({
  onBackToOldSlide,
}: {
  onBackToOldSlide?: () => void;
}) {
  const [stage, setStage] = useState<Stage>("roof");
  const [countdown, setCountdown] = useState(8);
  const snowCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const diveTimerRef = useRef<number | undefined>(undefined);

  const isOutside = stage === "roof" || stage === "diving";
  const isBloom = stage === "bloom" || stage === "envelope" || stage === "opened";

  // Hiệu ứng tuyết rơi ngoài trời (tự dừng khi vào nhà)
  useEffect(() => {
    const canvas = snowCanvasRef.current;
    if (!isOutside || !canvas) return;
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
  }, [isOutside]);

  // Đếm ngược 8 giây rồi hiện phong thư
  useEffect(() => {
    if (stage !== "bloom") return;
    const interval = window.setInterval(
      () => setCountdown((prev) => Math.max(0, prev - 1)),
      1000
    );
    const timeout = window.setTimeout(() => setStage("envelope"), 8000);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, [stage]);

  useEffect(() => () => window.clearTimeout(diveTimerRef.current), []);

  // Bước 1: Nhấn Ông già Noel -> nhảy vào ống khói -> vào nhà thả quà
  const handleSantaClick = () => {
    if (stage !== "roof") return;
    setStage("diving");
    diveTimerRef.current = window.setTimeout(() => setStage("inside"), 1050);
  };

  // Bước 2: Nhấn hộp quà -> bung biển hoa
  const handleGiftClick = () => {
    if (stage !== "inside") return;
    setCountdown(8);
    setStage("bloom");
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

        /* Cảnh 1: Ngoài nhà */
        .outside-scene {
          position: fixed;
          inset: 0;
          z-index: 10;
          background: url('/house-outside.png') center bottom / cover;
          transition: opacity 0.6s ease, transform 0.6s ease;
        }
        .outside-scene.hidden-stage { opacity: 0; transform: scale(1.08); pointer-events: none; }
        .xmas-snow { position: fixed; inset: 0; z-index: 12; pointer-events: none; }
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
        .xmas-santa-roof-btn:hover { transform: translateX(-80%) scale(1.06); }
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

        /* Cảnh 2: Trong nhà */
        .inside-scene {
          position: fixed;
          inset: 0;
          z-index: 30;
          background: url('/house-inside.png') center / cover;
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
          filter: drop-shadow(0 20px 30px rgba(0, 0, 0, 0.45));
          animation: giftDropFromSanta 1.1s cubic-bezier(0.34, 1.56, 0.64, 1) 0.55s both, giftWiggle 2.4s ease-in-out 1.8s infinite;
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

        /* Cảnh 3: Nền biển hoa */
        .flower-field-backdrop {
          position: fixed;
          inset: 0;
          z-index: 40;
          pointer-events: none;
          background: url('/flowers-bg.png') center / cover;
          opacity: 0;
          transform: scale(0.35);
          transition: opacity 2s cubic-bezier(0.16, 1, 0.3, 1), transform 2.4s cubic-bezier(0.16, 1, 0.3, 1);
          will-change: transform, opacity;
        }
        .flower-field-backdrop.active { opacity: 1; transform: scale(1); }

        /* Cảnh 4 & 5: Phong thư & lá thư */
        .letter-overlay {
          position: fixed;
          inset: 0;
          z-index: 60;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: rgba(255, 241, 242, 0.16);
        }
        .envelope-btn {
          background: transparent;
          border: none;
          cursor: pointer;
          transition: transform 0.28s ease;
          filter: drop-shadow(0 22px 45px rgba(74, 29, 44, 0.45));
          animation: letterFloatIn 0.85s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .envelope-btn:hover { transform: scale(1.06) rotate(-1deg); }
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
          box-shadow: 0 28px 70px rgba(45, 18, 28, 0.48), inset 0 0 0 6px rgba(255, 255, 255, 0.75);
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
        }
        .letter-date {
          font-size: 13px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #b57c85;
          margin-bottom: 10px;
          font-weight: 600;
        }
        .letter-title, .letter-body p, .letter-signature { font-family: 'Dancing Script', cursive; }
        .letter-title { font-size: 36px; font-weight: 700; color: #b84a62; margin: 0 0 20px; line-height: 1.25; }
        .letter-body p { font-size: 25px; line-height: 1.6; margin: 0 0 16px; color: #4a2f32; }
        .letter-signature { font-size: 28px; font-weight: 700; color: #a34056; text-align: right; margin-top: 26px; }
        @keyframes letterFloatIn {
          0% { transform: translateY(45px) scale(0.8); opacity: 0; }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }

        /* Nút điều hướng & đếm ngược */
        .xmas-back-btn, .xmas-countdown {
          position: fixed;
          top: 20px;
          z-index: 80;
          padding: 9px 18px;
          border-radius: 999px;
          border: 1px solid rgba(254, 205, 211, 0.5);
          background: rgba(15, 23, 42, 0.75);
          color: #ffe4e6;
          font-size: 14px;
          font-weight: 600;
          text-decoration: none;
        }
        .xmas-back-btn { left: 20px; cursor: pointer; }
        .xmas-countdown { right: 24px; }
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
      {isOutside && (
        <>
          <div className={`outside-scene ${stage === "diving" ? "hidden-stage" : ""}`} />
          <canvas ref={snowCanvasRef} className="xmas-snow" />
          <button
            onClick={handleSantaClick}
            disabled={stage !== "roof"}
            className={`xmas-santa-roof-btn ${stage === "diving" ? "santa-dive" : ""}`}
          >
            {stage === "roof" && <span className="xmas-pill">Nhấn vào Ông già Noel 🎅</span>}
            <img
              src="/santa.png"
              alt="Santa Claus"
              style={{ width: "170px", height: "215px", objectFit: "contain" }}
            />
          </button>
        </>
      )}

      {/* CẢNH 2: Trong nhà (vẫn giữ làm nền khi hoa bung) */}
      {!isOutside && (
        <div className="inside-scene">
          {stage === "inside" && (
            <>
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
            </>
          )}
        </div>
      )}

      {/* CẢNH 3: Biển hoa */}
      <div className={`flower-field-backdrop ${isBloom ? "active" : ""}`} />
      <BloomCanvas active={isBloom} />

      {/* CẢNH 4: Phong thư */}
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

      {/* CẢNH 5: Lá thư */}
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