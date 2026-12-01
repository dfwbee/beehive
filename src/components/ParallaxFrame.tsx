import { useState } from 'react';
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
    <div
      className={`relative overflow-hidden bg-[#EAE3D5] border border-[#242522]/12 ${aspectClass} ${className}`}
    >
      {!hasError ? (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#F3EFE6] via-[#EAE3D5] to-[#E3DAC9]">
          <Layers className="w-7 h-7 text-[#6A745C] mb-3" aria-hidden="true" />
          <span className="font-editorial text-2xl text-[#242522]">{title}</span>
          <span className="font-index text-xs text-[#66635B] mt-1">Visual Preview</span>
        </div>
      )}
    </div>
  );
}
