"use client";

import Image from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import { EditorContent, mergeAttributes, Node, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  BoldIcon,
  CodeXmlIcon,
  GalleryHorizontalIcon,
  Heading2Icon,
  Heading3Icon,
  Heading4Icon,
  ImageUpIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  ListOrderedIcon,
  MinusIcon,
  QuoteIcon,
  Redo2Icon,
  TableIcon,
  Trash2Icon,
  Undo2Icon,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useUploader } from "@/components/admin/media/use-uploader";
import { useLinkDialog } from "@/components/admin/editor/link-dialog";
import { MediaPicker } from "@/components/admin/media/media-picker";
import type { MediaItem } from "@/lib/admin/media";
import { cn } from "@/lib/utils";

/**
 * Blog post body editor (Tiptap). Supports exactly what the storefront renders and
 * lib/blog/html.ts keeps: h2–h4, paragraphs, bold / italic, lists, blockquote, code
 * block, links, images (with their real width / height, for next/image), the 2-up
 * image grid (`div.post-gallery`), tables and dividers. The HTML is sanitized again
 * on save. Images are library uploads (Product Media), so their URLs stay stable.
 */

/** Images keep width / height (the sanitizer drops images without them). */
const PostImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: { default: null, parseHTML: (el) => el.getAttribute("width"), renderHTML: (a) => (a.width ? { width: a.width } : {}) },
      height: { default: null, parseHTML: (el) => el.getAttribute("height"), renderHTML: (a) => (a.height ? { height: a.height } : {}) },
    };
  },
}).configure({ inline: false, allowBase64: false });

/** Single Blog.png's 2-up image grid. */
const PostGallery = Node.create({
  name: "postGallery",
  group: "block",
  content: "image+",
  draggable: true,
  parseHTML: () => [{ tag: "div.post-gallery" }],
  renderHTML: ({ HTMLAttributes }) => ["div", mergeAttributes(HTMLAttributes, { class: "post-gallery" }), 0],
});

const imageAttrs = (m: MediaItem) => ({ src: m.url, alt: m.alt || "", width: m.width, height: m.height });

export function PostEditor({
  id,
  value,
  onChange,
  onBlur,
  invalid,
  describedBy,
  disabled,
  maxMb,
}: {
  id: string;
  value: string;
  onChange: (html: string) => void;
  onBlur?: () => void;
  invalid?: boolean;
  describedBy?: string;
  disabled?: boolean;
  maxMb: number;
}) {
  const editor = useEditor({
    immediatelyRender: false,
    editable: !disabled,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        strike: false,
        underline: false,
        link: { openOnClick: false, autolink: true, protocols: ["http", "https", "mailto"], defaultProtocol: "https" },
      }),
      PostImage,
      PostGallery,
      TableKit.configure({ table: { resizable: false } }),
    ],
    content: value,
    editorProps: {
      attributes: {
        id,
        role: "textbox",
        "aria-multiline": "true",
        "aria-labelledby": `${id}-label`,
        ...(describedBy && { "aria-describedby": describedBy }),
        ...(invalid && { "aria-invalid": "true" }),
        class:
          "post-prose min-h-80 px-4 py-4 text-foreground outline-none [&_.tableWrapper]:overflow-x-auto [&_.ProseMirror-selectednode]:ring-3 [&_.ProseMirror-selectednode]:ring-primary [&_.selectedCell]:bg-secondary",
      },
    },
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? "" : e.getHTML()),
    onBlur: () => onBlur?.(),
  });

  // External resets (load, save, discard) replace the content.
  useEffect(() => {
    if (editor && value !== (editor.isEmpty ? "" : editor.getHTML())) editor.commands.setContent(value, { emitUpdate: false });
  }, [editor, value]);
  useEffect(() => editor?.setEditable(!disabled), [editor, disabled]);

  const fileInput = useRef<HTMLInputElement>(null);
  const uploader = useUploader({
    scope: "library",
    maxMb,
    onUploaded: (m) => editor?.chain().focus().setImage(imageAttrs(m)).run(),
  });
  useEffect(() => {
    for (const t of uploader.tasks) if (t.status === "error") toast.error(`${t.file.name}: ${t.error}`);
  }, [uploader.tasks]);

  const insertImages = (items: MediaItem[]) => {
    if (!editor || items.length === 0) return;
    if (items.length === 1) editor.chain().focus().setImage(imageAttrs(items[0]!)).run();
    else
      editor
        .chain()
        .focus()
        .insertContent({ type: "postGallery", content: items.map((m) => ({ type: "image", attrs: imageAttrs(m) })) })
        .run();
  };

  return (
    <div
      className={cn(
        "relative rounded-lg border border-border bg-muted transition-colors focus-within:border-primary focus-within:bg-card focus-within:ring-3 focus-within:ring-primary/15",
        invalid && "border-destructive",
        disabled && "opacity-70",
      )}
    >
      {editor && (
        <Toolbar
          editor={editor}
          id={id}
          disabled={disabled}
          uploading={uploader.busy}
          onUpload={() => fileInput.current?.click()}
          library={(trigger) => (
            <MediaPicker
              trigger={trigger}
              attached={new Set()}
              onPick={insertImages}
              description="Pick one image to insert it, or several for a 2-up gallery."
            />
          )}
        />
      )}
      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          if (e.target.files?.length) uploader.addFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <EditorContent editor={editor} />
      {!editor && <div aria-hidden className="min-h-80" />}
    </div>
  );
}

