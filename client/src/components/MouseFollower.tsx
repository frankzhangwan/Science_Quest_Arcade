import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/hooks/use-auth";

const FOLLOWER_CONFIGS: Record<string, { emoji: string; count: number; fadeTime: number; size: number }> = {
  "follower-atom": { emoji: "⚛️", count: 6, fadeTime: 600, size: 18 },
  "follower-rocket": { emoji: "🚀", count: 5, fadeTime: 800, size: 20 },
  "follower-sparkle": { emoji: "✨", count: 8, fadeTime: 500, size: 16 },
  "follower-comet": { emoji: "☄️", count: 7, fadeTime: 700, size: 22 },
  "follower-dna": { emoji: "🧬", count: 6, fadeTime: 650, size: 18 },
  "follower-lightning": { emoji: "⚡", count: 8, fadeTime: 400, size: 20 },
  "upgrade-star-trail": { emoji: "⭐", count: 8, fadeTime: 500, size: 16 },
  "upgrade-rainbow-trail": { emoji: "🌈", count: 6, fadeTime: 700, size: 22 },
  "follower-planet": { emoji: "🪐", count: 6, fadeTime: 700, size: 20 },
  "follower-electron": { emoji: "⚡", count: 7, fadeTime: 500, size: 16 },
  "reward-meltdown-flask": { emoji: "🧪", count: 5, fadeTime: 650, size: 18 },
  "reward-void-shadow": { emoji: "👻", count: 6, fadeTime: 800, size: 20 },
};

interface Particle {
  id: number;
  x: number;
  y: number;
  createdAt: number;
}

export default function MouseFollower() {
  const { user } = useAuth();
  const [particles, setParticles] = useState<Particle[]>([]);
  const [disabled, setDisabled] = useState(() => localStorage.getItem("cosmetic-followers") === "false");
  const nextId = useRef(0);
  const lastPos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handler = () => setDisabled(localStorage.getItem("cosmetic-followers") === "false");
    window.addEventListener("cosmetic-settings-changed", handler);
    return () => window.removeEventListener("cosmetic-settings-changed", handler);
  }, []);

  const equippedCosmetics: Record<string, string> = (user as any)?.equippedCosmetics || {};
  const equippedFollower = equippedCosmetics["follower"];
  const config = equippedFollower && !disabled && FOLLOWER_CONFIGS[equippedFollower] ? FOLLOWER_CONFIGS[equippedFollower] : null;

  useEffect(() => {
    if (!config) return;

    const handleMove = (e: MouseEvent) => {
      const dx = e.clientX - lastPos.current.x;
      const dy = e.clientY - lastPos.current.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 15) return;

      lastPos.current = { x: e.clientX, y: e.clientY };

      setParticles(prev => {
        const now = Date.now();
        const filtered = prev.filter(p => now - p.createdAt < config.fadeTime);
        if (filtered.length >= config.count) filtered.shift();
        return [...filtered, {
          id: nextId.current++,
          x: e.clientX + (Math.random() - 0.5) * 10,
          y: e.clientY + (Math.random() - 0.5) * 10,
          createdAt: now,
        }];
      });
    };

    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, [config]);

  useEffect(() => {
    if (!config || particles.length === 0) return;
    const timer = setInterval(() => {
      const now = Date.now();
      setParticles(prev => prev.filter(p => now - p.createdAt < config.fadeTime));
    }, 100);
    return () => clearInterval(timer);
  }, [config, particles.length]);

  if (!config || particles.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999]" aria-hidden="true">
      {particles.map(p => {
        const age = Date.now() - p.createdAt;
        const progress = age / config.fadeTime;
        const opacity = 1 - progress;
        const scale = 1 - progress * 0.5;
        return (
          <span
            key={p.id}
            style={{
              position: "fixed",
              left: p.x,
              top: p.y,
              fontSize: config.size,
              opacity: Math.max(0, opacity),
              transform: `translate(-50%, -50%) scale(${scale})`,
              transition: "opacity 0.1s ease-out",
              pointerEvents: "none",
            }}
          >
            {config.emoji}
          </span>
        );
      })}
    </div>
  );
}
