import Image from "next/image";
import { cn } from "@/lib/utils";

type UserAvatarProps = {
  name: string;
  image?: string | null;
  className?: string;
};

function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "PM"
  );
}

/** Round avatar with graceful initials fallback for creator and reviewer photos. */
export function UserAvatar({ name, image, className }: UserAvatarProps) {
  return (
    <span
      className={cn(
        "relative inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand/12 text-sm font-semibold text-brand ring-1 ring-border",
        className,
      )}
    >
      {image ? (
        <Image src={image} alt="" fill unoptimized sizes="80px" className="object-cover" />
      ) : (
        <span aria-hidden="true">{getInitials(name)}</span>
      )}
    </span>
  );
}
