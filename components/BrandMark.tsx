interface BrandMarkProps {
  size?: number;
  className?: string;
}

export function BrandMark({ size = 40, className }: BrandMarkProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      height={size}
      viewBox="0 0 40 40"
      width={size}
    >
      <rect fill="#173d2d" height="40" rx="12" width="40" />
      <path
        d="M13 10h9.5L28 15.5V29a1 1 0 0 1-1 1H13a1 1 0 0 1-1-1V11a1 1 0 0 1 1-1Z"
        fill="#f8f4e9"
      />
      <path
        d="M22.5 10v4.5a1 1 0 0 0 1 1H28"
        stroke="#173d2d"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.4"
      />
      <path
        d="M15.5 20h9M15.5 23.5h9M15.5 27h5.5"
        stroke="#1f5f47"
        strokeLinecap="round"
        strokeWidth="1.6"
      />
      <circle cx="28.5" cy="28.5" fill="#e0a052" r="4.2" />
      <path
        d="m26.7 28.5 1.2 1.2 2.4-2.6"
        stroke="#173d2d"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
    </svg>
  );
}
