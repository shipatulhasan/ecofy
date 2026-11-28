"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { subscribeNewsletter } from "@/lib/actions/newsletter";
import { cn } from "@/lib/utils";

/**
 * Email field + "Subscribe" (server action + zod; works before hydration too).
 * Laptop+: the PNG's joined pill. Below laptop: the app card's separate white
 * field and green button (designs/mobile/HomeFeed.dc.html), on the dark card.
 */
export function NewsletterForm({
  placeholder,
  cta,
  className,
}: {
  placeholder: string;
  cta: string;
  className?: string;
}) {
  const [state, action, pending] = useActionState(subscribeNewsletter, null);
  const formRef = useRef<HTMLFormElement>(null);
  const fieldError = state && !state.ok ? (state.fieldErrors?.email?.[0] ?? state.error) : null;

  useEffect(() => {
    if (state?.ok) {
      toast.success("Thanks for subscribing!");
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form ref={formRef} action={action} noValidate className={cn("w-full", className)}>
      <div
        className={cn(
          "flex h-11.5 w-full items-center gap-2 laptop:h-13 laptop:gap-0 laptop:rounded-full laptop:border laptop:bg-background laptop:pl-6 laptop:focus-within:border-primary",
          fieldError ? "laptop:border-destructive" : "laptop:border-border",
        )}
      >
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder={placeholder}
          aria-invalid={!!fieldError}
          aria-describedby={fieldError ? "newsletter-error" : undefined}
          className="h-full min-w-0 flex-1 rounded-xl bg-background px-3.5 text-copy text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary aria-invalid:ring-2 aria-invalid:ring-sale laptop:h-auto laptop:rounded-none laptop:bg-transparent laptop:px-0 laptop:text-lead laptop:focus-visible:ring-0 laptop:aria-invalid:ring-0"
        />
        <button
          type="submit"
          disabled={pending}
          className="h-full shrink-0 rounded-xl bg-primary px-4 text-copy font-semibold text-on-primary transition-colors disabled:opacity-70 laptop:-mr-px laptop:rounded-full laptop:px-10 laptop:text-lead laptop:text-primary-foreground laptop:hover:bg-brand-dark"
        >
          {pending ? "Subscribing…" : cta}
        </button>
      </div>
      <p id="newsletter-error" role="alert" className="mt-1.5 text-caption text-sale-soft empty:hidden laptop:min-h-5 laptop:pl-6 laptop:text-destructive laptop:empty:block">
        {fieldError}
      </p>
    </form>
  );
}
