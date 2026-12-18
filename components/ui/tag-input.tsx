"use client";

import { Plus, X } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type TagInputProps = {
  id?: string;
  value: string[];
  onChange: (tags: string[]) => void;
  maxTags?: number;
  maxLength?: number;
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
};

function normalizeTag(raw: string): string {
  return raw.trim().replace(/\s+/g, " ").toLowerCase();
}

/** Comma/Enter tag editor with duplicate protection and a tag counter. */
export function TagInput({
  id,
  value,
  onChange,
  maxTags = 10,
  maxLength = 24,
  placeholder = "Type a tag and press Enter",
  disabled = false,
  invalid = false,
}: TagInputProps) {
  const [draft, setDraft] = useState("");
  const atLimit = value.length >= maxTags;

  function addTags(raw: string) {
    const candidates = raw
      .split(",")
      .map(normalizeTag)
      .filter(Boolean);
    if (candidates.length === 0) return;

    const next = [...value];
    for (const candidate of candidates) {
      const tag = candidate.slice(0, maxLength);
      if (next.length >= maxTags) break;
      if (!next.includes(tag)) next.push(tag);
    }
    if (next.length !== value.length) onChange(next);
    setDraft("");
  }

  function removeTag(tag: string) {
    onChange(value.filter((item) => item !== tag));
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addTags(draft);
      return;
    }
    if (event.key === "Backspace" && draft === "" && value.length > 0) {
      const last = value[value.length - 1];
      if (last) removeTag(last);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          id={id}
          value={draft}
          maxLength={maxLength * 3}
          disabled={disabled || atLimit}
          placeholder={atLimit ? `Maximum of ${maxTags} tags reached` : placeholder}
          aria-invalid={invalid ? "true" : undefined}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => {
            if (draft.trim()) addTags(draft);
          }}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9 shrink-0 px-3"
          disabled={disabled || atLimit || draft.trim() === ""}
          onClick={() => addTags(draft)}
        >
          <Plus className="size-4" />
          Add
        </Button>
      </div>
      {value.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {value.map((tag) => (
            <Badge key={tag} variant="secondary" className="gap-1 py-1 pl-2.5 pr-1">
              <span className="max-w-[180px] truncate">{tag}</span>
              <button
                type="button"
                aria-label={`Remove tag ${tag}`}
                disabled={disabled}
                className="rounded-full p-0.5 transition-colors hover:bg-foreground/10 disabled:pointer-events-none"
                onClick={() => removeTag(tag)}
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      ) : null}
      <p className="text-xs text-muted-foreground">
        {value.length}/{maxTags} tags · press Enter or comma to add. Tags help buyers find your
        product in search.
      </p>
    </div>
  );
}
