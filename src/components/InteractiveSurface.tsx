import type { ReactNode } from 'react';
import { usePointerSurface } from '../hooks/useInteractions';

interface InteractiveSurfaceProps {
  children: ReactNode;
  className?: string;
  accent?: 'blue' | 'teal';
  tilt?: number;
  scale?: number;
  cursorMedia?: boolean;
  cursorLabel?: string;
}

/**
 * Mouse-responsive container with pointer-following spotlight, localized
 * blue/teal border illumination, and optional controlled 3D tilt.
 */
export const InteractiveSurface = ({
  children,
  className = '',
  accent = 'blue',
  tilt = 1.8,
  scale = 1.004,
  cursorMedia = false,
  cursorLabel,
}: InteractiveSurfaceProps) => {
  const ref = usePointerSurface<HTMLDivElement>({ tilt, scale });

  return (
    <div
      ref={ref}
      data-pointer-active="false"
      data-cursor-media={cursorMedia ? 'true' : undefined}
      data-cursor={cursorLabel}
      className={`interactive-surface ${
        accent === 'teal' ? 'interactive-surface-teal' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};
