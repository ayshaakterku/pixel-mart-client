"use client";

import Link from "next/link";

/**
 * Root-layout error boundary. `app/error.tsx` cannot catch errors thrown in
 * the root layout, so Next.js replaces the document with this component.
 * It must render its own <html>/<body>, styles and retry button.
 */
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const digest =
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof (error as { digest?: unknown }).digest === "string"
      ? (error as { digest: string }).digest
      : null;

  return (
    <html lang="en">
      <body>
        <title>Something went wrong · PixelMart</title>
        <style>{GLOBAL_ERROR_CSS}</style>
        <main className="pm-global-error">
          <span className="pm-global-error__icon" aria-hidden="true">
            !
          </span>
          <p className="pm-global-error__eyebrow">Something went wrong</p>
          <h1>We hit an unexpected snag.</h1>
          <p className="pm-global-error__copy">
            The page could not be loaded. This is usually temporary — try again, and if it keeps
            happening come back in a few minutes.
          </p>
          {digest ? <p className="pm-global-error__digest">Reference: {digest}</p> : null}
          <div className="pm-global-error__actions">
            <button type="button" className="pm-global-error__button" onClick={() => retry()}>
              Try again
            </button>
            <Link href="/" className="pm-global-error__link">
              Back to home
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}

const GLOBAL_ERROR_CSS = `
  * { box-sizing: border-box; }
  html, body { margin: 0; min-height: 100%; }
  body {
    background: #f5f1e8;
    color: #2b241d;
    font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .pm-global-error {
    display: flex;
    min-height: 100vh;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 4rem 1rem;
    text-align: center;
  }
  .pm-global-error__icon {
    display: inline-flex;
    width: 3.5rem;
    height: 3.5rem;
    align-items: center;
    justify-content: center;
    border-radius: 1rem;
    background: #f6e2d8;
    color: #9f2d20;
    font-size: 1.5rem;
    font-weight: 700;
  }
  .pm-global-error__eyebrow {
    margin: 1.5rem 0 0;
    color: #9f2d20;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.18em;
    text-transform: uppercase;
  }
  .pm-global-error h1 {
    margin: 0.75rem 0 0;
    font-family: Georgia, "Times New Roman", serif;
    font-size: clamp(1.9rem, 4vw, 3rem);
    line-height: 1.1;
    letter-spacing: -0.02em;
  }
  .pm-global-error__copy {
    margin: 1rem 0 0;
    max-width: 28rem;
    color: #6b5f52;
    font-size: 0.875rem;
    line-height: 1.7;
  }
  .pm-global-error__digest {
    margin: 0.5rem 0 0;
    color: #8a7d6d;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 0.75rem;
  }
  .pm-global-error__actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    margin-top: 2rem;
  }
  .pm-global-error__button,
  .pm-global-error__link {
    display: inline-flex;
    min-height: 2.5rem;
    align-items: center;
    justify-content: center;
    border-radius: 0.75rem;
    padding: 0.5rem 1rem;
    font: inherit;
    font-size: 0.875rem;
    font-weight: 600;
    text-decoration: none;
    cursor: pointer;
  }
  .pm-global-error__button {
    border: 1px solid #2b241d;
    background: #2b241d;
    color: #f9f6ef;
  }
  .pm-global-error__link {
    border: 1px solid #d8cec0;
    background: transparent;
    color: #2b241d;
  }
  .pm-global-error__button:focus-visible,
  .pm-global-error__link:focus-visible {
    outline: 2px solid #b4532a;
    outline-offset: 2px;
  }
  @media (prefers-reduced-motion: reduce) {
    * { transition: none !important; animation: none !important; }
  }
`;
