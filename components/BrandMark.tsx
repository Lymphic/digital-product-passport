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
      <rect fill="#1f4e79" height="40" rx="8" width="40" />
      <path
        d="M15 10h7.5L27 14.5V30H15V10Z"
        fill="#fdfbf7"
      />
      <path
        d="M22.5 10L27 14.5h-4.5V10Z"
        fill="#c3cfdb"
      />
      <path
        d="M18 19h6M18 22.5h6M18 26h3.5"
        stroke="#1f4e79"
        strokeLinecap="round"
        strokeWidth="1.4"
      />
    </svg>
  );
}
