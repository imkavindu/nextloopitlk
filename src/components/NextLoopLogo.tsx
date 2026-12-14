interface NextLoopLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  className?: string;
}

/**
 * Faithful vector implementation of the original NextLoopIT logo:
 * - Rounded-square squircle with diagonal Brand Blue (#078CE5) to Brand Teal (#00B69B) gradient
 * - Crisp white </> code symbol
 * - Bold geometric "NextLoop" wordmark (adapts to dark/light theme) + Brand Blue "IT"
 */
export const NextLoopLogo = ({
  size = 'md',
  showWordmark = true,
  className = '',
}: NextLoopLogoProps) => {
  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const textSize =
    size === 'sm'
      ? 'text-[1.15rem]'
      : size === 'lg'
        ? 'text-[1.6rem]'
        : 'text-[1.32rem]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSize} shrink-0`}
        aria-hidden
      >
        <defs>
          <linearGradient id="nextloop-icon-grad" x1="4" y1="3" x2="36" y2="37" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#078CE5" />
            <stop offset="100%" stopColor="#00B69B" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="10" fill="url(#nextloop-icon-grad)" />
        {/* Left bracket < */}
        <path
          d="M14.2 15.2L9.4 20L14.2 24.8"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Slash / */}
        <path
          d="M21.8 13.5L18.2 26.5"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Right bracket > */}
        <path
          d="M25.8 15.2L30.6 20L25.8 24.8"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {showWordmark && (
        <span
          className={`font-display font-bold tracking-[-0.025em] leading-none ${textSize} text-[var(--text-primary)]`}
        >
          NextLoop<span className="text-[#078CE5]">IT</span>
        </span>
      )}
    </span>
  );
};
