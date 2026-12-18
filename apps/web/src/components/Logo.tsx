// Rikingo logo: plum medallion with a gold "R" monogram, plus the wordmark.
// The R's stem is a needle; gold thread from its eye loops into the bowl and
// sweeps into the leg, ending in a curl. A blush sparkle sits top right.
// The same mark is the favicon (src/app/icon.svg); keep the two in step.
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden>
      <circle cx="32" cy="32" r="31" fill="#5B1E4D" />
      <circle cx="32" cy="32" r="27" fill="none" stroke="#C8A04A" strokeWidth="1.5" />
      <path d="M23.2 17.5Q25 12.5 26.8 17.5L26.6 44.5 25 51 23.4 44.5Z" fill="#C8A04A" />
      <ellipse cx="25" cy="18.6" rx=".75" ry="2.1" fill="#5B1E4D" />
      <g fill="none" stroke="#C8A04A" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M26.2 19C34 13.5 43 16 42 24 41.5 30 34 33 26.6 33" />
        <path d="M30.5 33C35 35 37 41 41 46 43 48.6 46.6 48 46.6 45.4 46.6 43.4 44 43.4 43.6 45" />
      </g>
      <path d="M46 11.5l1.1 3.1 3.1 1.1-3.1 1.1-1.1 3.1-1.1-3.1-3.1-1.1 3.1-1.1z" fill="#F6E1DC" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-3">
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="font-display text-2xl">Rikingo</span>
        <span className="mt-1 text-[13px] text-accent">boutique</span>
      </span>
    </span>
  );
}
