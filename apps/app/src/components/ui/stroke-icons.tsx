type StrokeIconProps = {
  className?: string;
  label?: string;
};

export function LockIcon({ className = "size-3.5", label }: StrokeIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden={label ? undefined : true}
      aria-label={label}
    >
      <rect x="3.5" y="7" width="9" height="6.5" rx="1.5" />
      <path d="M5.5 7V5.4a2.5 2.5 0 0 1 5 0V7" strokeLinecap="round" />
    </svg>
  );
}

export function KeyIcon({ className = "size-4", label }: StrokeIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden={label ? undefined : true}
      aria-label={label}
    >
      <circle cx="5.5" cy="8" r="2.75" />
      <path d="M8 8h5.5M11.25 8v2.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function WarnIcon({ className = "size-4", label }: StrokeIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden={label ? undefined : true}
      aria-label={label}
    >
      <path d="M8 2.5 14 13.5H2L8 2.5Z" strokeLinejoin="round" />
      <path d="M8 6.5v3.25" strokeLinecap="round" />
      <circle cx="8" cy="11.5" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function TrashIcon({ className = "size-4", label }: StrokeIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden={label ? undefined : true}
      aria-label={label}
    >
      <path d="M3.5 4.5h9" strokeLinecap="round" />
      <path d="M6 4.5V3.25h4V4.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 4.5h6l-.55 8.25a1 1 0 0 1-1 .9H6.55a1 1 0 0 1-1-.9L5 4.5Z" strokeLinejoin="round" />
      <path d="M7 7v3.5M9 7v3.5" strokeLinecap="round" />
    </svg>
  );
}

export function CalendarIcon({ className = "size-4", label }: StrokeIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden={label ? undefined : true}
      aria-label={label}
    >
      <rect x="2.5" y="3.5" width="11" height="10" rx="1.5" />
      <path d="M2.5 6.5h11M5.5 2.5v2M10.5 2.5v2" strokeLinecap="round" />
    </svg>
  );
}

export function DocumentIcon({ className = "size-4", label }: StrokeIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden={label ? undefined : true}
      aria-label={label}
    >
      <path d="M4.5 2.5h5l3 3v8a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1Z" strokeLinejoin="round" />
      <path d="M9.5 2.5v3h3M6 9h4M6 11.5h4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ShieldIcon({ className = "size-4", label }: StrokeIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden={label ? undefined : true}
      aria-label={label}
    >
      <path
        d="M8 2.5 13 4.5v3.75c0 3.1-2.05 5.35-5 6.25-2.95-.9-5-3.15-5-6.25V4.5L8 2.5Z"
        strokeLinejoin="round"
      />
      <path d="M6 8.1 7.4 9.5 10.2 6.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
