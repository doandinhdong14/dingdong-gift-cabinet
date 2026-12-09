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
}

// Graceful symmetric 3-tiered pine silhouette with bottom scroll curve matching reference video
const TREE_PATH_D =
  'M 160 44 ' +
  'C 148 66, 132 82, 118 92 Q 132 96, 138 94 ' +
  'C 120 118, 96 140, 78 152 Q 98 158, 108 155 ' +
  'C 88 184, 60 210, 40 226 Q 78 238, 134 234 ' +
  'C 147 233, 148 256, 160 256 C 172 256, 173 233, 186 234 ' +
  'Q 242 238, 280 226 C 260 210, 232 184, 212 155 Q 222 158, 242 152 ' +
  'C 224 140, 200 118, 182 94 Q 188 96, 202 92 ' +
  'C 188 82, 172 66, 160 44';

const SPARK_COLORS = ['#fde047', '#ffffff', '#38bdf8', '#fb7185', '#fef08a'];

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

  useEffect(() => {
    if (pathRef.current && typeof pathRef.current.getTotalLength === 'function') {
      totalLenRef.current = pathRef.current.getTotalLength();
    }
  }, []);

  // Spawn sparkles at comet tip & animate particle canvas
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
        p.vy += 18 * dt;

        const alpha = 1 - p.life / p.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw glowing blue-gold comet head while actively drawing
      if (drawProgress > 0.01 && drawProgress < 0.995 && pathRef.current) {
        try {
          const pt = pathRef.current.getPointAtLength(drawProgress * totalLenRef.current);
          const grad = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, 18);
          grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
          grad.addColorStop(0.28, 'rgba(96, 165, 250, 0.9)');
          grad.addColorStop(0.65, 'rgba(253, 224, 71, 0.45)');
          grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 18, 0, Math.PI * 2);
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
        for (let i = 0; i < 3; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 15 + Math.random() * 45;
          particlesRef.current.push({
            x: pt.x,
            y: pt.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 12,
            life: 0,
            maxLife: 0.55 + Math.random() * 0.45,
            size: 1.8 + Math.random() * 2.2,
            color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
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

  return (
    <div className="cm16-tree-stage">
      <svg viewBox="0 0 320 278" className="cm16-tree-svg" aria-hidden="true">
        <defs>
          <filter id="goldGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Crown Golden Star */}
        <g
          transform={`translate(160, 26) scale(${starScale})`}
          className="cm16-tree-star"
          filter="url(#goldGlow)"
        >
          <polygon
            points="0,-16 4.5,-5.5 16,-4.5 7,3 9.5,14.5 0,8.5 -9.5,14.5 -7,3 -16,-4.5 -4.5,-5.5"
            fill="#fde047"
            stroke="#fef9c3"
            strokeWidth="1.2"
          />
        </g>

        {/* Magic Drawn Golden Christmas Tree Outline */}
        <path
          ref={pathRef}
          d={TREE_PATH_D}
          fill="none"
          stroke={goldColor}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={totalLen}
          strokeDashoffset={dashOffset}
          filter="url(#goldGlow)"
        />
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
