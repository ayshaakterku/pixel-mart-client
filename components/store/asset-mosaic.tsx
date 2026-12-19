import {
  BookOpen,
  Code2,
  LayoutTemplate,
  Palette,
  PanelsTopLeft,
  Presentation,
  type LucideIcon,
} from "lucide-react";

type AssetTile = {
  label: string;
  note: string;
  icon: LucideIcon;
  surface: string;
  preview: "browser" | "swatches" | "code" | "shapes" | "text" | "slides";
};

const assetTiles: AssetTile[] = [
  {
    label: "Website templates",
    note: "Next.js, Astro, HTML",
    icon: LayoutTemplate,
    surface: "bg-card",
    preview: "browser",
  },
  {
    label: "UI kits",
    note: "Figma, Tailwind systems",
    icon: PanelsTopLeft,
    surface: "bg-secondary/60",
    preview: "swatches",
  },
  {
    label: "Source code",
    note: "SaaS starters, bots, plugins",
    icon: Code2,
    surface: "bg-brand/6",
    preview: "code",
  },
  {
    label: "Illustrations",
    note: "SVG and PNG packs",
    icon: Palette,
    surface: "bg-secondary/60",
    preview: "shapes",
  },
  {
    label: "E-books",
    note: "Practical PDF guides",
    icon: BookOpen,
    surface: "bg-brand/6",
    preview: "text",
  },
  {
    label: "Presentation decks",
    note: "Keynote and Slides",
    icon: Presentation,
    surface: "bg-card",
    preview: "slides",
  },
];

function TilePreview({ type }: { type: AssetTile["preview"] }) {
  if (type === "browser") {
    return (
      <div className="overflow-hidden rounded-lg border border-border bg-background/80">
        <div className="flex items-center gap-1 border-b border-border px-2 py-1.5">
          <span className="size-1.5 rounded-full bg-brand/70" />
          <span className="size-1.5 rounded-full bg-gold/80" />
          <span className="size-1.5 rounded-full bg-moss/70" />
        </div>
        <div className="space-y-1.5 p-2.5">
          <div className="h-2 w-3/4 rounded-full bg-foreground/20" />
          <div className="h-1.5 w-full rounded-full bg-foreground/10" />
          <div className="h-1.5 w-2/3 rounded-full bg-foreground/10" />
        </div>
      </div>
    );
  }
  if (type === "swatches") {
    return (
      <div className="flex items-center gap-2">
        {["bg-brand", "bg-gold", "bg-moss", "bg-primary/70", "bg-background border border-border"].map(
          (tone) => (
            <span key={tone} className={`size-5 rounded-full ${tone}`} />
          ),
        )}
        <div className="ml-auto h-5 w-12 rounded-lg border border-border bg-background/80" />
      </div>
    );
  }
  if (type === "code") {
    return (
      <div className="space-y-1.5 rounded-lg border border-border bg-primary/95 p-2.5">
        <div className="h-1.5 w-1/2 rounded-full bg-brand/80" />
        <div className="h-1.5 w-4/5 rounded-full bg-primary-foreground/30" />
        <div className="h-1.5 w-3/5 rounded-full bg-primary-foreground/20" />
        <div className="h-1.5 w-2/3 rounded-full bg-moss/70" />
      </div>
    );
  }
  if (type === "shapes") {
    return (
      <div className="flex items-center gap-2.5">
        <span className="size-8 rounded-full bg-brand/25 ring-1 ring-brand/40" />
        <span className="size-8 rotate-12 rounded-lg bg-gold/30 ring-1 ring-gold/50" />
        <span className="h-8 w-10 rounded-2xl bg-moss/20 ring-1 ring-moss/40" />
      </div>
    );
  }
  if (type === "text") {
    return (
      <div className="flex items-stretch gap-2.5">
        <div className="flex w-8 flex-col items-center justify-center rounded-r-lg rounded-l-sm border border-border bg-background/80">
          <span className="h-4 w-0.5 bg-brand/70" />
        </div>
        <div className="flex-1 space-y-1.5 rounded-lg border border-border bg-background/80 p-2.5">
          <div className="h-2 w-2/3 rounded-full bg-foreground/20" />
          <div className="h-1.5 w-full rounded-full bg-foreground/10" />
          <div className="h-1.5 w-full rounded-full bg-foreground/10" />
          <div className="h-1.5 w-4/5 rounded-full bg-foreground/10" />
        </div>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <div className="flex h-10 flex-1 flex-col justify-between rounded-lg border border-border bg-background/80 p-2">
        <div className="h-1.5 w-2/3 rounded-full bg-brand/60" />
        <div className="h-1.5 w-4/5 rounded-full bg-foreground/15" />
      </div>
      <div className="flex h-10 flex-1 flex-col justify-between rounded-lg border border-border bg-background/80 p-2">
        <div className="h-1.5 w-1/2 rounded-full bg-moss/70" />
        <div className="h-1.5 w-3/4 rounded-full bg-foreground/15" />
      </div>
    </div>
  );
}

export function AssetMosaic() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4">
      {assetTiles.map((tile) => {
        const Icon = tile.icon;
        return (
          <div
            key={tile.label}
            className={`surface-card flex min-h-40 flex-col justify-between gap-4 p-4 transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-lift sm:min-h-44 sm:p-5 ${tile.surface}`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary/8 text-brand">
                <Icon aria-hidden="true" className="size-4" />
              </span>
              <span className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                Digital
              </span>
            </div>
            <TilePreview type={tile.preview} />
            <div>
              <p className="text-sm leading-snug font-semibold text-foreground">{tile.label}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{tile.note}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
