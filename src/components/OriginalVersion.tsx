import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { galleryItems, originalMessages, photos } from '../data/content';
import { ConfettiFinale } from './ConfettiFinale';
import { MotionText } from './MotionText';

const smoothEase = [0.22, 1, 0.36, 1] as const;

const list = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 42 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: smoothEase } },
};

export function OriginalVersion() {
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '24%']);
  const haloY = useTransform(scrollYProgress, [0, 1], ['0%', '-18%']);

  return (
    <motion.article
      className="version-page original-version"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      <section className="original-hero" ref={heroRef}>
        <motion.div className="hero-photo-layer" style={{ backgroundImage: `url(${photos.original})`, y: heroY }} />
        <motion.div className="hero-halo" style={{ y: haloY }} />
        <div className="hero-content glass-panel">
          <p className="eyebrow">Авторская версия</p>
          <h1 aria-label="Свет, который всегда дома">
            <MotionText text="Свет, который всегда дома" />
          </h1>
          <p>
            Мама, этот сайт — маленькая вселенная из тепла, памяти и благодарности. В ней каждое движение
            напоминает: ты делаешь наш мир мягче.
          </p>
        </div>
        <div className="floating-hearts" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </section>

      <motion.section
        className="section-wrap constellation-section"
        initial="hidden"
        variants={list}
        viewport={{ once: true, amount: 0.25 }}
        whileInView="visible"
      >
        <motion.div className="section-heading" variants={fadeUp}>
          <p className="eyebrow">Моя идея</p>
          <h2>Созвездие воспоминаний</h2>
          <p>Фотографии можно слегка потянуть мышью, будто перебираешь живые открытки.</p>
        </motion.div>
        <div className="constellation-grid">
          {galleryItems.slice(0, 5).map((item, index) => (
            <motion.figure
              className="memory-orbit-card"
              drag
              dragElastic={0.18}
              key={item.src}
              variants={fadeUp}
              whileHover={{ scale: 1.04, rotate: index % 2 === 0 ? -1.5 : 1.5 }}
              whileTap={{ scale: 0.98 }}
            >
              <img alt={item.alt} src={item.src} />
              <figcaption>{item.title}</figcaption>
            </motion.figure>
          ))}
        </div>
      </motion.section>

      <motion.section
        className="section-wrap original-message"
        initial="hidden"
        variants={list}
        viewport={{ once: true, amount: 0.35 }}
        whileInView="visible"
      >
        <motion.div className="glass-panel message-panel" variants={fadeUp}>
          <p className="eyebrow">Только для тебя</p>
          {originalMessages.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </motion.div>
      </motion.section>

      <ConfettiFinale subtitle="Спасибо за дом, в котором всегда есть любовь." />
    </motion.article>
  );
}
