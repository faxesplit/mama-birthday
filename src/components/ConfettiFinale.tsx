import confetti from 'canvas-confetti';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { photos } from '../data/content';

type ConfettiFinaleProps = {
  title?: string;
  subtitle?: string;
};

const finaleEase = [0.22, 1, 0.36, 1] as const;
const particleColorClasses = [
  'finale-particle--gold',
  'finale-particle--coral',
  'finale-particle--violet',
  'finale-particle--cyan',
] as const;
const candleSlots = [-1, 0, 1] as const;

const randomBetween = (min: number, max: number) => min + Math.random() * (max - min);

export function ConfettiFinale({
  title = 'С Днём Рождения, Мама!',
  subtitle = 'Пусть этот день будет таким же светлым, как твоя любовь.',
}: ConfettiFinaleProps) {
  const [hasExploded, setHasExploded] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const reduceMotion = useReducedMotion();
  const timersRef = useRef<number[]>([]);
  const finaleWords = title.split(' ');
  const finaleParticles = useMemo(
    () =>
      Array.from({ length: 24 }, (_, index) => ({
        colorClass: particleColorClasses[index % particleColorClasses.length],
        duration: randomBetween(0.6, 1.2),
        rotate: randomBetween(0, 720),
        size: randomBetween(10, 18),
        x: randomBetween(-300, 300),
        y: randomBetween(-400, 100),
      })),
    [],
  );

  const clearTimers = () => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
  };

  const fireConfetti = (particleCount = 150) => {
    if (reduceMotion) return;

    try {
      confetti({
        particleCount,
        spread: 105,
        startVelocity: 46,
        origin: { y: 0.62 },
        colors: ['#F9C74F', '#FF6B6B', '#C77DFF', '#4CC9F0', '#ffffff'],
      });
    } catch {
      // Browsers without canvas support still show the finale sequence.
    }
  };

  const startFinale = () => {
    if (hasExploded) return;

    clearTimers();
    setShowReset(false);
    setHasExploded(true);
    fireConfetti(170);

    timersRef.current = [
      window.setTimeout(() => fireConfetti(190), 2500),
      window.setTimeout(() => setShowReset(true), 4000),
    ];
  };

  const resetFinale = () => {
    clearTimers();
    setShowReset(false);
    setHasExploded(false);
  };

  useEffect(() => clearTimers, []);

  return (
    <section className="finale-section finale-stage" aria-label="Финальное поздравление">
      <span className="sr-only">{title}</span>

      <AnimatePresence>
        {!hasExploded && (
          <motion.div
            className="cake-stage"
            key="cake-stage"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: finaleEase }}
          >
            <motion.button
              aria-label="Нажми на торт"
              className="cake-button"
              type="button"
              animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
              exit={
                reduceMotion
                  ? { opacity: 0, transition: { duration: 0.2 } }
                  : { scale: [1, 0.8, 4], opacity: [1, 1, 0], transition: { duration: 0.5, ease: 'easeOut' } }
              }
              onClick={startFinale}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.08, rotate: -3 }}
              whileTap={{ scale: 0.96 }}
            >
              <span aria-hidden="true" className="css-cake" data-testid="css-birthday-cake">
                <span className="cake-candles">
                  {candleSlots.map((slot) => (
                    <span className="cake-candle" data-testid="cake-candle" key={slot}>
                      <span className="cake-flame-shell">
                        <motion.span
                          className="cake-flame"
                          animate={reduceMotion ? undefined : { scaleY: [1, 1.3, 0.9, 1.2, 1] }}
                          transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                        />
                      </span>
                    </span>
                  ))}
                </span>
                <span className="cake-tier cake-tier--top" />
                <span className="cake-tier cake-tier--bottom" />
              </span>
            </motion.button>
            <p>{subtitle}</p>
            <strong>Нажми на торт</strong>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {hasExploded && (
          <>
            <motion.div className="finale-burst" key="finale-burst" aria-hidden="true">
              {finaleParticles.map((particle, index) => (
                <motion.span
                  className={`finale-particle ${particle.colorClass}`}
                  data-testid="finale-particle"
                  initial={{ opacity: 1, scale: 0.25, x: 0, y: 0 }}
                  animate={{
                    opacity: reduceMotion ? 0 : [1, 1, 0],
                    rotate: particle.rotate,
                    scale: reduceMotion ? 0.4 : [0.4, 1.15, 0.75],
                    x: reduceMotion ? 0 : particle.x,
                    y: reduceMotion ? 0 : particle.y,
                  }}
                  exit={{ opacity: 0 }}
                  key={`${particle.colorClass}-${index}`}
                  style={{ height: particle.size, width: particle.size }}
                  transition={{ duration: reduceMotion ? 0.15 : particle.duration, ease: 'easeOut' }}
                />
              ))}
            </motion.div>

            <motion.div
              className="finale-flash"
              key="finale-flash"
              initial={{ opacity: 0 }}
              animate={reduceMotion ? { opacity: 0 } : { opacity: [0, 0.95, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, delay: 0.2, ease: 'easeInOut' }}
            />

            <motion.div className="finale-photo-stage" key="finale-photo-stage" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <motion.div
                className="finale-photo-frame"
                initial={{ scale: reduceMotion ? 1 : 0.1, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ scale: { type: 'spring', stiffness: 200, damping: 20, delay: 0.15 }, opacity: { duration: 0.2, delay: 0.15 } }}
              >
                <motion.img
                  alt="Финальное фото мамы"
                  className="finale-photo"
                  src={photos.final}
                  animate={reduceMotion ? undefined : { x: [0, 6, -6, 4, -4, 2, -2, 0], y: [0, -3, 3, -2, 2, 0] }}
                  transition={{ duration: 0.6, delay: 0.3, ease: 'easeInOut' }}
                />
              </motion.div>
              <motion.div aria-hidden="true" className="camera-shake-overlay" />
              <motion.h2
                className="finale-photo-title"
                initial="hidden"
                animate="visible"
                variants={{ visible: { transition: { staggerChildren: 0.12, delayChildren: 0.25 } }, hidden: {} }}
              >
                {finaleWords.map((word, index) => (
                  <motion.span
                    key={`${word}-${index}`}
                    variants={{ hidden: { opacity: 0, y: 48 }, visible: { opacity: 1, y: 0 } }}
                    transition={{ duration: 0.55, ease: finaleEase }}
                  >
                    {word}
                  </motion.span>
                ))}
              </motion.h2>
              <AnimatePresence>
                {showReset && (
                  <motion.button
                    className="finale-reset"
                    type="button"
                    onClick={resetFinale}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 24 }}
                    transition={{ duration: 0.35, ease: finaleEase }}
                  >
                    Ещё раз
                  </motion.button>
                )}
              </AnimatePresence>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  );
}
