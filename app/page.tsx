"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { Show, UserButton, SignInButton, SignUpButton } from "@clerk/nextjs";
import { lessonData } from "./data/lessonData";

// ============================================================
// TYPES
// ============================================================
interface DraggableFood {
  id: number;
  emoji: string;
  x: number;
  y: number;
  startX: number;
  startY: number;
  dragging: boolean;
  fed: boolean;
}

type PetMood = "idle" | "happy" | "eating" | "sleeping";

// ============================================================
// CONSTANTS
// ============================================================
const FOOD_EMOJIS = ["🍬", "🍭", "🍪", "🧁", "🍩", "🍫", "🎂", "🍡"];

const TOTAL_LESSONS = {
  stepByStep: Object.values(lessonData.stepByStep).flat().length,
  songs: lessonData.songs.length,
  talkalongCards: lessonData.talkalongCards.total,
  playAlong: Object.values(lessonData.playAlong.saturday.sets).flat().length,
  letsPlay: Object.values(lessonData.letsPlay.sunday.sets).flat().length,
};

// ============================================================
// HELPERS
// ============================================================
const getJapanDay = () => {
  const now = new Date();
  const jp = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Tokyo" }));
  return jp.getDay();
};

const getJapanMidnight = () => {
  const now = new Date();
  const jp = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Tokyo" }));
  const midnight = new Date(jp);
  midnight.setHours(24, 0, 0, 0);
  return midnight.getTime() - jp.getTime();
};

