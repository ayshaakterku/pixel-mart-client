import { LogoMark } from "@/components/brand/logo";

export function AuthLoading({ label = "Checking your session…" }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center"
    >
      <span className="animate-pulse">
        <LogoMark className="size-11" />
      </span>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}
