"use client";

import type { Editor } from "@tiptap/react";
import { useId, useState } from "react";
import { fieldInput, FieldError } from "@/components/admin/products/form/fields";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";

/**
 * Add / edit / remove a link in a Tiptap editor, in the shared ConfirmDialog
 * (no `window.prompt`). ProseMirror keeps the selection while the modal has
 * focus; `chain().focus()` restores it when the link is applied.
 *
 * Accepts https / http / mailto URLs, site paths (`/shop`) and `#anchors`; a bare
 * domain (`example.com`) gets `https://`.
 */
export function useLinkDialog(editor: Editor | null) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [had, setHad] = useState(false);
  const [error, setError] = useState<string>();
  const id = useId();

  const show = () => {
    if (!editor) return;
    const prev = editor.getAttributes("link").href as string | undefined;
    setValue(prev ?? "");
    setHad(!!prev);
    setError(undefined);
    setOpen(true);
  };

  const apply = () => {
    if (!editor) return;
    const href = normalizeHref(value);
    if (href === null) {
      setError("Enter a full URL (https://…), an email link (mailto:…) or a site path (/…).");
      return false;
    }
    const chain = editor.chain().focus().extendMarkRange("link");
    if (href === "") chain.unsetLink().run();
    else chain.setLink({ href }).run();
  };

  const remove = () => {
    editor?.chain().focus().extendMarkRange("link").unsetLink().run();
    setOpen(false);
  };

  const dialog = (
    <ConfirmDialog
      open={open}
      onOpenChange={setOpen}
      title={had ? "Edit link" : "Add link"}
      description="Links to other sites open in a new tab on the store."
      tone="default"
      confirmLabel={had ? "Update link" : "Add link"}
      onConfirm={apply}
    >
      <form
        className="flex flex-col gap-2"
        onSubmit={(e) => {
          // The modal is portaled, but React still bubbles to the page's own <form>.
          e.preventDefault();
          e.stopPropagation();
          if (apply() !== false) setOpen(false);
        }}
      >
        <label htmlFor={id} className="text-copy font-medium text-foreground">
          URL
        </label>
        <input
          id={id}
          autoFocus
          type="text"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          placeholder="https://"
          value={value}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => {
            setValue(e.target.value);
            setError(undefined);
          }}
          className={fieldInput}
        />
        <FieldError id={`${id}-error`} message={error} />
        {had && (
          <button type="button" onClick={remove} className="tap-target self-start text-copy font-medium text-sale underline-offset-4 hover:underline">
            Remove link
          </button>
        )}
      </form>
    </ConfirmDialog>
  );

  return { show, dialog };
}

/** "" = remove; null = invalid. */
function normalizeHref(raw: string): string | null {
  const v = raw.trim();
  if (v === "") return "";
  if (v.startsWith("/") || v.startsWith("#")) return v.startsWith("//") ? null : v;
  if (/^mailto:[^\s@]+@[^\s@]+$/i.test(v)) return v;
  const withScheme = /^[a-z][a-z\d+.-]*:/i.test(v) ? v : `https://${v}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (!url.hostname.includes(".")) return null;
    return url.toString();
  } catch {
    return null;
  }
}
