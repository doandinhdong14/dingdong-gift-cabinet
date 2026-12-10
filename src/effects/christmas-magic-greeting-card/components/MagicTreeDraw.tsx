import React, { useEffect, useRef } from 'react';

interface MagicTreeDrawProps {
  goldColor: string;
  drawProgress: number; // 0..1
  isPaused: boolean;
}

interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
}

// Graceful symmetric 3-tiered pine silhouette with bottom scroll curve
const TREE_PATH_D =
  'M 160 44 ' +
  'C 148 66, 132 82, 118 92 Q 132 96, 138 94 ' +
  'C 120 118, 96 140, 78 152 Q 98 158, 108 155 ' +
  'C 88 184, 60 210, 40 226 Q 78 238, 134 234 ' +
  'C 147 233, 148 256, 160 256 C 172 256, 173 233, 186 234 ' +
  'Q 242 238, 280 226 C 260 210, 232 184, 212 155 Q 222 158, 242 152 ' +
  'C 224 140, 200 118, 182 94 Q 188 96, 202 92 ' +
  'C 188 82, 172 66, 160 44';

// Inner delicate garland & fairy-light positions revealed as the tree draws
const FAIRY_LIGHTS = [
  { x: 160, y: 66, r: 2.6, color: '#fffbeb', threshold: 0.1, delay: '0s' },
  { x: 138, y: 86, r: 2.3, color: '#fde047', threshold: 0.14, delay: '0.4s' },
  { x: 182, y: 86, r: 2.3, color: '#fde047', threshold: 0.85, delay: '0.9s' },
  { x: 152, y: 108, r: 2.8, color: '#fecdd3', threshold: 0.25, delay: '0.2s' },
  { x: 118, y: 128, r: 2.4, color: '#fde047', threshold: 0.24, delay: '1.1s' },
  { x: 178, y: 124, r: 2.5, color: '#fffbeb', threshold: 0.78, delay: '0.6s' },
  { x: 96, y: 148, r: 2.7, color: '#bae6fd', threshold: 0.28, delay: '1.4s' },
  { x: 145, y: 152, r: 2.9, color: '#fde047', threshold: 0.45, delay: '0.3s' },
  { x: 204, y: 144, r: 2.5, color: '#fecdd3', threshold: 0.72, delay: '0.8s' },
  { x: 224, y: 150, r: 2.4, color: '#fde047', threshold: 0.7, delay: '1.6s' },
  { x: 116, y: 182, r: 2.8, color: '#fffbeb', threshold: 0.4, delay: '0.5s' },
  { x: 168, y: 186, r: 3.0, color: '#fde047', threshold: 0.55, delay: '1.2s' },
  { x: 206, y: 186, r: 2.6, color: '#bae6fd', threshold: 0.65, delay: '0.1s' },
  { x: 74, y: 214, r: 2.7, color: '#fde047', threshold: 0.42, delay: '1.0s' },
  { x: 136, y: 214, r: 2.6, color: '#fecdd3', threshold: 0.48, delay: '1.5s' },
  { x: 194, y: 216, r: 2.8, color: '#fffbeb', threshold: 0.58, delay: '0.7s' },
  { x: 248, y: 214, r: 2.7, color: '#fde047', threshold: 0.62, delay: '1.3s' },
];

const SPARK_COLORS = ['#fde047', '#ffffff', '#bae6fd', '#fda4af', '#fef08a'];