const formatCountdown = (ms: number) => {
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

// ============================================================
// EGG ROBOT PET
// ============================================================
function EggPet({
  mood,
  petRef,
}: {
  mood: PetMood;
  petRef: React.RefObject<HTMLDivElement | null>;
}) {
  const isHappy = mood === "happy" || mood === "eating";
  const isSleeping = mood === "sleeping";

  return (
    <div
      ref={petRef}
      style={{
        position: "relative",
        width: 140,
        height: 160,
        margin: "0 auto",
        animation: isSleeping
          ? "petSleep 3s ease-in-out infinite"
          : isHappy
          ? "petBounce 0.4s ease-in-out infinite alternate"
          : "petIdle 2s ease-in-out infinite alternate",
      }}
    >
      <svg viewBox="0 0 140 160" width="140" height="160" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="70" cy="155" rx="30" ry="5" fill="rgba(0,0,0,0.08)" />
        <ellipse cx="70" cy="85" rx="48" ry="58" fill="#fff5f0" stroke="#ffb3a0" strokeWidth="3" />
        <ellipse cx="70" cy="95" rx="28" ry="32" fill="#ffe8e0" />

        {/* Arms */}
        <g style={{ transformOrigin: "30px 80px", animation: isHappy ? "armWaveL 0.4s ease-in-out infinite alternate" : "armIdleL 2s ease-in-out infinite alternate" }}>
          <rect x="10" y="75" width="20" height="10" rx="5" fill="#ffb3a0" stroke="#ff8870" strokeWidth="2" />
          <circle cx="10" cy="80" r="6" fill="#ffb3a0" stroke="#ff8870" strokeWidth="2" />
        </g>
        <g style={{ transformOrigin: "110px 80px", animation: isHappy ? "armWaveR 0.4s ease-in-out infinite alternate" : "armIdleR 2s ease-in-out infinite alternate" }}>
          <rect x="110" y="75" width="20" height="10" rx="5" fill="#ffb3a0" stroke="#ff8870" strokeWidth="2" />
          <circle cx="130" cy="80" r="6" fill="#ffb3a0" stroke="#ff8870" strokeWidth="2" />
        </g>

        {/* Legs */}
        <g style={{ transformOrigin: "52px 138px", animation: isHappy ? "legBounceL 0.4s ease-in-out infinite alternate" : "none" }}>
          <rect x="44" y="132" width="16" height="18" rx="8" fill="#ffb3a0" stroke="#ff8870" strokeWidth="2" />
        </g>
        <g style={{ transformOrigin: "88px 138px", animation: isHappy ? "legBounceR 0.4s ease-in-out infinite alternate" : "none" }}>
          <rect x="80" y="132" width="16" height="18" rx="8" fill="#ffb3a0" stroke="#ff8870" strokeWidth="2" />
        </g>

        {/* Antenna */}
        <line x1="70" y1="27" x2="70" y2="10" stroke="#ff8870" strokeWidth="3" strokeLinecap="round" />
        <circle cx="70" cy="8" r="5" fill="#ff6b6b" />
        <circle cx="70" cy="8" r="2" fill="#fff" style={{ animation: "antennaBlink 1.5s ease-in-out infinite" }} />

        {/* Eyes */}
        {isSleeping ? (
          <>
            <path d="M 52 72 Q 58 78 64 72" stroke="#555" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M 76 72 Q 82 78 88 72" stroke="#555" strokeWidth="3" fill="none" strokeLinecap="round" />
            <text x="95" y="50" fontSize="12" fill="#aab" fontWeight="bold" style={{ animation: "floatZ 2s ease-in-out infinite" }}>z</text>
            <text x="102" y="38" fontSize="16" fill="#aab" fontWeight="bold" style={{ animation: "floatZ 2s ease-in-out infinite 0.3s" }}>z</text>
            <text x="110" y="24" fontSize="20" fill="#aab" fontWeight="bold" style={{ animation: "floatZ 2s ease-in-out infinite 0.6s" }}>Z</text>
          </>
        ) : isHappy ? (
          <>
            <path d="M 50 68 Q 58 58 66 68" stroke="#333" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M 74 68 Q 82 58 90 68" stroke="#333" strokeWidth="3" fill="none" strokeLinecap="round" />
            <ellipse cx="52" cy="78" rx="8" ry="5" fill="#ffb3b3" opacity="0.6" />
            <ellipse cx="88" cy="78" rx="8" ry="5" fill="#ffb3b3" opacity="0.6" />
            <path d="M 58 90 Q 70 102 82 90" stroke="#ff6b6b" strokeWidth="3" fill="#ffb3a0" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="58" cy="70" r="10" fill="white" stroke="#ddd" strokeWidth="1" />
            <circle cx="82" cy="70" r="10" fill="white" stroke="#ddd" strokeWidth="1" />
            <circle cx="60" cy="70" r="5" fill="#333" />
            <circle cx="84" cy="70" r="5" fill="#333" />
            <circle cx="62" cy="68" r="2" fill="white" />
            <circle cx="86" cy="68" r="2" fill="white" />
            <path d="M 60 90 Q 70 96 80 90" stroke="#ff8870" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </>
        )}
        <circle cx="38" cy="90" r="4" fill="#ffcc88" stroke="#ffaa44" strokeWidth="1.5" />
        <circle cx="102" cy="90" r="4" fill="#ffcc88" stroke="#ffaa44" strokeWidth="1.5" />
      </svg>

      <style>{`
        @keyframes petIdle {
          0% { transform: translateY(0px) rotate(-1deg); }
          100% { transform: translateY(-6px) rotate(1deg); }
        }
        @keyframes petBounce {
          0% { transform: translateY(0px) scale(1,1); }
          100% { transform: translateY(-14px) scale(1.05,0.95); }
        }
        @keyframes petSleep {
          0% { transform: translateY(0px) rotate(-2deg); }
          50% { transform: translateY(3px) rotate(2deg); }
          100% { transform: translateY(0px) rotate(-2deg); }
        }
        @keyframes armWaveL { 0% { transform: rotate(-30deg); } 100% { transform: rotate(30deg); } }
        @keyframes armWaveR { 0% { transform: rotate(30deg); } 100% { transform: rotate(-30deg); } }
        @keyframes armIdleL { 0% { transform: rotate(-5deg); } 100% { transform: rotate(5deg); } }
        @keyframes armIdleR { 0% { transform: rotate(5deg); } 100% { transform: rotate(-5deg); } }
        @keyframes legBounceL { 0% { transform: rotate(-10deg); } 100% { transform: rotate(10deg); } }
        @keyframes legBounceR { 0% { transform: rotate(10deg); } 100% { transform: rotate(-10deg); } }
        @keyframes antennaBlink { 0%,100% { opacity:1; } 50% { opacity:0.2; } }
        @keyframes floatZ {
          0% { opacity:0; transform:translateY(0); }
          30% { opacity:1; }
          100% { opacity:0; transform:translateY(-20px); }
        }
      `}</style>
    </div>
  );
}

// ============================================================
// MAIN
// ============================================================
export default function Home() {
  const today = getJapanDay();
  const isWeekend = today === 6 || today === 0;

  const [stars, setStars] = useState(0);
  const [cardIndex, setCardIndex] = useState(1);
  const [dailyDone, setDailyDone] = useState<Record<string, boolean>>({});
  const [weeklyDone, setWeeklyDone] = useState(false);
  const [petMood, setPetMood] = useState<PetMood>("idle");
  const [allDone, setAllDone] = useState(false);
  const [countdown, setCountdown] = useState(getJapanMidnight());
  const [food, setFood] = useState<DraggableFood | null>(null);

  const petRef = useRef<HTMLDivElement>(null);
  const moodTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const foodIdCounter = useRef(0);

  // ---- mood helper ----
  const setMoodTemp = useCallback((mood: PetMood, ms = 2000) => {
    setPetMood(mood);
    if (moodTimer.current) clearTimeout(moodTimer.current);
    moodTimer.current = setTimeout(() => {
      setPetMood("idle");
    }, ms);
  }, []);

  // ---- countdown ----
  useEffect(() => {
    if (!allDone) return;
    const id = setInterval(() => {
      const ms = getJapanMidnight();
      setCountdown(ms);
      if (ms <= 0) {
        setAllDone(false);
        setDailyDone({});
        setWeeklyDone(false);
        setFood(null);
        setPetMood("idle");
      }
    }, 1000);
    return () => clearInterval(id);
  }, [allDone]);

  // ---- spawn food ----
  const spawnFood = useCallback(() => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.75;
    setFood({
      id: ++foodIdCounter.current,
      emoji: FOOD_EMOJIS[Math.floor(Math.random() * FOOD_EMOJIS.length)],
      x: cx,
      y: cy,
      startX: cx,
      startY: cy,
      dragging: false,
      fed: false,
    });
  }, []);

  // ---- chime ----
  const playChime = useCallback(() => {
    try {
      const ctx = new AudioContext();
      [523, 659, 784, 1047].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.25, ctx.currentTime + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.12 + 0.3);
        osc.start(ctx.currentTime + i * 0.12);
        osc.stop(ctx.currentTime + i * 0.12 + 0.3);
      });
    } catch {}
  }, []);

  // ---- drag ----
  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!food || food.fed) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      setFood((prev) =>
        prev ? { ...prev, dragging: true, x: e.clientX, y: e.clientY } : prev
      );

      const onMove = (ev: PointerEvent) => {
        setFood((prev) =>
          prev && prev.dragging ? { ...prev, x: ev.clientX, y: ev.clientY } : prev
        );
      };

      const onUp = (ev: PointerEvent) => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);

        if (petRef.current) {
          const rect = petRef.current.getBoundingClientRect();
          const hit =
            ev.clientX >= rect.left - 20 &&
            ev.clientX <= rect.right + 20 &&
            ev.clientY >= rect.top - 20 &&
            ev.clientY <= rect.bottom + 20;

          if (hit) {
            setFood((prev) => (prev ? { ...prev, fed: true, dragging: false } : prev));
            setStars((p) => p + 2);
            setMoodTemp("eating", 2500);
            playChime();
            setTimeout(() => setFood(null), 400);
            return;
          }
        }

        setFood((prev) =>
          prev ? { ...prev, dragging: false, x: prev.startX, y: prev.startY } : prev
        );
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    },
    [food, setMoodTemp, playChime]
  );

  // ---- task toggles ----
  const toggleDaily = (key: string) => {
    setDailyDone((prev) => {
      if (prev[key]) return { ...prev, [key]: false };
      setMoodTemp("happy", 1500);
      if (!food) spawnFood();
      return { ...prev, [key]: true };
    });
  };

  const toggleWeekly = () => {
    setWeeklyDone((prev) => {
      if (!prev) {
        setMoodTemp("happy", 1500);
        if (!food) spawnFood();
      }
      return !prev;
    });
  };

  const handleComplete = () => {
    const total = dailyTasks.length + (weeklyTask ? 1 : 0);
    const done = Object.values(dailyDone).filter(Boolean).length + (weeklyDone ? 1 : 0);
    if (done < total) return;
    setStars((p) => p + 10);
    setCardIndex((p) => (p >= 510 ? 1 : p + 1));
    setAllDone(true);
    setPetMood("sleeping");
    setCountdown(getJapanMidnight());
    setFood(null);
  };

  // ---- task definitions ----
  const dailyTasks = [
    { key: "step", icon: "📘", label: "Step By Step", detail: lessonData.stepByStep[1][0], current: 1, total: lessonData.stepByStep[1].length },
    { key: "song", icon: "🎵", label: "Song", detail: lessonData.songs[0], current: 1, total: lessonData.songs.length },
    { key: "card", icon: "🃏", label: "Talkalong Card", detail: `Card ${cardIndex}`, current: cardIndex, total: lessonData.talkalongCards.total },
  ];

  const weeklyTask = isWeekend
    ? {
        type: today === 6 ? "Play Along" : "Let's Play",
        unit: today === 6 ? lessonData.playAlong.saturday.sets[1][0] : lessonData.letsPlay.sunday.sets[1][0],
        current: 1,
        total: today === 6 ? TOTAL_LESSONS.playAlong : TOTAL_LESSONS.letsPlay,
      }
    : null;

  const totalTasks = dailyTasks.length + (weeklyTask ? 1 : 0);
  const doneTasks = Object.values(dailyDone).filter(Boolean).length + (weeklyDone ? 1 : 0);
  const totalProgress = Math.round((doneTasks / totalTasks) * 100);

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <>
      <Show when="signed-out">
        <main style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(160deg, #ffecd2 0%, #fcb69f 50%, #ffd6e0 100%)",
          fontFamily: "'Nunito', sans-serif",
        }}>
          <div style={{
            background: "rgba(255,255,255,0.9)",
            backdropFilter: "blur(12px)",
            borderRadius: 40,
            boxShadow: "0 20px 60px rgba(255,100,100,0.15), 0 4px 20px rgba(0,0,0,0.08)",
            padding: "48px 40px",
            maxWidth: 380,
            width: "100%",
            textAlign: "center",
          }}>
            <h1 style={{ fontSize: 28, fontWeight: 900, color: "#ff6b6b", marginBottom: 8 }}>
              🌟 Ami&apos;s English
            </h1>
            <p style={{ color: "#ffaa80", fontSize: 13, marginBottom: 36 }}>毎日コツコツ！</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <SignInButton mode="modal">
                <button style={{
                  background: "linear-gradient(135deg,#ff6b6b,#ff8e53)",
                  color: "white",
                  border: "none",
                  borderRadius: 99,
                  padding: "14px 32px",
                  fontWeight: 900,
                  fontSize: 15,
                  cursor: "pointer",
                  boxShadow: "0 8px 24px rgba(255,107,107,0.4)",
                }}>
                  ログイン
                </button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button style={{
                  background: "linear-gradient(135deg,#fcb69f,#ffecd2)",
                  color: "#ff6b6b",
                  border: "2px solid #ffb3a0",
                  borderRadius: 99,
                  padding: "14px 32px",
                  fontWeight: 900,
                  fontSize: 15,
                  cursor: "pointer",
                }}>
                  新規登録
                </button>
              </SignUpButton>
            </div>
          </div>
        </main>
      </Show>

      <Show when="signed-in">
      {/* Draggable food */}
      {food && !food.fed && (
        <>
          <div
            onPointerDown={handlePointerDown}
            style={{
              position: "fixed",
              left: food.x - 28,
              top: food.y - 28,
              fontSize: 50,
              cursor: food.dragging ? "grabbing" : "grab",
              userSelect: "none",
              touchAction: "none",
              zIndex: 200,
              filter: food.dragging
                ? "drop-shadow(0 10px 20px rgba(0,0,0,0.3))"
                : "drop-shadow(0 3px 6px rgba(0,0,0,0.15))",
              transform: food.dragging ? "scale(1.25) rotate(-10deg)" : "scale(1)",
              transition: food.dragging
                ? "filter 0.1s"
                : "left 0.35s cubic-bezier(.34,1.56,.64,1), top 0.35s cubic-bezier(.34,1.56,.64,1), transform 0.2s",
              animation: food.dragging ? "none" : "foodBob 1.8s ease-in-out infinite alternate",
            }}
          >
            {food.emoji}
          </div>
          {!food.dragging && (
            <div style={{
              position: "fixed",
              left: food.x - 70,
              top: food.y + 34,
              width: 140,
              textAlign: "center",
              fontSize: 11,
              fontWeight: 700,
              color: "#fff",
              background: "rgba(0,0,0,0.5)",
              borderRadius: 99,
              padding: "3px 10px",
              zIndex: 199,
              pointerEvents: "none",
              transition: "left 0.35s, top 0.35s",
            }}>
              ドラッグして食べさせて！
            </div>
          )}
        </>
      )}

      <style>{`
        @keyframes foodBob {
          0% { transform: translateY(0px) rotate(-5deg); }
          100% { transform: translateY(-10px) rotate(5deg); }
        }
      `}</style>

      <header style={{
        position: "fixed",
        top: 0,
        right: 0,
        padding: "12px 20px",
        zIndex: 300,
        display: "flex",
        justifyContent: "flex-end",
      }}>
        <UserButton />
      </header>

      <main style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(160deg, #ffecd2 0%, #fcb69f 50%, #ffd6e0 100%)",
        padding: 24,
        fontFamily: "'Nunito', sans-serif",
      }}>
        <div style={{
          background: "rgba(255,255,255,0.9)",
          backdropFilter: "blur(12px)",
          borderRadius: 40,
          boxShadow: "0 20px 60px rgba(255,100,100,0.15), 0 4px 20px rgba(0,0,0,0.08)",
          padding: "32px 28px",
          maxWidth: 420,
          width: "100%",
        }}>
          <h1 style={{ textAlign: "center", fontSize: 26, fontWeight: 900, color: "#ff6b6b", marginBottom: 4 }}>
            🌟 Ami&apos;s English
          </h1>
          <p style={{ textAlign: "center", color: "#ffaa80", fontSize: 12, marginBottom: 16 }}>毎日コツコツ！</p>

          <div style={{ background: "linear-gradient(135deg,#fff3cd,#ffe08a)", borderRadius: 20, padding: "10px 16px", textAlign: "center", fontWeight: 800, fontSize: 18, marginBottom: 16, color: "#c8860a" }}>
            ⭐ {stars} Stars
          </div>

          <div style={{ marginBottom: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 700, color: "#888", marginBottom: 6 }}>
              <span>📊 今日の進捗</span>
              <span style={{ color: totalProgress === 100 ? "#4caf50" : "#ff6b6b" }}>
                {doneTasks} / {totalTasks} ({totalProgress}%)
              </span>
            </div>
            <div style={{ background: "#f0f0f0", borderRadius: 99, height: 14, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${totalProgress}%`, background: "linear-gradient(90deg,#ff6b6b,#ffaa80)", borderRadius: 99, transition: "width 0.5s ease" }} />
            </div>
          </div>

          <div style={{ marginBottom: 8 }}>
            <EggPet mood={allDone ? "sleeping" : petMood} petRef={petRef} />
          </div>

          {allDone && (
            <div style={{ textAlign: "center", background: "linear-gradient(135deg,#e8f4fd,#d0eaff)", borderRadius: 20, padding: "14px 20px", marginBottom: 20 }}>
              <div style={{ fontSize: 13, color: "#5b8db8", fontWeight: 700, marginBottom: 4 }}>😴 お疲れ様！次は...</div>
              <div style={{ fontSize: 32, fontWeight: 900, color: "#2c6ea0", fontVariantNumeric: "tabular-nums", letterSpacing: 2 }}>
                {formatCountdown(countdown)}
              </div>
              <div style={{ fontSize: 11, color: "#7aabce", marginTop: 4 }}>後にリセットされます</div>
            </div>
          )}

          {!allDone && (
            <div style={{ marginBottom: 16 }}>
              <h2 style={{ fontWeight: 800, fontSize: 13, color: "#888", marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 }}>🌙 Daily Tasks</h2>
              {dailyTasks.map((task) => (
                <div
                  key={task.key}
                  onClick={() => toggleDaily(task.key)}
                  style={{
                    background: dailyDone[task.key] ? "linear-gradient(135deg,#d4ffd4,#b8ffb8)" : "linear-gradient(135deg,#fff0f8,#ffe4f0)",
                    borderRadius: 18, padding: "12px 16px", marginBottom: 10, cursor: "pointer",
                    border: dailyDone[task.key] ? "2px solid #88ee88" : "2px solid #ffccdd",
                    transition: "all 0.2s", opacity: dailyDone[task.key] ? 0.7 : 1,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: "#444", textDecoration: dailyDone[task.key] ? "line-through" : "none" }}>
                      {task.icon} {task.label}
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 700, background: "rgba(255,107,107,0.12)", color: "#ff6b6b", borderRadius: 99, padding: "2px 8px" }}>
                      {task.current} / {task.total}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: "#999", marginTop: 3 }}>{task.detail}</div>
                </div>
              ))}
            </div>
          )}

          {weeklyTask && !allDone && (
            <div style={{ marginBottom: 16 }}>
              <h2 style={{ fontWeight: 800, fontSize: 13, color: "#888", marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 }}>🎮 Weekly Task</h2>
              <div
                onClick={toggleWeekly}
                style={{
                  background: weeklyDone ? "linear-gradient(135deg,#d4ffd4,#b8ffb8)" : "linear-gradient(135deg,#f0f0ff,#e4e0ff)",
                  borderRadius: 18, padding: "12px 16px", cursor: "pointer",
                  border: weeklyDone ? "2px solid #88ee88" : "2px solid #ccbbff",
                  transition: "all 0.2s", opacity: weeklyDone ? 0.7 : 1,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 14, fontWeight: 700, color: "#444", textDecoration: weeklyDone ? "line-through" : "none" }}>
                    {weeklyTask.type}
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 700, background: "rgba(100,80,200,0.12)", color: "#8866dd", borderRadius: 99, padding: "2px 8px" }}>
                    {weeklyTask.current} / {weeklyTask.total}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: "#999", marginTop: 3 }}>{weeklyTask.unit}</div>
              </div>
            </div>
          )}

          {!allDone && (
            <button
              onClick={handleComplete}
              style={{
                width: "100%",
                background: doneTasks === totalTasks ? "linear-gradient(135deg,#ff6b6b,#ff8e53)" : "#e0e0e0",
                color: doneTasks === totalTasks ? "white" : "#aaa",
                border: "none", borderRadius: 99, padding: 16,
                fontWeight: 900, fontSize: 16,
                cursor: doneTasks === totalTasks ? "pointer" : "not-allowed",
                transition: "all 0.3s",
                boxShadow: doneTasks === totalTasks ? "0 8px 24px rgba(255,107,107,0.4)" : "none",
              }}
            >
              ⭐ Complete Day!
            </button>
          )}
        </div>
      </main>
      </Show>
    </>
  );
}
