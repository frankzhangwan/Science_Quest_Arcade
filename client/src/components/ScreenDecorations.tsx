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
  phase: number;
}

interface DecoConfig {
  emojis: string[];
  count: number;
  minSize: number;
  maxSize: number;
  speed: number;
  style: "drift" | "rain" | "glow" | "orbit";
  maxOpacity: number;
}

const DECORATION_CONFIGS: Record<string, DecoConfig> = {
  "deco-stars": { emojis: ["⭐", "✨"], count: 6, minSize: 10, maxSize: 16, speed: 0.12, style: "drift", maxOpacity: 0.3 },
  "deco-bubbles": { emojis: ["🫧"], count: 5, minSize: 10, maxSize: 18, speed: 0.15, style: "drift", maxOpacity: 0.25 },
  "deco-lightning": { emojis: ["⚡"], count: 4, minSize: 12, maxSize: 16, speed: 0.08, style: "glow", maxOpacity: 0.25 },
  "deco-fireworks": { emojis: ["✨", "💫"], count: 5, minSize: 12, maxSize: 18, speed: 0.1, style: "drift", maxOpacity: 0.3 },
  "deco-aurora": { emojis: ["💜", "💚", "💙"], count: 5, minSize: 10, maxSize: 14, speed: 0.06, style: "drift", maxOpacity: 0.2 },
  "deco-galaxy": { emojis: ["🪐", "⭐", "💫"], count: 5, minSize: 12, maxSize: 18, speed: 0.08, style: "orbit", maxOpacity: 0.25 },
  "deco-molecules": { emojis: ["⚛️", "🧪"], count: 4, minSize: 14, maxSize: 18, speed: 0.1, style: "drift", maxOpacity: 0.25 },
  "deco-dna-rain": { emojis: ["🧬"], count: 5, minSize: 12, maxSize: 16, speed: 0.2, style: "rain", maxOpacity: 0.2 },
  "deco-nebula": { emojis: ["🌌", "🔮"], count: 4, minSize: 14, maxSize: 20, speed: 0.05, style: "drift", maxOpacity: 0.2 },
  "reward-storm-crown": { emojis: ["👑", "⚡"], count: 4, minSize: 12, maxSize: 16, speed: 0.08, style: "glow", maxOpacity: 0.25 },
  "reward-circuit-aura": { emojis: ["⚡", "💡"], count: 4, minSize: 10, maxSize: 14, speed: 0.1, style: "glow", maxOpacity: 0.2 },
  "reward-gene-cloak": { emojis: ["🧬", "💚"], count: 4, minSize: 12, maxSize: 16, speed: 0.08, style: "drift", maxOpacity: 0.2 },
  "reward-gravity-wings": { emojis: ["🪶", "✨"], count: 4, minSize: 12, maxSize: 16, speed: 0.07, style: "orbit", maxOpacity: 0.25 },
  "reward-paradox-clock": { emojis: ["🕐", "⌛"], count: 3, minSize: 14, maxSize: 18, speed: 0.05, style: "orbit", maxOpacity: 0.2 },
};

function createParticle(id: number, config: DecoConfig, w: number, h: number): FloatingParticle {
  const emoji = config.emojis[Math.floor(Math.random() * config.emojis.length)];
  const size = config.minSize + Math.random() * (config.maxSize - config.minSize);
  const phase = Math.random() * Math.PI * 2;

  if (config.style === "rain") {
    return {
      id, emoji, size, phase,
      x: Math.random() * w,
      y: -20 - Math.random() * h * 0.5,
      vx: (Math.random() - 0.5) * 0.1,
      vy: config.speed + Math.random() * 0.1,
      opacity: 0,
      rotation: Math.random() * 30 - 15,
      rotationSpeed: (Math.random() - 0.5) * 0.5,
    };
  }

  if (config.style === "glow") {
    const side = Math.floor(Math.random() * 4);
    let x = 0, y = 0;
    if (side === 0) { x = 20 + Math.random() * 30; y = Math.random() * h; }
    else if (side === 1) { x = w - 20 - Math.random() * 30; y = Math.random() * h; }
    else if (side === 2) { x = Math.random() * w; y = 20 + Math.random() * 30; }
    else { x = Math.random() * w; y = h - 20 - Math.random() * 30; }
    return {
      id, emoji, size, x, y, phase,
      vx: 0, vy: 0,
      opacity: 0,
      rotation: 0,
      rotationSpeed: 0,
    };
  }

  if (config.style === "orbit") {
    return {
      id, emoji, size, phase,
      x: Math.random() * w,
      y: Math.random() * h,
      vx: Math.cos(phase) * config.speed,
      vy: Math.sin(phase) * config.speed,
      opacity: 0,
      rotation: 0,
      rotationSpeed: (Math.random() - 0.5) * 0.3,
    };
  }

  return {
    id, emoji, size, phase,
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * config.speed,
    vy: (Math.random() - 0.5) * config.speed,
    opacity: 0,
    rotation: 0,
    rotationSpeed: (Math.random() - 0.5) * 0.3,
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

    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min((now - lastTime) / 16.67, 3);
      lastTime = now;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const t = now * 0.001;

      setParticles(prev => prev.map(p => {
        let { x, y, vx, vy, rotation, rotationSpeed, phase } = p;
        x += vx * dt;
        y += vy * dt;
        rotation += rotationSpeed * dt;

        const breathe = Math.sin(t * 0.5 + phase) * 0.5 + 0.5;
        let opacity = breathe * config.maxOpacity;

        if (config.style === "rain") {
          if (y > h + 30) {
            return createParticle(p.id, config, w, h);
          }
        } else if (config.style === "glow") {
          opacity = (Math.sin(t * 0.8 + phase) * 0.5 + 0.5) * config.maxOpacity;
        } else if (config.style === "orbit") {
          const angle = t * 0.3 + phase;
          vx = Math.cos(angle) * config.speed;
          vy = Math.sin(angle) * config.speed;
        }

        if (config.style !== "glow") {
          if (x < -20) x = w + 10;
          if (x > w + 20) x = -10;
          if (y < -20) y = h + 10;
          if (y > h + 20) y = -10;
        }

        return { ...p, x, y, vx, vy, rotation, opacity };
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
            opacity: Math.max(0, p.opacity),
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
