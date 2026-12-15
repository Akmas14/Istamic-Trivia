interface HilalLogoProps {
  size?: number;
  className?: string;
}

export function HilalLogo({ size = 34, className = '' }: HilalLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Hilal Logo"
    >
      {/* Subtle Andalusian Octagram Frame */}
      <rect
        x="10"
        y="10"
        width="44"
        height="44"
        rx="10"
        fill="#14532D"
      />
      <rect
        x="14"
        y="14"
        width="36"
        height="36"
        rx="7"
        stroke="#C89B3C"
        strokeWidth="1.5"
        strokeOpacity="0.55"
      />
      {/* Crescent Moon (Hilal) */}
      <path
        d="M36.8 18.8C29.5 19.3 23.7 25.4 23.7 32.8C23.7 40.5 30 46.8 37.7 46.8C40.9 46.8 43.9 45.7 46.2 43.8C41.8 44.3 37.3 42.3 34.7 38.6C31.5 34 31.8 27.6 35.4 23.3C36.7 21.8 38.2 20.6 39.9 19.7C38.9 19.1 37.9 18.8 36.8 18.8Z"
        fill="#FAF7F2"
      />
      {/* 8-Pointed Geometric Star */}
      <path
        d="M42.5 22.5L43.8 25.7L47 27L43.8 28.3L42.5 31.5L41.2 28.3L38 27L41.2 25.7L42.5 22.5Z"
        fill="#C89B3C"
      />
    </svg>
  );
}