import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';
import { useEffect } from 'react';

export function CustomCursor() {
  const reduceMotion = useReducedMotion();
  const pointerX = useMotionValue(-100);
  const pointerY = useMotionValue(-100);
  const x = useSpring(pointerX, { stiffness: 420, damping: 34 });
  const y = useSpring(pointerY, { stiffness: 420, damping: 34 });

  useEffect(() => {
    if (reduceMotion) return undefined;

    const handleMove = (event: PointerEvent) => {
      pointerX.set(event.clientX - 10);
      pointerY.set(event.clientY - 10);
    };

    window.addEventListener('pointermove', handleMove);
    return () => window.removeEventListener('pointermove', handleMove);
  }, [pointerX, pointerY, reduceMotion]);

  if (reduceMotion) return null;

  return <motion.div aria-hidden="true" className="heart-cursor" style={{ x, y }} />;
}
