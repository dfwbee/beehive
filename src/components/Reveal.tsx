import type { ReactNode } from 'react';
import { motion } from 'motion/react';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  variant?: 'up' | 'mask' | 'scale';
}

export function Reveal({ children, delay = 0, className = '', variant = 'up' }: RevealProps) {
  const initial =
    variant === 'mask'
      ? { opacity: 0, y: 20, clipPath: 'inset(0 0 100% 0)' }
      : variant === 'scale'
      ? { opacity: 0, scale: 0.96 }
      : { opacity: 0, y: 16 };

  const animateIn =
    variant === 'mask'
      ? { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }
      : variant === 'scale'
      ? { opacity: 1, scale: 1 }
      : { opacity: 1, y: 0 };

  return (
    <motion.div
      initial={initial}
      whileInView={animateIn}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: variant === 'mask' ? 0.65 : 0.55,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