function Toolbar({
  editor,
  id,
  disabled,
  uploading,
  onUpload,
  library,
}: {
  editor: Editor;
  id: string;
  disabled?: boolean;
  uploading: boolean;
  onUpload: () => void;
  library: (trigger: React.ReactElement) => React.ReactNode;
}) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      h4: e.isActive("heading", { level: 4 }),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      ul: e.isActive("bulletList"),
      ol: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      code: e.isActive("codeBlock"),
      link: e.isActive("link"),
      table: e.isActive("table"),
      undo: e.can().undo(),
      redo: e.can().redo(),
    }),
  });

  const link = useLinkDialog(editor);
  const setLink = link.show;

  const c = () => editor.chain().focus();
  const groups: { label: string; icon: React.ComponentType<{ className?: string }>; on?: boolean; off?: boolean; run: () => void }[][] = [
    [
      { label: "Heading", icon: Heading2Icon, on: s.h2, run: () => c().toggleHeading({ level: 2 }).run() },
      { label: "Subheading", icon: Heading3Icon, on: s.h3, run: () => c().toggleHeading({ level: 3 }).run() },
      { label: "Small heading", icon: Heading4Icon, on: s.h4, run: () => c().toggleHeading({ level: 4 }).run() },
    ],
    [
      { label: "Bold", icon: BoldIcon, on: s.bold, run: () => c().toggleBold().run() },
      { label: "Italic", icon: ItalicIcon, on: s.italic, run: () => c().toggleItalic().run() },
      { label: "Link", icon: LinkIcon, on: s.link, run: setLink },
    ],
    [
      { label: "Bulleted list", icon: ListIcon, on: s.ul, run: () => c().toggleBulletList().run() },
      { label: "Numbered list", icon: ListOrderedIcon, on: s.ol, run: () => c().toggleOrderedList().run() },
      { label: "Quote", icon: QuoteIcon, on: s.quote, run: () => c().toggleBlockquote().run() },
      { label: "Code block", icon: CodeXmlIcon, on: s.code, run: () => c().toggleCodeBlock().run() },
      { label: "Divider", icon: MinusIcon, run: () => c().setHorizontalRule().run() },
    ],
    [
      { label: uploading ? "Uploading image…" : "Upload image", icon: ImageUpIcon, off: uploading, run: onUpload },
      { label: "Table", icon: TableIcon, on: s.table, run: () => c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() },
    ],
    [
      { label: "Undo", icon: Undo2Icon, off: !s.undo, run: () => c().undo().run() },
      { label: "Redo", icon: Redo2Icon, off: !s.redo, run: () => c().redo().run() },
    ],
  ];
  const btn = (on?: boolean) =>
    cn("tap-target grid size-8 place-items-center rounded-md text-text-body hover:bg-card hover:text-foreground disabled:opacity-40", on && "bg-card text-primary");

  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      aria-controls={id}
      className="sticky top-16 z-2 flex flex-wrap items-center gap-1 rounded-t-lg border-b border-border bg-muted p-1.5 laptop:top-admin-topbar"
    >
      {groups.map((g, i) => (
        <div key={i} className="flex items-center gap-0.5 border-r border-border pr-1 last:border-r-0">
          {g.map((t) => (
            <button
              key={t.label}
              type="button"
              aria-label={t.label}
              title={t.label}
              aria-pressed={t.on}
              disabled={disabled || t.off}
              onMouseDown={(e) => e.preventDefault()}
              onClick={t.run}
              className={btn(t.on)}
            >
              <t.icon aria-hidden className="size-4" />
            </button>
          ))}
          {i === 3 &&
            library(
              <button type="button" aria-label="Insert from media library" title="Insert from media library (several = gallery)" disabled={disabled} className={btn()}>
                <GalleryHorizontalIcon aria-hidden className="size-4" />
              </button>,
            )}
        </div>
      ))}
      {s.table && (
        <div className="flex items-center gap-1 text-caption">
          <button type="button" className="rounded-md px-2 py-1 hover:bg-card" onMouseDown={(e) => e.preventDefault()} onClick={() => c().addRowAfter().run()}>
            + Row
          </button>
          <button type="button" className="rounded-md px-2 py-1 hover:bg-card" onMouseDown={(e) => e.preventDefault()} onClick={() => c().addColumnAfter().run()}>
            + Column
          </button>
          <button type="button" className="rounded-md px-2 py-1 hover:bg-card" onMouseDown={(e) => e.preventDefault()} onClick={() => c().deleteRow().run()}>
            − Row
          </button>
          <button
            type="button"
            aria-label="Delete table"
            title="Delete table"
            className="grid size-7 place-items-center rounded-md text-sale hover:bg-card"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => c().deleteTable().run()}
          >
            <Trash2Icon aria-hidden className="size-4" />
          </button>
        </div>
      )}
      {link.dialog}
    </div>
  );
}
