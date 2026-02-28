import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/hooks/use-auth";

const FOLLOWER_CONFIGS: Record<string, { emoji: string; count: number; fadeTime: number; size: number }> = {
  "follower-atom": { emoji: "⚛️", count: 6, fadeTime: 600, size: 18 },
  "follower-rocket": { emoji: "🚀", count: 5, fadeTime: 800, size: 20 },
  "follower-sparkle": { emoji: "✨", count: 8, fadeTime: 500, size: 16 },
  "follower-comet": { emoji: "☄️", count: 7, fadeTime: 700, size: 22 },
  "follower-dna": { emoji: "🧬", count: 6, fadeTime: 650, size: 18 },
  "follower-lightning": { emoji: "⚡", count: 8, fadeTime: 400, size: 20 },
  "follower-planet": { emoji: "🪐", count: 6, fadeTime: 700, size: 20 },
  "follower-electron": { emoji: "⚡", count: 7, fadeTime: 500, size: 16 },
  "reward-meltdown-flask": { emoji: "🧪", count: 5, fadeTime: 650, size: 18 },
  "reward-void-shadow": { emoji: "👻", count: 6, fadeTime: 800, size: 20 },
  "reward-gravity-follower": { emoji: "🌀", count: 6, fadeTime: 600, size: 18 },
  "reward-architect-blueprint": { emoji: "📐", count: 5, fadeTime: 700, size: 18 },
  "reward-nano-companion": { emoji: "🔬", count: 7, fadeTime: 500, size: 16 },
  "reward-clan-warrior": { emoji: "🛡️", count: 5, fadeTime: 650, size: 18 },
};

const UPGRADE_TRAIL_CONFIGS: Record<string, { emoji: string; count: number; fadeTime: number; size: number }> = {
  "upgrade-star-trail": { emoji: "\u2B50", count: 5, fadeTime: 700, size: 14 },
  "upgrade-rainbow-trail": { emoji: "\uD83C\uDF08", count: 4, fadeTime: 800, size: 16 },
};

interface Particle {
  id: number;
  x: number;
  y: number;
  createdAt: number;
  layer: "follower" | "upgrade";
  emoji: string;
  fadeTime: number;
  size: number;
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
  const inventory: string[] = (user as any)?.inventory || [];
  const equippedFollower = equippedCosmetics["follower"];
  const followerConfig = equippedFollower && !disabled && FOLLOWER_CONFIGS[equippedFollower] ? FOLLOWER_CONFIGS[equippedFollower] : null;

  const upgradeTrails = !disabled ? Object.entries(UPGRADE_TRAIL_CONFIGS).filter(([id]) => inventory.includes(id)) : [];

  const hasAnything = followerConfig || upgradeTrails.length > 0;

  useEffect(() => {
    if (!hasAnything) return;

    const handleMove = (e: MouseEvent) => {
      const dx = e.clientX - lastPos.current.x;
      const dy = e.clientY - lastPos.current.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 15) return;

      lastPos.current = { x: e.clientX, y: e.clientY };

      setParticles(prev => {
        const now = Date.now();
        const newParticles: Particle[] = [];

        if (followerConfig) {
          newParticles.push({
            id: nextId.current++,
            x: e.clientX + (Math.random() - 0.5) * 10,
            y: e.clientY + (Math.random() - 0.5) * 10,
            createdAt: now,
            layer: "follower",
            emoji: followerConfig.emoji,
            fadeTime: followerConfig.fadeTime,
            size: followerConfig.size,
          });
        }

        for (const [, cfg] of upgradeTrails) {
          newParticles.push({
            id: nextId.current++,
            x: e.clientX + (Math.random() - 0.5) * 20,
            y: e.clientY + (Math.random() - 0.5) * 20,
            createdAt: now,
            layer: "upgrade",
            emoji: cfg.emoji,
            fadeTime: cfg.fadeTime,
            size: cfg.size,
          });
        }

        const filtered = prev.filter(p => now - p.createdAt < p.fadeTime);
        const maxCount = (followerConfig ? followerConfig.count : 0) + upgradeTrails.reduce((s, [, c]) => s + c.count, 0);
        while (filtered.length + newParticles.length > maxCount && filtered.length > 0) filtered.shift();
        return [...filtered, ...newParticles];
      });
    };

    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, [followerConfig, upgradeTrails.length, hasAnything]);

  useEffect(() => {
    if (!hasAnything || particles.length === 0) return;
    const timer = setInterval(() => {
      const now = Date.now();
      setParticles(prev => prev.filter(p => now - p.createdAt < p.fadeTime));
    }, 100);
    return () => clearInterval(timer);
  }, [hasAnything, particles.length]);

  if (!hasAnything || particles.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999]" aria-hidden="true">
      {particles.map(p => {
        const age = Date.now() - p.createdAt;
        const progress = age / p.fadeTime;
        const opacity = 1 - progress;
        const scale = 1 - progress * 0.5;
        return (
          <span
            key={p.id}
            style={{
              position: "fixed",
              left: p.x,
              top: p.y,
              fontSize: p.size,
              opacity: Math.max(0, opacity),
              transform: `translate(-50%, -50%) scale(${scale})`,
              transition: "opacity 0.1s ease-out",
              pointerEvents: "none",
            }}
          >
            {p.emoji}
          </span>
        );
      })}
    </div>
  );
}
