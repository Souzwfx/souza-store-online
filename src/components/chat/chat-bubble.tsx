"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, FileText, ShoppingBag } from "lucide-react";
import type { ChatMessage } from "@/lib/chat-types";
import { cn, formatBRL } from "@/lib/utils";

function formatTime(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function ChatBubble({
  message,
  viewerRole,
  pending = false,
}: {
  message: ChatMessage;
  viewerRole: "CUSTOMER" | "ADMIN";
  pending?: boolean;
}) {
  if (message.type === "SYSTEM") {
    return (
      <div className="my-2 flex justify-center">
        <p className="max-w-[85%] rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-center text-[10px] leading-relaxed text-smoke">
          {message.body}
        </p>
      </div>
    );
  }

  const own = message.senderRole === viewerRole;

  return (
    <div className={cn("flex w-full", own ? "justify-end" : "justify-start")}>
      <div className={cn("max-w-[82%] sm:max-w-[75%]", pending && "opacity-60")}>
        {!own && message.sender?.name ? (
          <p className="mb-1 ml-1 text-[9px] font-semibold tracking-[0.08em] text-smoke uppercase">
            {message.senderRole === "ADMIN" ? "Souza Store" : message.sender.name}
          </p>
        ) : null}

        <div
          className={cn(
            "overflow-hidden rounded-2xl border text-sm leading-relaxed",
            own
              ? "rounded-br-md border-bone/20 bg-bone text-ink"
              : "rounded-bl-md border-white/10 bg-ink-raised text-bone-soft",
          )}
        >
          {message.type === "PRODUCT" && message.product ? (
            <div className="w-[260px] max-w-full">
              <Link href={`/produtos/${message.product.slug}`} className="block">
                <div className="relative aspect-[16/10] bg-ink">
                  {message.product.imageUrl ? (
                    <Image
                      src={message.product.imageUrl}
                      alt={message.product.name}
                      fill
                      sizes="260px"
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <div className="p-3.5">
                  <p className={cn("text-[9px] font-bold tracking-[0.14em] uppercase", own ? "text-ink/45" : "text-smoke")}>
                    Produto enviado
                  </p>
                  <p className="mt-1.5 text-sm font-semibold">{message.product.name}</p>
                  {message.product.shortDescription ? (
                    <p className={cn("mt-1 line-clamp-2 text-[11px] leading-relaxed", own ? "text-ink/60" : "text-smoke")}>
                      {message.product.shortDescription}
                    </p>
                  ) : null}
                  <p className="mt-2 text-base font-semibold">{formatBRL(message.product.priceCents)}</p>
                </div>
              </Link>
              <div className={cn("flex items-center justify-between gap-2 border-t px-3 py-2.5", own ? "border-ink/10" : "border-white/10")}>
                <span className={cn("flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.08em]", own ? "text-ink/50" : "text-smoke")}>
                  <ShoppingBag className="size-3" /> Loja
                </span>
                <Link
                  href={`/produtos/${message.product.slug}`}
                  className={cn("flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.06em]", own ? "text-ink" : "text-bone")}
                >
                  Ver produto <ArrowUpRight className="size-3" />
                </Link>
              </div>
            </div>
          ) : null}

          {message.type === "IMAGE" && message.attachment ? (
            <a href={message.attachment.url} target="_blank" rel="noreferrer" className="block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={message.attachment.url}
                alt={message.attachment.fileName}
                className="max-h-64 w-full object-cover"
              />
            </a>
          ) : null}

          {message.type === "FILE" && message.attachment ? (
            <a
              href={message.attachment.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 p-3.5"
            >
              <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", own ? "bg-ink/10" : "bg-white/[0.06]")}>
                <FileText className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-semibold">{message.attachment.fileName}</span>
                <span className={cn("block text-[10px]", own ? "text-ink/50" : "text-smoke")}>
                  {Math.max(1, Math.round(message.attachment.size / 1024))} KB · baixar
                </span>
              </span>
            </a>
          ) : null}

          {message.body && (message.type === "TEXT" || message.type === "IMAGE" || message.type === "FILE") ? (
            <p className={cn("whitespace-pre-line px-3.5 py-2.5", message.type !== "TEXT" && "pt-0")}>{message.body}</p>
          ) : null}

          {message.type === "TEXT" && !message.body ? (
            <p className="px-3.5 py-2.5 italic opacity-60">Mensagem vazia</p>
          ) : null}
        </div>

        <p className={cn("mt-1 text-[9px] text-smoke/70", own ? "text-right mr-1" : "ml-1")}>
          {pending ? "Enviando..." : formatTime(message.createdAt)}
        </p>
      </div>
    </div>
  );
}
