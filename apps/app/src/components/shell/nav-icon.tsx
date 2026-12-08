type NavIconProps = {
  name: "hub" | "home" | "portfolio" | "escrow" | "settings";
  active?: boolean;
};

export function NavIcon({ name, active = false }: NavIconProps) {
  const className = ["size-4", active ? "text-white" : "text-muted"].join(" ");

  if (name === "hub") {
    return (
      <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        <circle cx="8" cy="8" r="5.4" />
        <path d="M8 4.2v3.1l2.2 1.3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (name === "home") {
    return (
      <svg viewBox="0 0 16 16" className={className} fill="currentColor" aria-hidden>
        <path d="M8 1.6 1.8 6.8V14h4.6V9.4h3.2V14h4.6V6.8L8 1.6Zm0 1.9 4.4 3.7V12.7h-2.1V8.1H5.7v4.6H3.6V7.2L8 3.5Z" />
      </svg>
    );
  }

  if (name === "portfolio") {
    return (
      <svg viewBox="0 0 16 16" className={className} fill="currentColor" aria-hidden>
        <path d="M3 2.5h4.2v4.2H3V2.5Zm5.8 0H13v4.2H8.8V2.5ZM3 9.3h4.2V13.5H3V9.3Zm5.8 0H13v4.2H8.8V9.3Z" />
      </svg>
    );
  }

  if (name === "escrow") {
    return (
      <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        <path d="M8 2.2 3 4.3v3.4c0 3.1 2.1 5.9 5 6.9 2.9-1 5-3.8 5-6.9V4.3L8 2.2Z" strokeLinejoin="round" />
        <path d="M6.1 8.1 7.4 9.4 10.1 6.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <circle cx="8" cy="8" r="2.2" />
      <path
        d="M8 2.4v1.3M8 12.3v1.3M2.4 8h1.3M12.3 8h1.3M4.1 4.1l.9.9M11 11l.9.9M11.9 4.1l-.9.9M5 11l-.9.9"
        strokeLinecap="round"
      />
    </svg>
  );
}