export const MagicTreeDraw: React.FC<MagicTreeDrawProps> = ({
  goldColor,
  drawProgress,
  isPaused,
}) => {
  const pathRef = useRef<SVGPathElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<SparkleParticle[]>([]);
  const totalLenRef = useRef<number>(920);
  const prevProgressRef = useRef<number>(0);
  const ambientTimerRef = useRef<number>(0);

  useEffect(() => {
    if (pathRef.current && typeof pathRef.current.getTotalLength === 'function') {
      totalLenRef.current = pathRef.current.getTotalLength();
    }
  }, []);

  // Animate wand comet head, sparkle trail, and gentle ambient golden embers after draw completes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId: number | null = null;
    let lastTime = performance.now();

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (isPaused) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Ambient gentle rising golden embers once tree is mostly drawn
      if (drawProgress >= 0.85) {
        ambientTimerRef.current += dt;
        if (ambientTimerRef.current >= 0.16 && particlesRef.current.length < 48) {
          ambientTimerRef.current = 0;
          const yRand = 60 + Math.random() * 170;
          const halfSpan = ((yRand - 44) / 190) * 95 + 10;
          const xRand = 160 + (Math.random() * 2 - 1) * halfSpan;
          particlesRef.current.push({
            x: xRand,
            y: yRand,
            vx: (Math.random() - 0.5) * 14,
            vy: -14 - Math.random() * 20,
            life: 0,
            maxLife: 1.1 + Math.random() * 0.9,
            size: 1.4 + Math.random() * 1.8,
            color: Math.random() > 0.35 ? '#fef08a' : '#ffffff',
            gravity: -4,
          });
        }
      }

      // Update & draw particles
      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          list.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.gravity * dt;

        const norm = p.life / p.maxLife;
        const alpha = norm < 0.2 ? norm / 0.2 : 1 - (norm - 0.2) / 0.8;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 9;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.4, p.size * (1 - norm * 0.45)), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw glowing blue-gold comet head while actively drawing
      if (drawProgress > 0.01 && drawProgress < 0.995 && pathRef.current) {
        try {
          const pt = pathRef.current.getPointAtLength(drawProgress * totalLenRef.current);
          const grad = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, 20);
          grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
          grad.addColorStop(0.28, 'rgba(96, 165, 250, 0.9)');
          grad.addColorStop(0.65, 'rgba(253, 224, 71, 0.5)');
          grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 20, 0, Math.PI * 2);
          ctx.fill();
        } catch {
          // ignore jsdom SVG path fallback
        }
      }
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [drawProgress, isPaused]);

  // Spawn burst of particles as drawProgress advances
  useEffect(() => {
    if (drawProgress <= 0 || drawProgress >= 1) {
      prevProgressRef.current = drawProgress;
      return;
    }
    if (Math.abs(drawProgress - prevProgressRef.current) > 0.002 && pathRef.current) {
      prevProgressRef.current = drawProgress;
      try {
        const pt = pathRef.current.getPointAtLength(drawProgress * totalLenRef.current);
        for (let i = 0; i < 4; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 16 + Math.random() * 48;
          particlesRef.current.push({
            x: pt.x,
            y: pt.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 12,
            life: 0,
            maxLife: 0.6 + Math.random() * 0.5,
            size: 1.7 + Math.random() * 2.2,
            color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
            gravity: 18,
          });
        }
      } catch {
        // ignore jsdom
      }
    }
  }, [drawProgress]);

  const totalLen = totalLenRef.current;
  const dashOffset = totalLen * (1 - Math.min(1, Math.max(0, drawProgress)));
  const starScale = drawProgress > 0.02 ? Math.min(1, drawProgress * 8) : 0;
  const treeComplete = drawProgress >= 0.98;

  return (
    <div className={`cm16-tree-stage ${treeComplete ? 'is-complete' : ''}`}>
      <div
        className="cm16-tree-aura"
        style={{
          opacity: Math.min(1, Math.max(0, (drawProgress - 0.35) * 1.5)),
          animationPlayState: isPaused ? 'paused' : 'running',
        }}
      />

      <svg viewBox="0 0 320 278" className="cm16-tree-svg" aria-hidden="true">
        <defs>
          <filter id="goldGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="cm16-star-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fffbeb" stopOpacity="0.85" />
            <stop offset="45%" stopColor="#fde047" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Crown Golden Star + Rotating Light Rays */}
        <g transform={`translate(160, 26) scale(${starScale})`} className="cm16-tree-star">
          {treeComplete && (
            <g
              className="cm16-star-rays"
              style={{ animationPlayState: isPaused ? 'paused' : 'running' }}
            >
              <circle cx="0" cy="0" r="28" fill="url(#cm16-star-halo)" />
              <line x1="-26" y1="0" x2="26" y2="0" stroke="#fef9c3" strokeWidth="1.2" opacity="0.55" />
              <line x1="0" y1="-26" x2="0" y2="26" stroke="#fef9c3" strokeWidth="1.2" opacity="0.55" />
              <line x1="-18" y1="-18" x2="18" y2="18" stroke="#fde047" strokeWidth="0.9" opacity="0.4" />
              <line x1="-18" y1="18" x2="18" y2="-18" stroke="#fde047" strokeWidth="0.9" opacity="0.4" />
            </g>
          )}
          <polygon
            points="0,-16 4.5,-5.5 16,-4.5 7,3 9.5,14.5 0,8.5 -9.5,14.5 -7,3 -16,-4.5 -4.5,-5.5"
            fill="#fde047"
            stroke="#fffbeb"
            strokeWidth="1.3"
            filter="url(#goldGlow)"
          />
        </g>

        {/* Subtle Inner Garland Arcs appearing as tree completes */}
        <g
          className={`cm16-tree-garland ${treeComplete ? 'is-visible' : ''}`}
          fill="none"
          stroke={goldColor}
          strokeWidth="1.1"
          strokeDasharray="3 5"
          opacity={treeComplete ? 0.55 : 0}
        >
          <path d="M126,95 Q160,112 194,95" />
          <path d="M98,152 Q160,176 222,152" />
          <path d="M62,216 Q160,242 258,216" />
        </g>

        {/* Magic Drawn Golden Christmas Tree Outline */}
        <path
          ref={pathRef}
          d={TREE_PATH_D}
          fill="none"
          stroke={goldColor}
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={totalLen}
          strokeDashoffset={dashOffset}
          filter="url(#goldGlow)"
        />

        {/* Twinkling Fairy Lights along branches */}
        {FAIRY_LIGHTS.map((light, idx) => {
          const active = drawProgress >= light.threshold;
          return (
            <g
              key={idx}
              className={`cm16-fairy-light ${active ? 'is-lit' : ''}`}
              style={{
                animationDelay: light.delay,
                animationPlayState: isPaused ? 'paused' : 'running',
              }}
            >
              <circle cx={light.x} cy={light.y} r={light.r * 2.2} fill={light.color} opacity="0.22" />
              <circle cx={light.x} cy={light.y} r={light.r} fill={light.color} />
            </g>
          );
        })}
      </svg>

      <canvas
        ref={canvasRef}
        width={320}
        height={278}
        className="cm16-tree-particles"
      />
    </div>
  );
};
