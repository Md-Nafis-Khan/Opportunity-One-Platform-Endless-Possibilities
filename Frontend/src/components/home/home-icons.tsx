type HomeIconProps = {
  className?: string;
};

export function HomeSearchIcon({ className }: HomeIconProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 16 16"
      fill="none"
      className={className}
    >
      <path
        d="M11.7 7C11.7 9.59574 9.59574 11.7 7 11.7C4.40426 11.7 2.3 9.59574 2.3 7C2.3 4.40426 4.40426 2.3 7 2.3C9.59574 2.3 11.7 4.40426 11.7 7Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.5 10.5L13.7 13.7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HomeArrowIcon({ className }: HomeIconProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 14 14"
      fill="none"
      className={className}
    >
      <path
        d="M1.75 7H11.375M7.875 10.5L11.375 7L7.875 3.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HomeChevronIcon({ className }: HomeIconProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 16 16"
      fill="none"
      className={className}
    >
      <path
        d="M4 6L8 10L12 6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HomeClockIcon({ className }: HomeIconProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 12 12"
      fill="none"
      className={className}
    >
      <circle
        cx="6"
        cy="6"
        r="4.75"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <path
        d="M6 3.5V6L7.8 7.2"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HomeCalendarIcon({ className }: HomeIconProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 14 14"
      fill="none"
      className={className}
    >
      <rect
        x="1.75"
        y="3"
        width="10.5"
        height="9.25"
        rx="1.25"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path
        d="M1.75 6.25H12.25M4.5 1.75V4.25M9.5 1.75V4.25"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HomeAmberDotIcon({ className }: HomeIconProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 6 6"
      fill="none"
      className={className}
    >
      <circle cx="3" cy="3" r="3" fill="#E9A63C" />
    </svg>
  );
}
