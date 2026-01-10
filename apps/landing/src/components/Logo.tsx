interface LogoProps {
  size?: number;
}

export function Logo({ size = 32 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Outer ring */}
      <circle
        cx="16"
        cy="16"
        r="14"
        stroke="url(#gradient1)"
        strokeWidth="2"
        fill="none"
      />
      {/* Middle layer */}
      <circle
        cx="16"
        cy="16"
        r="10"
        stroke="url(#gradient2)"
        strokeWidth="2"
        fill="none"
        opacity="0.8"
      />
      {/* Inner core */}
      <circle
        cx="16"
        cy="16"
        r="5"
        fill="url(#gradient3)"
      />
      {/* Accent lines */}
      <path
        d="M16 2 L16 6"
        stroke="url(#gradient1)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M16 26 L16 30"
        stroke="url(#gradient1)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M2 16 L6 16"
        stroke="url(#gradient1)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M26 16 L30 16"
        stroke="url(#gradient1)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <defs>
        <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#228be6" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
        <linearGradient id="gradient2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#339af0" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
        <linearGradient id="gradient3" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#228be6" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
    </svg>
  );
}
