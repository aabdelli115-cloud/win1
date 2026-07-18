type WinMaxLogoProps = {
  className?: string;
  size?: "sm" | "md" | "lg";
};

const sizes = {
  sm: "size-8 rounded-lg",
  md: "size-9 rounded-xl",
  lg: "size-11 rounded-xl",
};

const iconSizes = {
  sm: "size-4",
  md: "size-4.5",
  lg: "size-5",
};

export function WinMaxLogo({ className = "", size = "md" }: WinMaxLogoProps) {
  return (
    <div
      className={`relative flex shrink-0 items-center justify-center bg-primary shadow-primary ${sizes[size]} ${className}`}
      aria-hidden
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={iconSizes[size]}
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M4 18L7.5 8L12 16L16.5 8L20 18"
          stroke="#ffffff"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
