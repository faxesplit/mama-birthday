import { motion, type Variants } from 'framer-motion';

type MotionTextProps = {
  text: string;
  mode?: 'letters' | 'words';
  className?: string;
};

const smoothEase = [0.22, 1, 0.36, 1] as const;

const container: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.045,
    },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 22, filter: 'blur(8px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.55, ease: smoothEase },
  },
};

export function MotionText({ text, mode = 'letters', className }: MotionTextProps) {
  const units = mode === 'letters' ? Array.from(text) : text.split(' ');

  return (
    <motion.span
      aria-label={text}
      className={className}
      initial="hidden"
      animate="visible"
      variants={container}
    >
      {units.map((unit, index) => (
        <motion.span aria-hidden="true" className="motion-text-unit" key={`${unit}-${index}`} variants={item}>
          {unit === ' ' ? '\u00a0' : unit}
          {mode === 'words' && index < units.length - 1 ? '\u00a0' : ''}
        </motion.span>
      ))}
    </motion.span>
  );
}
