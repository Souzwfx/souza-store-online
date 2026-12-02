"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Loader2, MessageCircle, Plus, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { ChatBubble } from "@/components/chat/chat-bubble";
import { ChatComposer, type OutgoingMessage } from "@/components/chat/chat-composer";
import { useChatSocket } from "@/components/chat/use-chat-socket";
import type { ChatMessage, ConversationSummary } from "@/lib/chat-types";
import { cn, formatDate, formatDateTime } from "@/lib/utils";

export function CustomerConversationsView({
  initialConversations,
  initialId,
}: {
  initialConversations: ConversationSummary[];
  initialId?: string;
}) {
  const [conversations, setConversations] = useState(initialConversations);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialId || initialConversations[0]?.id || null,
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(Boolean(selectedId));
  const [mobileThread, setMobileThread] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const { socket, online } = useChatSocket(true);

  const selected = conversations.find((conversation) => conversation.id === selectedId) || null;
  const totalUnread = conversations.reduce((sum, item) => sum + item.customerUnreadCount, 0);

  const markRead = useCallback(async (id: string) => {
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === id ? { ...conversation, customerUnreadCount: 0 } : conversation,
      ),
    );
    await fetch(`/api/chat/conversations/${id}/read`, {
      method: "POST",
      credentials: "same-origin",
    }).catch(() => undefined);
  }, []);

  const loadMessages = useCallback(
    async (id: string) => {
      setLoading(true);
      try {
        const response = await fetch(`/api/chat/conversations/${id}/messages`, {
          credentials: "same-origin",
        });
        const data = await response.json().catch(() => null);
        if (!response.ok) {
          toast.error(data?.error || "Não foi possível carregar a conversa.");
          return;
        }
        setMessages(data.messages || []);
        await markRead(id);
      } catch {
        toast.error("Falha de conexão ao carregar a conversa.");
      } finally {
        setLoading(false);
      }
    },
    [markRead],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- carrega o histórico da conversa selecionada
    if (selectedId) void loadMessages(selectedId);
  }, [selectedId, loadMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  useEffect(() => {
    if (!socket) return;

    function onMessage(message: ChatMessage) {
      setConversations((current) => {
        let found = false;
        const next = current.map((conversation) => {
          if (conversation.id !== message.conversationId) return conversation;
          found = true;
          const isOpenConversation = message.conversationId === selectedId;
          return {
            ...conversation,
            lastMessageAt: message.createdAt,
            lastMessage: {
              body: message.body,
              type: message.type,
              senderRole: message.senderRole,
              createdAt: message.createdAt,
            },
            customerUnreadCount:
              message.senderRole === "ADMIN" && !isOpenConversation
                ? conversation.customerUnreadCount + 1
                : isOpenConversation
                  ? 0
                  : conversation.customerUnreadCount,
          };
        });

        if (!found) {
          return next;
        }

        return [...next].sort(
          (a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime(),
        );
      });

      if (message.conversationId === selectedId) {
        setMessages((current) =>
          current.some((item) => item.id === message.id) ? current : [...current, message],
        );
        if (message.senderRole === "ADMIN") void markRead(message.conversationId);
      }
    }

    socket.on("chat:message", onMessage);
    return () => {
      socket.off("chat:message", onMessage);
    };
  }, [socket, selectedId, markRead]);

  async function sendMessage(outgoing: OutgoingMessage): Promise<boolean> {
    if (!selectedId) return false;
    const optimisticId = `tmp-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const optimistic: ChatMessage = {
      id: optimisticId,
      conversationId: selectedId,
      senderId: null,
      senderRole: "CUSTOMER",
      type: outgoing.type,
      body: outgoing.body ?? null,
      clientMessageId: optimisticId,
      createdAt: new Date().toISOString(),
      sender: null,
      product: null,
      attachment: null,
    };
    setMessages((current) => [...current, optimistic]);

    try {
      const response = await fetch(`/api/chat/conversations/${selectedId}/messages`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: outgoing.type,
          body: outgoing.body,
          attachmentId: outgoing.attachmentId,
          clientMessageId: optimisticId,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.message) {
        setMessages((current) => current.filter((item) => item.id !== optimisticId));
        toast.error(data?.error || "Não foi possível enviar.");
        return false;
      }
      setMessages((current) => {
        const next = current.filter((item) => item.id !== optimisticId);
        return next.some((item) => item.id === data.message.id) ? next : [...next, data.message];
      });
      return true;
    } catch {
      setMessages((current) => current.filter((item) => item.id !== optimisticId));
      toast.error("Falha de conexão ao enviar.");
      return false;
    }
  }

  async function startNewConversation() {
    try {
      const response = await fetch("/api/chat/open", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ forceNew: true }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        toast.error(data?.error || "Não foi possível abrir um novo atendimento.");
        return;
      }
      const summary: ConversationSummary = {
        id: data.conversation.id,
        status: data.conversation.status,
        subject: data.conversation.subject,
        lastMessageAt: new Date().toISOString(),
        adminUnreadCount: 0,
        customerUnreadCount: 0,
        customer: { id: "", name: "", email: "" },
        lastMessage: null,
      };
      setConversations((current) => [summary, ...current]);
      setSelectedId(data.conversation.id);
      setMessages(data.messages || []);
      setMobileThread(true);
    } catch {
      toast.error("Falha de conexão.");
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-ink-soft">
      <div className="grid lg:grid-cols-[300px_1fr]">
        <aside className={cn("border-white/10 lg:border-r", mobileThread ? "hidden lg:block" : "block")}>
          <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-3.5">
            <div>
              <p className="text-xs font-semibold">Conversas</p>
              <p className="mt-0.5 text-[10px] text-smoke">
                {totalUnread > 0 ? `${totalUnread} não lida(s)` : "Tudo em dia"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void startNewConversation()}
              className="flex size-8 items-center justify-center rounded-full border border-white/10 text-smoke transition-colors hover:border-white/30 hover:text-bone"
              aria-label="Nova conversa"
              title="Nova conversa"
            >
              <Plus className="size-4" />
            </button>
          </div>

          <div className="max-h-[420px] overflow-y-auto lg:max-h-[560px]">
            {conversations.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <MessageCircle className="mx-auto size-6 text-smoke" strokeWidth={1.5} />
                <p className="mt-3 text-xs text-smoke">Nenhuma conversa ainda.</p>
              </div>
            ) : (
              conversations.map((conversation) => (
                <button
                  key={conversation.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(conversation.id);
                    setMobileThread(true);
                  }}
                  className={cn(
                    "w-full border-b border-white/[0.06] px-4 py-3.5 text-left transition-colors hover:bg-white/[0.03]",
                    conversation.id === selectedId && "bg-white/[0.05]",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-semibold">
                      {conversation.subject || "Atendimento"}
                    </p>
                    {conversation.customerUnreadCount > 0 ? (
                      <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-bone text-[8px] font-bold text-ink">
                        {conversation.customerUnreadCount}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 truncate text-[11px] text-smoke">
                    {conversation.lastMessage?.body ||
                      (conversation.lastMessage?.type === "PRODUCT" ? "Produto enviado" : "Sem mensagens")}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <span className="text-[9px] text-smoke/60">{formatDate(conversation.lastMessageAt)}</span>
                    <span
                      className={cn(
                        "rounded-full border px-1.5 py-0.5 text-[8px] font-bold tracking-[0.08em] uppercase",
                        conversation.status === "OPEN"
                          ? "border-emerald-300/25 text-emerald-300"
                          : "border-white/15 text-smoke",
                      )}
                    >
                      {conversation.status === "OPEN" ? "Aberto" : "Encerrado"}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </aside>

        <section className={cn("flex min-h-[540px] flex-col", mobileThread ? "flex" : "hidden lg:flex")}>
          {selected ? (
            <>
              <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
                <button
                  type="button"
                  onClick={() => setMobileThread(false)}
                  className="flex size-8 items-center justify-center rounded-full text-smoke hover:text-bone lg:hidden"
                  aria-label="Voltar para conversas"
                >
                  <ArrowLeft className="size-4" />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold">{selected.subject || "Atendimento"}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-smoke">
                    <span className={cn("size-1.5 rounded-full", online ? "status-dot bg-emerald-400" : "bg-smoke/50")} />
                    {online ? "Loja online" : "Loja offline — responderemos em breve"}
                    <span className="text-smoke/40">·</span>
                    {selected.status === "OPEN" ? "Aberto" : "Encerrado"}
                  </p>
                </div>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
                {loading ? (
                  <div className="flex h-full items-center justify-center">
                    <Loader2 className="size-5 animate-spin text-smoke" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                    <p className="font-display text-3xl italic">Diga olá.</p>
                    <p className="mt-2 max-w-[260px] text-[11px] leading-relaxed text-smoke">
                      Conte como podemos ajudar. Sua mensagem fica salva no histórico da conta.
                    </p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <ChatBubble
                      key={message.id}
                      message={message}
                      viewerRole="CUSTOMER"
                      pending={message.id.startsWith("tmp-")}
                    />
                  ))
                )}
                <div ref={bottomRef} />
              </div>

              {selected.status === "CLOSED" ? (
                <div className="border-t border-white/10 p-4 text-center">
                  <p className="text-[11px] text-smoke">Este atendimento foi encerrado pela loja.</p>
                  <button
                    type="button"
                    onClick={() => void startNewConversation()}
                    className="btn-ghost mt-3 h-10 text-[9px]"
                  >
                    <RefreshCw className="size-3.5" /> Iniciar novo atendimento
                  </button>
                </div>
              ) : (
                <ChatComposer onSend={sendMessage} />
              )}
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
              <MessageCircle className="size-7 text-smoke" strokeWidth={1.5} />
              <p className="mt-4 font-display text-3xl italic">Nenhuma conversa selecionada.</p>
              <p className="mt-2 max-w-xs text-xs leading-relaxed text-smoke">
                Inicie um atendimento para falar com a loja. Todo o histórico fica salvo aqui.
              </p>
              <button type="button" onClick={() => void startNewConversation()} className="btn-primary mt-6">
                <Plus className="size-4" /> Nova conversa
              </button>
            </div>
          )}
        </section>
      </div>

      <p className="border-t border-white/10 px-4 py-2.5 text-[9px] text-smoke/60">
        Conversas privadas, vinculadas à sua conta. Última atualização:{" "}
        {selected ? formatDateTime(selected.lastMessageAt) : "—"}
      </p>

      <div className="border-t border-white/10 px-4 py-3">
        <Link
          href="/conta/pedidos"
          className="text-[10px] font-semibold tracking-[0.08em] text-smoke uppercase transition-colors hover:text-bone"
        >
          Ver meus pedidos
        </Link>
      </div>
    </div>
  );
}
