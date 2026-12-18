import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  /** Use the light mark when placed on a dark surface (footer, sidebar). */
  inverted?: boolean;
  showWordmark?: boolean;
  wordmarkClassName?: string;
};

const INK = "oklch(0.25 0.014 55)";
const PAPER = "oklch(0.975 0.01 84)";
const EMBER = "oklch(0.6 0.2 34)";

export function LogoMark({
  inverted = false,
  className,
}: {
  inverted?: boolean;
  className?: string;
}) {
  const box = inverted ? PAPER : INK;
  const glyph = inverted ? INK : PAPER;

  return (
    <svg
      viewBox="0 0 40 40"
      role="img"
      aria-label="PixelMart logo"
      className={cn("size-9 shrink-0", className)}
    >
      <rect width="40" height="40" rx="11" fill={box} />
      <text
        x="9"
        y="28"
        fill={glyph}
        style={{
          fontFamily: "var(--font-fraunces), Georgia, serif",
          fontSize: "23px",
          fontWeight: 600,
        }}
      >
        P
      </text>
      <path
        d="M29 6.4c.72 2.62 1.9 3.8 4.52 4.52-2.62.72-3.8 1.9-4.52 4.52-.72-2.62-1.9-3.8-4.52-4.52 2.62-.72 3.8-1.9 4.52-4.52Z"
        fill={EMBER}
      />
    </svg>
  );
}

export function Logo({
  className,
  inverted = false,
  showWordmark = true,
  wordmarkClassName,
}: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark inverted={inverted} />
      {showWordmark ? (
        <span
          className={cn(
            "font-display text-[1.375rem] leading-none font-semibold tracking-tight",
            inverted ? "text-[oklch(0.975_0.01_84)]" : "text-foreground",
            wordmarkClassName
          )}
        >
          Pixel<span className={inverted ? "text-[oklch(0.75_0.16_40)]" : "text-brand"}>Mart</span>
        </span>
      ) : null}
    </span>
  );
}

/** X (formerly Twitter) brand mark — the current rebrand, not the old bird. */
export function XLogoIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-4", className)}>
      <path
        fill="currentColor"
        d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"
      />
    </svg>
  );
}

export function GithubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-4", className)}>
      <path
        fill="currentColor"
        d="M12 .5a12 12 0 0 0-3.79 23.39c.6.1.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.65 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.81 5.63-5.49 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.69.83.58A12 12 0 0 0 12 .5Z"
      />
    </svg>
  );
}

export function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-4", className)}>
      <path
        fill="currentColor"
        d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.55V9h3.57v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"
      />
    </svg>
  );
}
