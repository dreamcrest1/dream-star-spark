import { useEffect, useRef, useCallback, useState } from 'react';

/**
 * Minimal cursor trail — auto-disabled on touch devices and when the user
 * prefers reduced motion. Uses the single accent color, no rainbow.
 */
interface Particle { x: number; y: number; alpha: number; size: number }

const CursorTrail = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number>();
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setEnabled(!isTouch && !reduced);
  }, []);

  const addParticle = useCallback((x: number, y: number) => {
    particlesRef.current.push({ x, y, alpha: 0.6, size: Math.random() * 3 + 2 });
    if (particlesRef.current.length > 24) particlesRef.current.shift();
  }, []);

  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Resolve accent color from CSS var so it always matches the active theme.
    const root = getComputedStyle(document.documentElement);
    const primary = root.getPropertyValue('--primary').trim() || '217 91% 60%';

    particlesRef.current = particlesRef.current.filter((p) => {
      p.alpha -= 0.03;
      p.size *= 0.97;
      if (p.alpha <= 0) return false;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${primary}, ${p.alpha})`;
      ctx.fill();
      return true;
    });

    animationRef.current = requestAnimationFrame(animate);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    const handleMouseMove = (e: MouseEvent) => addParticle(e.clientX, e.clientY);

    handleResize();
    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    animationRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [enabled, addParticle, animate]);

  if (!enabled) return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[60]"
    />
  );
};

export default CursorTrail;
