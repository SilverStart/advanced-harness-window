'use client';

import { motion, useReducedMotion } from 'motion/react';
import { Children, type ReactNode } from 'react';

interface MessageRevealProps {
  children: ReactNode;
}

export function MessageReveal({ children }: MessageRevealProps) {
  const reduceMotion = useReducedMotion();

  return (
    <>
      {Children.toArray(children).map((child, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 0.3,
            delay: reduceMotion ? 0 : Math.min(i * 0.08, 1.5),
            ease: 'easeOut',
          }}
        >
          {child}
        </motion.div>
      ))}
    </>
  );
}
