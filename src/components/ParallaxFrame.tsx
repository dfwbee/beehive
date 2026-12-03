import { useState } from 'react';
import { motion } from 'motion/react';
import { Layers } from 'lucide-react';

interface ParallaxFrameProps {
  src: string;
  alt: string;
  title: string;
  aspectClass?: string;
  priority?: boolean;
  className?: string;
}

export function ParallaxFrame({
  src,
  alt,
  title,
  aspectClass = 'aspect-[16/10]',
  priority = false,
  className = '',
}: ParallaxFrameProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, clipPath: 'inset(6% 0 0 0)' }}
      whileInView={{ opacity: 1, clipPath: 'inset(0% 0 0 0)' }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className={`relative overflow-hidden bg-[#2A1C13] border border-[#F3E6D8]/14 transition-colors duration-300 group-hover:border-[#C68642]/65 ${aspectClass} ${className}`}
    >
      {!hasError ? (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045]"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#1F140E] via-[#2A1C13] to-[#382519]">
          <Layers className="w-7 h-7 text-[#C68642] mb-3" aria-hidden="true" />
          <span className="font-editorial text-2xl text-[#F3E6D8]">{title}</span>
          <span className="font-index text-xs text-[#C9B19B] mt-1">Visual Preview</span>
        </div>
      )}
    </motion.div>
  );
}
