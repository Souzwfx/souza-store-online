"use client";

import { useRef, useState } from "react";
import { Loader2, PackagePlus, Paperclip, SendHorizontal } from "lucide-react";
import { toast } from "sonner";

export type OutgoingMessage = {
  type: "TEXT" | "IMAGE" | "FILE" | "PRODUCT";
  body?: string;
  attachmentId?: string;
  fileName?: string;
  productId?: string;
};

export function ChatComposer({
  onSend,
  onSendProduct,
  disabled,
  placeholder = "Escreva uma mensagem...",
  compact = false,
}: {
  onSend: (message: OutgoingMessage) => Promise<boolean>;
  onSendProduct?: () => void;
  disabled?: boolean;
  placeholder?: string;
  compact?: boolean;
}) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  async function submit() {
    const body = text.trim();
    if (!body || sending || disabled) return;
    setSending(true);
    const ok = await onSend({ type: "TEXT", body });
    if (ok) setText("");
    setSending(false);
  }

  async function handleFile(file: File) {
    if (disabled || uploading) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/chat/upload", {
        method: "POST",
        body: formData,
        credentials: "same-origin",
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.attachment) {
        toast.error(data?.error || "Não foi possível enviar o arquivo.");
        return;
      }

      const isImage = String(data.attachment.mimeType).startsWith("image/");
      await onSend({
        type: isImage ? "IMAGE" : "FILE",
        attachmentId: data.attachment.id,
        fileName: data.attachment.fileName,
      });
    } catch {
      toast.error("Falha de conexão ao enviar o arquivo.");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  return (
    <div className="border-t border-white/10 bg-ink-soft p-3">
      <div className="flex items-end gap-2">
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif,application/pdf,application/zip,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void handleFile(file);
          }}
        />
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          disabled={disabled || uploading}
          aria-label="Anexar arquivo"
          className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-white/10 text-smoke transition-colors hover:border-white/30 hover:text-bone disabled:opacity-40"
        >
          {uploading ? <Loader2 className="size-4 animate-spin" /> : <Paperclip className="size-4" />}
        </button>

        {onSendProduct ? (
          <button
            type="button"
            onClick={onSendProduct}
            disabled={disabled}
            aria-label="Enviar produto"
            title="Enviar produto"
            className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-white/10 text-smoke transition-colors hover:border-white/30 hover:text-bone disabled:opacity-40"
          >
            <PackagePlus className="size-4" />
          </button>
        ) : null}

        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              void submit();
            }
          }}
          rows={1}
          maxLength={4000}
          disabled={disabled}
          placeholder={placeholder}
          aria-label="Mensagem"
          className="max-h-28 min-h-10 flex-1 resize-none rounded-lg border border-white/13 bg-white/[0.035] px-3 py-2.5 text-sm text-bone outline-none transition-colors placeholder:text-smoke/70 focus:border-white/35 disabled:opacity-50"
        />

        <button
          type="button"
          onClick={() => void submit()}
          disabled={disabled || sending || !text.trim()}
          aria-label="Enviar mensagem"
          className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-bone text-ink transition-colors hover:bg-white disabled:opacity-40"
        >
          {sending ? <Loader2 className="size-4 animate-spin" /> : <SendHorizontal className="size-4" />}
        </button>
      </div>
      {!compact ? (
        <p className="mt-1.5 px-1 text-[9px] text-smoke/60">
          Enter envia · Shift + Enter quebra linha · Arquivos até 8 MB
        </p>
      ) : null}
    </div>
  );
}
