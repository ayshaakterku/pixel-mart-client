import { ArrowRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type SearchFormProps = {
  /** Where the GET form submits. Defaults to the Explore page. */
  action?: string;
  id?: string;
  name?: string;
  defaultValue?: string;
  placeholder?: string;
  buttonLabel?: string;
  /** Extra current params to preserve while searching (page is intentionally reset). */
  hiddenFields?: Record<string, string | undefined>;
  className?: string;
  inputClassName?: string;
  size?: "default" | "lg";
  ariaLabel?: string;
};

/**
 * Reusable storefront search form. Submits as a normal GET request so the
 * keyword lives in the URL and the results are fetched by the server.
 */
export function SearchForm({
  action = "/explore",
  id = "store-search",
  name = "q",
  defaultValue = "",
  placeholder = "Search products, tags, software or creators...",
  buttonLabel = "Search",
  hiddenFields,
  className,
  inputClassName,
  size = "lg",
  ariaLabel = "Search digital products",
}: SearchFormProps) {
  const hiddenEntries = Object.entries(hiddenFields ?? {}).filter(
    ([, value]) => typeof value === "string" && value.length > 0,
  );

  return (
    <form
      action={action}
      method="get"
      role="search"
      className={cn("flex w-full flex-col gap-2 sm:flex-row", className)}
    >
      {hiddenEntries.map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      <div className="relative min-w-0 flex-1">
        <label htmlFor={id} className="sr-only">
          {ariaLabel}
        </label>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          id={id}
          name={name}
          type="search"
          defaultValue={defaultValue}
          placeholder={placeholder}
          maxLength={100}
          className={cn(size === "lg" ? "h-11 pl-10" : "pl-10", inputClassName)}
        />
      </div>
      <Button type="submit" variant="brand" size={size}>
        {buttonLabel}
        <ArrowRight aria-hidden="true" className="size-4" />
      </Button>
    </form>
  );
}
