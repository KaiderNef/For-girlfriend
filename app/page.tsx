"use client";
import { useState } from "react";
import ChristmasExperience from "@/components/ChristmasExperience";
// import SlideCuCuaBro from "@/components/...";

export default function Page() {
  const [mode, setMode] = useState<"christmas" | "dalat">("christmas");

  if (mode === "christmas") {
    return <ChristmasExperience onBackToOldSlide={() => setMode("dalat")} />;
  }

  return (
    <div className="relative h-screen w-screen">
      {/* Nút quay lại trang Noel ở slide cũ */}
      <button
        onClick={() => setMode("christmas")}
        className="fixed left-5 top-5 z-50 rounded-full bg-rose-500 px-4 py-2 text-sm text-white shadow"
      >
        🎄 Qua trang Noel
      </button>
      {/* <SlideCuCuaBro /> */}
    </div>
  );
}