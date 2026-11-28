"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { FormAlert, FormField, SubmitButton, TextInput, inputClass } from "@/components/shared/form-field";
import { useKeptForm } from "@/components/shared/use-kept-form";
import { sendContactMessage } from "@/lib/actions/contact";
import { contactCopy } from "@/lib/config/contact";
import { cn } from "@/lib/utils";

const f = contactCopy.fields;

/**
 * Contact.png "Just Say Hello" form: name | email, subject, message, pill submit.
 * Placeholder-style fields (labels for screen readers only), as in the PNG.
 * Keeps what was typed after an error; resets and toasts on success.
 */
export function ContactForm() {
  const { state, pending, onSubmit, err, formError } = useKeptForm(sendContactMessage);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok) {
      toast.success(contactCopy.success);
      formRef.current?.reset();
    }
  }, [state]);

  const field = (name: keyof typeof f) => ({
    id: `contact-${name}`,
    name,
    placeholder: f[name].placeholder,
    required: true,
    "aria-invalid": !!err(name),
    "aria-describedby": err(name) ? `contact-${name}-error` : undefined,
  });

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="mt-5 flex flex-col gap-4 laptop:mt-6">
      {formError && <FormAlert tone="error">{formError}</FormAlert>}
      <div className="grid gap-4 tablet:grid-cols-2">
        <FormField label={f.name.label} htmlFor="contact-name" hideLabel error={err("name")} errorId="contact-name-error">
          <TextInput {...field("name")} autoComplete="name" maxLength={80} />
        </FormField>
        <FormField label={f.email.label} htmlFor="contact-email" hideLabel error={err("email")} errorId="contact-email-error">
          <TextInput {...field("email")} type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} maxLength={254} />
        </FormField>
      </div>
      <FormField label={f.subject.label} htmlFor="contact-subject" hideLabel error={err("subject")} errorId="contact-subject-error">
        <TextInput {...field("subject")} maxLength={120} />
      </FormField>
      <FormField label={f.message.label} htmlFor="contact-message" hideLabel error={err("message")} errorId="contact-message-error">
        <textarea {...field("message")} rows={3} maxLength={2000} className={cn(inputClass, "h-auto min-h-24.5 resize-y py-3.5")} />
      </FormField>
      {/* Honeypot: off-screen and out of the tab order; people never fill it. */}
      <div aria-hidden className="absolute -left-[625rem] size-px overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <SubmitButton
        pending={pending}
        pendingLabel={contactCopy.pending}
        className="mt-2 w-full bg-primary-strong tablet:w-auto tablet:self-start laptop:h-12.75 laptop:bg-primary laptop:px-10 laptop:text-lead"
      >
        {contactCopy.cta}
      </SubmitButton>
    </form>
  );
}
