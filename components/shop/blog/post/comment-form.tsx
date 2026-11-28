"use client";

import { MessageSquarePlusIcon } from "lucide-react";
import { startTransition, useActionState, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { BottomSheet } from "@/components/shared/bottom-sheet";
import { FormAlert, FormField, SubmitButton, TextInput, inputClass } from "@/components/shared/form-field";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { getCommentToken, submitComment } from "@/lib/actions/blog";
import { blogContent } from "@/lib/config/blog";
import { cn } from "@/lib/utils";

const c = blogContent.comments;
const REMEMBER_KEY = "ecofy_comment_author";
const noopSubscribe = () => () => {};
const readSaved = () => {
  try {
    return localStorage.getItem(REMEMBER_KEY);
  } catch {
    return null; // storage blocked
  }
};

/**
 * "Leave a Comment" (Single Blog.png): inline from laptop; below laptop a "Leave a
 * comment" button opens it in a bottom sheet (app pattern). Each instance has its
 * own ids (useId), so both can exist on the page.
 */
export function CommentComposer({ postId }: { postId: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="hidden laptop:block">
        <h2 className="text-h3 font-medium text-foreground">{c.formTitle}</h2>
        <CommentForm postId={postId} className="mt-4" />
      </div>
      <div className="laptop:hidden">
        <BottomSheet
          title={c.formTitle}
          description={c.privacy}
          open={open}
          onOpenChange={setOpen}
          appHandle
          closeButton
          trigger={
            <button
              type="button"
              className="press inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary-strong px-6 text-copy font-semibold text-primary-strong-foreground"
            >
              <MessageSquarePlusIcon aria-hidden className="size-5" />
              {c.openSheet}
            </button>
          }
        >
          <div className="overflow-y-auto px-safe-gutter pb-6">
            <CommentForm postId={postId} />
          </div>
        </BottomSheet>
      </div>
    </>
  );
}

/**
 * Guest comment form. Server action `submitComment` (zod, honeypot, IP rate limit,
 * signed time-to-submit token fetched on first focus); the comment is PENDING until
 * approved, so success says it's awaiting moderation. "Save my name and email…"
 * keeps them in localStorage on this device only.
 */
export function CommentForm({ postId, className }: { postId: string; className?: string }) {
  const id = useId();
  const [state, dispatch, pending] = useActionState(submitComment, null);
  const formRef = useRef<HTMLFormElement>(null);
  const token = useRef<Promise<string> | null>(null);
  // A remembered name / email (client only: localStorage; null on the server).
  const saved = useSyncExternalStore(noopSubscribe, readSaved, () => null);
  const [choice, setRemember] = useState<boolean | null>(null);
  const remember = choice ?? saved !== null;

  // Prefill the uncontrolled inputs once the saved value is known.
  useEffect(() => {
    const form = formRef.current;
    if (!saved || !form) return;
    try {
      const v = JSON.parse(saved) as { name?: string; email?: string };
      const name = form.elements.namedItem("name") as HTMLInputElement;
      const email = form.elements.namedItem("email") as HTMLInputElement;
      if (!name.value) name.value = v.name ?? "";
      if (!email.value) email.value = v.email ?? "";
    } catch {
      // corrupt value: ignore
    }
  }, [saved]);

  useEffect(() => {
    if (!state?.ok) return;
    const body = formRef.current?.elements.namedItem("body") as HTMLTextAreaElement | null;
    if (body) body.value = "";
    token.current = null; // a fresh token for the next comment
  }, [state]);

  const ensureToken = () => (token.current ??= getCommentToken().catch(() => ""));

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    fd.set("token", await ensureToken());
    try {
      if (remember) localStorage.setItem(REMEMBER_KEY, JSON.stringify({ name: fd.get("name"), email: fd.get("email") }));
      else localStorage.removeItem(REMEMBER_KEY);
    } catch {
      // ignore
    }
    startTransition(() => dispatch(fd));
  }

  const errors = state && !state.ok ? state.fieldErrors : undefined;
  const err = (k: string) => errors?.[k]?.[0];
  const formError = state && !state.ok && !state.fieldErrors ? state.error : null;
  const field = (name: string) => ({
    id: `${id}-${name}`,
    name,
    required: true,
    "aria-invalid": !!err(name),
    "aria-describedby": err(name) ? `${id}-${name}-error` : undefined,
  });

  return (
    <form ref={formRef} onSubmit={onSubmit} onFocusCapture={() => void ensureToken()} noValidate className={cn("relative flex flex-col gap-4", className)}>
      <input type="hidden" name="postId" value={postId} />
      <div className="grid gap-4 tablet:grid-cols-2">
        <FormField label={c.name} htmlFor={`${id}-name`} error={err("name")} errorId={`${id}-name-error`}>
          <TextInput {...field("name")} autoComplete="name" maxLength={80} placeholder="Your name" />
        </FormField>
        <FormField label={c.email} htmlFor={`${id}-email`} error={err("email")} errorId={`${id}-email-error`}>
          <TextInput
            {...field("email")}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={254}
            placeholder="you@example.com"
          />
        </FormField>
      </div>
      <FormField label={c.message} htmlFor={`${id}-body`} error={err("body")} errorId={`${id}-body-error`}>
        <textarea {...field("body")} rows={3} maxLength={2000} placeholder={c.messagePlaceholder} className={cn(inputClass, "h-auto min-h-24.5 resize-y py-3.5")} />
      </FormField>
      {/* Honeypot: off-screen and out of the tab order; people never fill it. */}
      <div aria-hidden className="absolute -left-[625rem] size-px overflow-hidden">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <Label className="tap-target flex cursor-pointer items-start gap-2 text-copy font-normal text-text-body">
        <Checkbox checked={remember} onCheckedChange={(v) => setRemember(v === true)} className="mt-px size-5 rounded-sm" />
        {c.remember}
      </Label>
      {formError && <FormAlert tone="error">{formError}</FormAlert>}
      {state?.ok && <FormAlert tone="success">{state.data.message}</FormAlert>}
      <SubmitButton
        pending={pending}
        pendingLabel="Posting…"
        className="mt-1 w-full bg-primary-strong tablet:w-auto tablet:self-start laptop:h-12.75 laptop:bg-primary laptop:px-10 laptop:text-copy"
      >
        {c.submit}
      </SubmitButton>
    </form>
  );
}
