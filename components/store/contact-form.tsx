"use client";

import { CheckCircle2, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { siteConfig } from "@/lib/site";

type ContactFormValues = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

const initialValues: ContactFormValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactForm() {
  const [values, setValues] = useState<ContactFormValues>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormValues, string>>>({});
  const [prepared, setPrepared] = useState(false);

  function update<K extends keyof ContactFormValues>(key: K, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    setPrepared(false);
  }

  function validate(): boolean {
    const next: Partial<Record<keyof ContactFormValues, string>> = {};
    if (values.name.trim().length < 2) next.name = "Please tell us your name.";
    if (!EMAIL_PATTERN.test(values.email.trim())) next.email = "Enter a valid email address.";
    if (values.subject.trim().length < 3) next.subject = "Add a short subject.";
    if (values.message.trim().length < 10) {
      next.message = "Add a little more detail (at least 10 characters).";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validate()) return;

    const body = `${values.message.trim()}\n\n— ${values.name.trim()} (${values.email.trim()})`;
    const mailto = `mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(
      values.subject.trim(),
    )}&body=${encodeURIComponent(body)}`;

    window.location.href = mailto;
    setPrepared(true);
    toast.success("Your email app should open with the message ready to send.");
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="surface-card space-y-4 p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="contact-name">Name</Label>
          <Input
            id="contact-name"
            autoComplete="name"
            value={values.name}
            onChange={(event) => update("name", event.target.value)}
            aria-invalid={errors.name ? "true" : undefined}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
          />
          {errors.name ? (
            <p id="contact-name-error" className="text-xs text-destructive">
              {errors.name}
            </p>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="contact-email">Email</Label>
          <Input
            id="contact-email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(event) => update("email", event.target.value)}
            aria-invalid={errors.email ? "true" : undefined}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
          />
          {errors.email ? (
            <p id="contact-email-error" className="text-xs text-destructive">
              {errors.email}
            </p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="contact-subject">Subject</Label>
        <Input
          id="contact-subject"
          placeholder="Order help, selling on PixelMart, partnership..."
          value={values.subject}
          onChange={(event) => update("subject", event.target.value)}
          aria-invalid={errors.subject ? "true" : undefined}
          aria-describedby={errors.subject ? "contact-subject-error" : undefined}
        />
        {errors.subject ? (
          <p id="contact-subject-error" className="text-xs text-destructive">
            {errors.subject}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="contact-message">Message</Label>
        <Textarea
          id="contact-message"
          rows={6}
          placeholder="Tell us what you need help with..."
          value={values.message}
          onChange={(event) => update("message", event.target.value)}
          aria-invalid={errors.message ? "true" : undefined}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
        />
        {errors.message ? (
          <p id="contact-message-error" className="text-xs text-destructive">
            {errors.message}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button type="submit" size="lg">
          <Send aria-hidden="true" className="size-4" />
          Open email draft
        </Button>
        <p className="text-xs leading-relaxed text-muted-foreground">
          This opens your default mail app with the message filled in for{" "}
          <a
            href={`mailto:${siteConfig.contact.email}`}
            className="font-medium text-brand underline-offset-4 hover:underline"
          >
            {siteConfig.contact.email}
          </a>
          .
        </p>
      </div>

      {prepared ? (
        <p
          role="status"
          className="flex items-start gap-2 rounded-xl border border-moss/25 bg-moss/8 px-3.5 py-2.5 text-sm text-moss"
        >
          <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          Email draft prepared. If nothing opened, write to {siteConfig.contact.email} directly.
        </p>
      ) : null}
    </form>
  );
}
