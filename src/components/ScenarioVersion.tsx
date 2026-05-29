import { AnimatePresence, motion, useMotionValue, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import type { CSSProperties, PointerEvent } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { galleryItems, photos, qualities, timelineItems } from '../data/content';
import { ConfettiFinale } from './ConfettiFinale';
import { MotionText } from './MotionText';

const smoothEase = [0.22, 1, 0.36, 1] as const;

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.09 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 44, filter: 'blur(8px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.65, ease: smoothEase } },
};

const burstParticles = ['heart', 'star', 'spark', 'heart', 'spark', 'star'] as const;
const baseAlbumVelocity = -0.42;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export const getMemoryFocusFromDrag = (offsetX: number) => clamp(50 + (offsetX / 70) * 50, 0, 100);

export const wrapCircularAlbumX = (x: number, loopWidth: number) => {
  if (loopWidth <= 0) return x;

  let nextX = x;
  const minX = -loopWidth * 2;
  const maxX = -loopWidth;

  while (nextX <= minX) nextX += loopWidth;
  while (nextX > maxX) nextX -= loopWidth;
  return nextX;
};

export function ScenarioVersion() {
  const heroRef = useRef<HTMLElement | null>(null);
  const timelineRef = useRef<HTMLElement | null>(null);
  const albumTrackRef = useRef<HTMLDivElement | null>(null);
  const albumLoopWidthRef = useRef(0);
  const albumVelocityRef = useRef(baseAlbumVelocity);
  const albumHasMeasuredRef = useRef(false);
  const albumPointerDownRef = useRef(false);
  const albumLastPointerXRef = useRef(0);
  const albumLastPointerTimeRef = useRef(0);
  const [flippedMemories, setFlippedMemories] = useState<Set<string>>(() => new Set());
  const [burstMemories, setBurstMemories] = useState<Set<string>>(() => new Set());
  const [memoryPhotoFocus, setMemoryPhotoFocus] = useState<Record<string, number>>({});
  const albumX = useMotionValue(0);
  const reduceMotion = useReducedMotion();
  const albumItems = useMemo(() => [...photos.album, ...photos.album, ...photos.album], []);
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const { scrollYProgress: timelineProgress } = useScroll({
    target: timelineRef,
    offset: ['start center', 'end center'],
  });
  const heroY = useTransform(heroProgress, [0, 1], ['0%', '28%']);
  const heroScale = useTransform(heroProgress, [0, 1], [1.04, 1.16]);
  const pathLength = useTransform(timelineProgress, [0, 1], [0, 1]);

  useEffect(() => {
    const updateAlbumWidth = () => {
      const track = albumTrackRef.current;
      const firstCard = track?.children[0] as HTMLElement | undefined;
      const secondCycleCard = track?.children[photos.album.length] as HTMLElement | undefined;

      albumLoopWidthRef.current =
        firstCard && secondCycleCard ? secondCycleCard.offsetLeft - firstCard.offsetLeft : (track?.scrollWidth ?? 0) / 2;

      if (albumLoopWidthRef.current <= 0) return;

      if (!albumHasMeasuredRef.current) {
        albumHasMeasuredRef.current = true;
        albumX.set(-albumLoopWidthRef.current);
      } else {
        albumX.set(wrapCircularAlbumX(albumX.get(), albumLoopWidthRef.current));
      }
    };

    updateAlbumWidth();
    window.addEventListener('resize', updateAlbumWidth);

    let frameId = 0;
    const tick = () => {
      if (!reduceMotion && !albumPointerDownRef.current) {
        const velocity = albumVelocityRef.current;
        const nextX = wrapCircularAlbumX(albumX.get() + velocity, albumLoopWidthRef.current);
        albumX.set(nextX);

        albumVelocityRef.current =
          Math.abs(velocity) > 0.55 ? velocity * 0.965 : velocity + (baseAlbumVelocity - velocity) * 0.025;
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', updateAlbumWidth);
    };
  }, [albumX, reduceMotion]);

  const moveAlbumBy = (deltaX: number) => {
    const loopWidth = albumLoopWidthRef.current;
    if (loopWidth <= 0) return;

    albumX.set(wrapCircularAlbumX(albumX.get() + deltaX, loopWidth));
  };

  const startAlbumDrag = (event: PointerEvent<HTMLDivElement>) => {
    albumPointerDownRef.current = true;
    albumLastPointerXRef.current = event.clientX;
    albumLastPointerTimeRef.current = performance.now();
    albumVelocityRef.current = 0;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const dragAlbum = (event: PointerEvent<HTMLDivElement>) => {
    if (!albumPointerDownRef.current) return;

    const now = performance.now();
    const deltaX = event.clientX - albumLastPointerXRef.current;
    const elapsed = Math.max(8, now - albumLastPointerTimeRef.current);

    albumLastPointerXRef.current = event.clientX;
    albumLastPointerTimeRef.current = now;
    albumVelocityRef.current = clamp((deltaX / elapsed) * 16.67, -24, 24);
    moveAlbumBy(deltaX);
  };

  const stopAlbumDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!albumPointerDownRef.current) return;

    albumPointerDownRef.current = false;

    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Pointer capture can already be released by the browser on cancel.
    }
  };

  const flipMemory = (title: string) => {
    setFlippedMemories((current) => {
      const next = new Set(current);

      if (next.has(title)) {
        next.delete(title);
      } else {
        next.add(title);
      }

      return next;
    });
    setBurstMemories((current) => new Set(current).add(title));
    window.setTimeout(() => {
      setBurstMemories((current) => {
        const next = new Set(current);
        next.delete(title);
        return next;
      });
    }, 1200);
  };

  const setMemoryFocus = (title: string, focus: number) => {
    setMemoryPhotoFocus((current) => ({ ...current, [title]: focus }));
  };

  return (
    <motion.article
      className="version-page scenario-version"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      <section className="scenario-hero" ref={heroRef}>
        <motion.div
          className="scenario-hero-bg"
          style={{ backgroundImage: `url(${photos.hero})`, scale: heroScale, y: heroY }}
        />
        <div className="scenario-hero-content">
          <h1 aria-label="Мама, с днём рождения">
            <MotionText text="Мама, с днём рождения" />
          </h1>
          <p>Этот день — про твоё тепло, твою силу и все моменты, которые хочется хранить всегда.</p>
        </div>
        <motion.div
          aria-hidden="true"
          className="scroll-indicator"
          animate={{ y: [0, 12, 0], opacity: [0.55, 1, 0.55] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        />
      </section>

      <motion.section
        className="section-wrap gallery-section"
        initial="hidden"
        variants={stagger}
        viewport={{ once: true, amount: 0.18 }}
        whileInView="visible"
      >
        <motion.div className="section-heading" variants={fadeUp}>
          <p className="eyebrow">Gallery</p>
          <h2>Воспоминания</h2>
        </motion.div>
        <div className="masonry-grid">
          {galleryItems.map((item, index) => {
            const isFlipped = flippedMemories.has(item.title);
            const photoFocus = memoryPhotoFocus[item.title] ?? 50;
            const photoFocusStyle = {
              '--memory-focus-duration': photoFocus === 50 ? '760ms' : '260ms',
              '--memory-focus-x': `${photoFocus}%`,
            } as CSSProperties;

            return (
              <motion.figure
                className={`masonry-card memory-flip-card ${isFlipped ? 'is-flipped' : ''}`}
                key={item.src}
                variants={fadeUp}
              >
                <motion.button
                  aria-label={`${isFlipped ? 'Закрыть' : 'Открыть'} воспоминание: ${item.title}`}
                  aria-pressed={isFlipped}
                  className="memory-flip-button"
                  drag
                  dragElastic={0.16}
                  onDrag={(_, info) => setMemoryFocus(item.title, getMemoryFocusFromDrag(info.offset.x))}
                  onDragEnd={() => setMemoryFocus(item.title, 50)}
                  onDragStart={() => setMemoryFocus(item.title, 50)}
                  onClick={() => flipMemory(item.title)}
                  type="button"
                  whileHover={{ scale: 1.025, boxShadow: '0 24px 70px rgba(141, 52, 85, 0.28)' }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="memory-flip-inner">
                    <span className="memory-face memory-face-front">
                      <img alt={item.alt} src={item.src} style={photoFocusStyle} />
                      <span className="memory-caption">{item.title}</span>
                    </span>
                    <span className="memory-face memory-face-back">
                      <span className="memory-back-kicker">Воспоминание</span>
                      <strong>{item.title}</strong>
                      <span>{item.memory}</span>
                    </span>
                  </span>
                  <AnimatePresence>
                    {burstMemories.has(item.title) && (
                      <span aria-hidden="true" className="heart-burst" data-testid={`heart-burst-${item.title}`}>
                        {burstParticles.map((shape, particleIndex) => (
                          <motion.span
                            className="burst-particle"
                            exit={{ opacity: 0, scale: 0.3 }}
                            initial={{ opacity: 0, scale: 0.15, x: 0, y: 0 }}
                            animate={{
                              opacity: [0, 1, 1, 0],
                              scale: [0.15, 1.25, 1, 0.72],
                              x: Math.cos((particleIndex / burstParticles.length) * Math.PI * 2) * (86 + index * 4),
                              y: Math.sin((particleIndex / burstParticles.length) * Math.PI * 2) * (72 + index * 3),
                              rotate: particleIndex % 2 === 0 ? 95 : -105,
                            }}
                            key={`${shape}-${particleIndex}`}
                            transition={{ duration: 1.1, ease: smoothEase }}
                          >
                            <span className={`burst-shape burst-${shape}`} />
                          </motion.span>
                        ))}
                      </span>
                    )}
                  </AnimatePresence>
                </motion.button>
              </motion.figure>
            );
          })}
        </div>
      </motion.section>

      <section className="section-wrap timeline-section" ref={timelineRef}>
        <div className="section-heading">
          <p className="eyebrow">Timeline</p>
          <h2>Линия тепла</h2>
        </div>
        <div className="timeline-layout">
          <svg aria-hidden="true" className="timeline-svg" preserveAspectRatio="none" viewBox="0 0 12 900">
            <path d="M6 0 V900" fill="none" stroke="rgba(141, 52, 85, 0.18)" strokeWidth="3" />
            <motion.path
              d="M6 0 V900"
              fill="none"
              stroke="url(#timelineGradient)"
              strokeLinecap="round"
              strokeWidth="5"
              style={{ pathLength }}
            />
            <defs>
              <linearGradient id="timelineGradient" x1="0" x2="0" y1="0" y2="1">
                <stop stopColor="#f7c873" />
                <stop offset="1" stopColor="#8d3455" />
              </linearGradient>
            </defs>
          </svg>
          {timelineItems.map((item, index) => (
            <motion.article
              className={`timeline-card ${index % 2 === 0 ? 'from-left' : 'from-right'}`}
              initial={{ opacity: 0, x: index % 2 === 0 ? -80 : 80 }}
              key={item.title}
              transition={{ duration: 0.6, delay: index * 0.08, ease: smoothEase }}
              viewport={{ once: true, amount: 0.4 }}
              whileInView={{ opacity: 1, x: 0 }}
            >
              <img className="timeline-photo" alt={`Фото: ${item.title}`} src={item.photo} />
              <span>{item.year}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="album-carousel-section" aria-label="Альбом">
        <motion.div
          className="album-heading"
          initial="hidden"
          variants={fadeUp}
          viewport={{ once: true, amount: 0.5 }}
          whileInView="visible"
        >
          <p className="eyebrow">Album</p>
          <h2>Альбом</h2>
        </motion.div>
        <div className="album-viewport">
          <motion.div
            className="album-track"
            data-drag-ready="true"
            data-loop-mode="circular-inertia"
            data-testid="infinite-album-track"
            onPointerCancel={stopAlbumDrag}
            onPointerDown={startAlbumDrag}
            onPointerMove={dragAlbum}
            onPointerUp={stopAlbumDrag}
            ref={albumTrackRef}
            style={{ x: albumX }}
          >
            {albumItems.map((src, index) => {
              const targetRotate = index % 2 === 0 ? -1.5 : 1.5;

              return (
                <motion.figure
                  className="album-card"
                  initial={{ opacity: 0, scale: 0.88, rotate: targetRotate * -1 }}
                  key={`${src}-${index}`}
                  style={{ rotate: targetRotate }}
                  transition={{ duration: 0.58, delay: (index % photos.album.length) * 0.04, ease: smoothEase }}
                  viewport={{ once: true, amount: 0.28 }}
                  whileInView={{ opacity: 1, scale: 1, rotate: targetRotate }}
                >
                  <img alt={`Фото из бесконечного альбома ${index + 1}`} draggable={false} src={src} />
                </motion.figure>
              );
            })}
          </motion.div>
        </div>
      </section>

      <section className="quote-section" style={{ backgroundImage: `url(${photos.quote})` }}>
        <motion.div
          className="glass-panel quote-card"
          initial="hidden"
          variants={stagger}
          viewport={{ once: true, amount: 0.4 }}
          whileInView="visible"
        >
          <motion.p className="eyebrow" variants={fadeUp}>
            Личное послание
          </motion.p>
          <motion.h2 aria-label="Мама, спасибо за любовь, которая делает нас сильнее" variants={fadeUp}>
            <MotionText mode="words" text="Мама, спасибо за любовь, которая делает нас сильнее" />
          </motion.h2>
          <motion.p variants={fadeUp}>
            Пусть в твоей жизни будет больше лёгкости, здоровья, спокойных вечеров и радостных утр.
          </motion.p>
        </motion.div>
      </section>

      <motion.section
        className="section-wrap qualities-section"
        initial="hidden"
        variants={stagger}
        viewport={{ once: true, amount: 0.25 }}
        whileInView="visible"
      >
        <motion.div className="section-heading" variants={fadeUp}>
          <p className="eyebrow">Qualities</p>
          <h2>Ты для нас</h2>
        </motion.div>
        <div className="qualities-grid">
          {qualities.map((quality) => (
            <motion.article
              className="quality-card"
              key={quality.title}
              variants={fadeUp}
              whileHover={{ rotateY: 8, y: -8, boxShadow: '0 24px 70px rgba(141, 52, 85, 0.26)' }}
            >
              <h3>{quality.title}</h3>
              <p>{quality.text}</p>
            </motion.article>
          ))}
        </div>
      </motion.section>

      <ConfettiFinale />
    </motion.article>
  );
}
