"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Headphones, Loader2, MessageCircle, RefreshCw, X } from "lucide-react";
import { toast } from "sonner";
import { ChatBubble } from "@/components/chat/chat-bubble";
import { ChatComposer, type OutgoingMessage } from "@/components/chat/chat-composer";
import { useChatSocket } from "@/components/chat/use-chat-socket";
import type { ChatMessage } from "@/lib/chat-types";
import { cn } from "@/lib/utils";

type WidgetUser = { id: string; name: string } | null;
type ConversationRef = { id: string; status: string; subject: string | null };

export function CustomerChatWidget({ user }: { user: WidgetUser }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [conversation, setConversation] = useState<ConversationRef | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [unread, setUnread] = useState(0);
  const [sendingIds] = useState<Set<string>>(new Set());
  const [startingNew, setStartingNew] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const loadedOnce = useRef(false);

  const { socket, online } = useChatSocket(Boolean(user));

  const refreshUnread = useCallback(async () => {
    if (!user) return;
    try {
      const response = await fetch("/api/chat/conversations", { credentials: "same-origin" });
      if (!response.ok) return;
      const data = await response.json();
      const total = (data.conversations as Array<{ customerUnreadCount: number }>).reduce(
        (sum, item) => sum + item.customerUnreadCount,
        0,
      );
      setUnread(total);
    } catch {
      /* silencioso */
    }
  }, [user]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- busca contagem inicial de mensagens não lidas
    void refreshUnread();
  }, [refreshUnread]);

  useEffect(() => {
    if (!socket) return;

    function onMessage(message: ChatMessage) {
      setMessages((current) => {
        if (!conversation || message.conversationId !== conversation.id) return current;
        if (current.some((item) => item.id === message.id || (message.clientMessageId && item.clientMessageId === message.clientMessageId))) {
          return current;
        }
        return [...current, message];
      });

      if (!open || !conversation || message.conversationId !== conversation.id) {
        if (message.senderRole === "ADMIN") {
          setUnread((value) => value + 1);
          if (!open) toast.message("Nova mensagem da Souza Store", { description: message.body || "A loja enviou um arquivo." });
        }
      } else if (message.senderRole === "ADMIN") {
        void fetch(`/api/chat/conversations/${conversation.id}/read`, {
          method: "POST",
          credentials: "same-origin",
        });
      }
    }

    function onStatus(payload: { conversationId: string; status: string }) {
      setConversation((current) =>
        current && current.id === payload.conversationId ? { ...current, status: payload.status } : current,
      );
      if (payload.status === "CLOSED") {
        setMessages((current) => [
          ...current,
          {
            id: `system-${Date.now()}`,
            conversationId: payload.conversationId,
            senderId: null,
            senderRole: "SYSTEM",
            type: "SYSTEM",
            body: "Atendimento encerrado pela loja. Você pode iniciar uma nova conversa quando precisar.",
            clientMessageId: null,
            createdAt: new Date().toISOString(),
            sender: null,
            product: null,
            attachment: null,
          },
        ]);
      }
    }

    socket.on("chat:message", onMessage);
    socket.on("chat:status", onStatus);
    return () => {
      socket.off("chat:message", onMessage);
      socket.off("chat:status", onStatus);
    };
  }, [socket, conversation, open]);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages, open]);

  async function loadConversation(forceNew = false) {
    if (!user) return;
    setLoading(true);
    try {
      const response = await fetch("/api/chat/open", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ forceNew }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        toast.error(data?.error || "Não foi possível abrir o atendimento.");
        return;
      }
      setConversation(data.conversation);
      setMessages(data.messages || []);
      setUnread(0);
      loadedOnce.current = true;
    } catch {
      toast.error("Falha de conexão. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  async function handleOpen() {
    setOpen(true);
    if (!user || loadedOnce.current || loading) return;
    await loadConversation();
  }

  async function startNew() {
    setStartingNew(true);
    await loadConversation(true);
    setStartingNew(false);
  }

  async function sendMessage(outgoing: OutgoingMessage): Promise<boolean> {
    if (!conversation) return false;
    const optimisticId = `tmp-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const optimistic: ChatMessage = {
      id: optimisticId,
      conversationId: conversation.id,
      senderId: user?.id ?? null,
      senderRole: "CUSTOMER",
      type: outgoing.type,
      body: outgoing.body ?? null,
      clientMessageId: optimisticId,
      createdAt: new Date().toISOString(),
      sender: user ? { id: user.id, name: user.name } : null,
      product: null,
      attachment: null,
    };
    sendingIds.add(optimisticId);
    setMessages((current) => [...current, optimistic]);

    try {
      const response = await fetch(`/api/chat/conversations/${conversation.id}/messages`, {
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
        toast.error(data?.error || "Não foi possível enviar a mensagem.");
        return false;
      }
      setMessages((current) => {
        const withoutOptimistic = current.filter((item) => item.id !== optimisticId);
        if (withoutOptimistic.some((item) => item.id === data.message.id)) return withoutOptimistic;
        return [...withoutOptimistic, data.message];
      });
      return true;
    } catch {
      setMessages((current) => current.filter((item) => item.id !== optimisticId));
      toast.error("Falha de conexão ao enviar.");
      return false;
    } finally {
      sendingIds.delete(optimisticId);
    }
  }

  if (pathname.startsWith("/conta/conversas") || pathname.startsWith("/admin")) return null;

  return (
    <>
      {!open ? (
        <button
          type="button"
          onClick={() => void handleOpen()}
          aria-label="Abrir atendimento"
          className="fixed right-4 bottom-4 z-40 flex items-center gap-2.5 rounded-full border border-white/15 bg-ink px-4 py-3 text-xs font-semibold text-bone shadow-[0_18px_50px_rgba(0,0,0,0.55)] transition-all hover:border-white/35 hover:bg-ink-soft sm:right-6 sm:bottom-6"
        >
          <span className="relative flex size-7 items-center justify-center rounded-full bg-bone text-ink">
            <MessageCircle className="size-4" />
            {unread > 0 ? (
              <span className="absolute -top-1.5 -right-1.5 flex min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[8px] font-bold text-white">
                {unread > 9 ? "9+" : unread}
              </span>
            ) : null}
          </span>
          Fale com a loja
        </button>
      ) : null}

      {open ? (
        <div className="fixed inset-x-2 bottom-2 z-50 flex h-[min(640px,calc(100dvh-1rem))] flex-col overflow-hidden rounded-2xl border border-white/12 bg-ink shadow-[0_30px_90px_rgba(0,0,0,0.7)] sm:inset-x-auto sm:right-6 sm:bottom-6 sm:h-[600px] sm:w-[390px]">
          <div className="flex items-center gap-3 border-b border-white/10 bg-ink-soft px-4 py-3.5">
            <span className="flex size-9 items-center justify-center rounded-full bg-bone text-ink">
              <Headphones className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold">Atendimento Souza Store</p>
              <p className={cn("mt-0.5 flex items-center gap-1.5 text-[10px]", online ? "text-emerald-300" : "text-smoke")}>
                <span className={cn("size-1.5 rounded-full", online ? "status-dot bg-emerald-400" : "bg-smoke/50")} />
                {online ? "Online agora" : "Respondemos em breve"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar chat"
              className="flex size-8 items-center justify-center rounded-full text-smoke transition-colors hover:bg-white/[0.06] hover:text-bone"
            >
              <X className="size-4" />
            </button>
          </div>

          {!user ? (
            <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
              <MessageCircle className="size-8 text-smoke" strokeWidth={1.4} />
              <p className="mt-4 font-display text-3xl italic">Entre para conversar.</p>
              <p className="mt-3 text-xs leading-relaxed text-smoke">
                O atendimento é vinculado à sua conta, com histórico permanente e privado.
              </p>
              <div className="mt-6 flex w-full flex-col gap-2">
                <Link href="/entrar?next=%2F" className="btn-primary h-11 w-full">
                  Entrar na conta
                </Link>
                <Link href="/criar-conta" className="btn-ghost h-11 w-full">
                  Criar conta
                </Link>
              </div>
            </div>
          ) : loading ? (
            <div className="flex flex-1 items-center justify-center">
              <Loader2 className="size-5 animate-spin text-smoke" />
            </div>
          ) : (
            <>
              <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
                <div className="mb-4 rounded-xl border border-white/10 bg-white/[0.02] p-3.5 text-center">
                  <p className="text-[11px] font-semibold">Histórico salvo na sua conta</p>
                  <p className="mt-1 text-[10px] leading-relaxed text-smoke">
                    Você pode fechar esta janela e continuar depois em Minhas conversas.
                  </p>
                </div>

                {messages.length === 0 ? (
                  <div className="py-6 text-center">
                    <p className="font-display text-2xl italic text-bone">Como podemos ajudar?</p>
                    <p className="mx-auto mt-2 max-w-[240px] text-[11px] leading-relaxed text-smoke">
                      Envie sua dúvida sobre produtos, pedidos ou entrega. Uma pessoa da loja responde por aqui.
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

              {conversation?.status === "CLOSED" ? (
                <div className="border-t border-white/10 bg-ink-soft p-4 text-center">
                  <p className="text-[11px] text-smoke">Este atendimento foi encerrado.</p>
                  <button
                    type="button"
                    onClick={() => void startNew()}
                    disabled={startingNew}
                    className="btn-ghost mt-3 h-10 w-full text-[9px]"
                  >
                    {startingNew ? <Loader2 className="size-3.5 animate-spin" /> : <><RefreshCw className="size-3.5" /> Iniciar novo atendimento</>}
                  </button>
                </div>
              ) : (
                <ChatComposer onSend={sendMessage} compact />
              )}
            </>
          )}
        </div>
      ) : null}
    </>
  );
}
