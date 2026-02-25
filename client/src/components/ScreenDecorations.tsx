import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/hooks/use-auth";

interface FloatingParticle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  rotation: number;
  rotationSpeed: number;
  emoji: string;
}

interface DecoConfig {
  emojis: string[];
  count: number;
  minSize: number;
  maxSize: number;
  speed: number;
  style: "float" | "rain" | "edge" | "burst";
}

const DECORATION_CONFIGS: Record<string, DecoConfig> = {
  "deco-stars": { emojis: ["⭐", "✨", "🌟"], count: 12, minSize: 14, maxSize: 22, speed: 0.3, style: "float" },
  "deco-bubbles": { emojis: ["🫧", "🔵", "🟣", "🟢"], count: 10, minSize: 12, maxSize: 20, speed: 0.4, style: "float" },
  "deco-lightning": { emojis: ["⚡", "🔥", "💥"], count: 8, minSize: 14, maxSize: 20, speed: 0.6, style: "edge" },
  "deco-fireworks": { emojis: ["🎆", "🎇", "✨", "💫"], count: 6, minSize: 18, maxSize: 28, speed: 0.2, style: "burst" },
  "deco-aurora": { emojis: ["💜", "💚", "💙", "🩵"], count: 14, minSize: 10, maxSize: 18, speed: 0.15, style: "float" },
  "deco-galaxy": { emojis: ["🌌", "⭐", "💫", "🪐"], count: 10, minSize: 16, maxSize: 26, speed: 0.2, style: "float" },
  "deco-molecules": { emojis: ["⚛️", "🔬", "🧪"], count: 8, minSize: 16, maxSize: 24, speed: 0.25, style: "float" },
  "deco-dna-rain": { emojis: ["🧬", "🧬", "🧫"], count: 12, minSize: 14, maxSize: 20, speed: 0.5, style: "rain" },
  "deco-nebula": { emojis: ["🌌", "✨", "💜", "🔮"], count: 10, minSize: 14, maxSize: 22, speed: 0.1, style: "float" },
  "reward-storm-crown": { emojis: ["👑", "⚡", "💛"], count: 6, minSize: 14, maxSize: 20, speed: 0.3, style: "edge" },
  "reward-circuit-aura": { emojis: ["⚡", "🔋", "💡"], count: 8, minSize: 12, maxSize: 18, speed: 0.4, style: "edge" },
  "reward-gene-cloak": { emojis: ["🧬", "🧪", "💚"], count: 8, minSize: 14, maxSize: 20, speed: 0.2, style: "float" },
  "reward-gravity-wings": { emojis: ["🪶", "✨", "💫"], count: 8, minSize: 14, maxSize: 22, speed: 0.2, style: "float" },
  "reward-paradox-clock": { emojis: ["🕐", "⏰", "⌛", "⏳"], count: 6, minSize: 16, maxSize: 24, speed: 0.15, style: "float" },
};

function createParticle(id: number, config: DecoConfig, w: number, h: number): FloatingParticle {
  const emoji = config.emojis[Math.floor(Math.random() * config.emojis.length)];
  const size = config.minSize + Math.random() * (config.maxSize - config.minSize);

  if (config.style === "rain") {
    return {
      id, emoji, size,
      x: Math.random() * w,
      y: -20 - Math.random() * h,
      vx: (Math.random() - 0.5) * 0.3,
      vy: config.speed + Math.random() * 0.3,
      opacity: 0.3 + Math.random() * 0.4,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 2,
    };
  }

  if (config.style === "edge") {
    const side = Math.floor(Math.random() * 4);
    let x = 0, y = 0;
    if (side === 0) { x = Math.random() * 40; y = Math.random() * h; }
    else if (side === 1) { x = w - Math.random() * 40; y = Math.random() * h; }
    else if (side === 2) { x = Math.random() * w; y = Math.random() * 40; }
    else { x = Math.random() * w; y = h - Math.random() * 40; }
    return {
      id, emoji, size, x, y,
      vx: (Math.random() - 0.5) * config.speed,
      vy: (Math.random() - 0.5) * config.speed,
      opacity: 0.2 + Math.random() * 0.5,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 3,
    };
  }

  return {
    id, emoji, size,
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * config.speed,
    vy: (Math.random() - 0.5) * config.speed,
    opacity: 0.2 + Math.random() * 0.4,
    rotation: Math.random() * 360,
    rotationSpeed: (Math.random() - 0.5) * 1.5,
  };
}

export default function ScreenDecorations() {
  const { user } = useAuth();
  const [particles, setParticles] = useState<FloatingParticle[]>([]);
  const [disabled, setDisabled] = useState(() => localStorage.getItem("cosmetic-decorations") === "false");
  const animFrame = useRef<number>(0);
  const nextId = useRef(0);

  useEffect(() => {
    const handler = () => setDisabled(localStorage.getItem("cosmetic-decorations") === "false");
    window.addEventListener("cosmetic-settings-changed", handler);
    return () => window.removeEventListener("cosmetic-settings-changed", handler);
  }, []);

  const equippedCosmetics: Record<string, string> = (user as any)?.equippedCosmetics || {};
  const equippedDeco = equippedCosmetics["decoration"];
  const config = equippedDeco && !disabled && DECORATION_CONFIGS[equippedDeco] ? DECORATION_CONFIGS[equippedDeco] : null;

  useEffect(() => {
    if (!config) {
      setParticles([]);
      return;
    }

    const w = window.innerWidth;
    const h = window.innerHeight;
    const initial: FloatingParticle[] = [];
    for (let i = 0; i < config.count; i++) {
      initial.push(createParticle(nextId.current++, config, w, h));
    }
    setParticles(initial);
  }, [equippedDeco, disabled]);

  useEffect(() => {
    if (!config || particles.length === 0) return;

    const animate = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;

      setParticles(prev => prev.map(p => {
        let { x, y, vx, vy, rotation, rotationSpeed, opacity } = p;
        x += vx;
        y += vy;
        rotation += rotationSpeed;

        if (config.style === "rain") {
          if (y > h + 30) {
            return createParticle(p.id, config, w, h);
          }
        } else if (config.style === "edge") {
          if (x < -30 || x > w + 30 || y < -30 || y > h + 30) {
            return createParticle(p.id, config, w, h);
          }
          opacity = 0.15 + Math.abs(Math.sin(Date.now() * 0.001 + p.id)) * 0.4;
        } else {
          if (x < -30) x = w + 20;
          if (x > w + 30) x = -20;
          if (y < -30) y = h + 20;
          if (y > h + 30) y = -20;
          opacity = 0.15 + Math.abs(Math.sin(Date.now() * 0.0008 + p.id * 0.7)) * 0.35;
        }

        return { ...p, x, y, rotation, opacity };
      }));

      animFrame.current = requestAnimationFrame(animate);
    };

    animFrame.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animFrame.current);
  }, [config, particles.length > 0]);

  if (!config || particles.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[9998] overflow-hidden" aria-hidden="true">
      {particles.map(p => (
        <span
          key={p.id}
          style={{
            position: "fixed",
            left: p.x,
            top: p.y,
            fontSize: p.size,
            opacity: p.opacity,
            transform: `translate(-50%, -50%) rotate(${p.rotation}deg)`,
            pointerEvents: "none",
            willChange: "transform, opacity",
          }}
        >
          {p.emoji}
        </span>
      ))}
    </div>
  );
}
