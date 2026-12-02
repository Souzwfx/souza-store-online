"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArchiveRestore,
  Loader2,
  MessageSquareText,
  MessageCircle,
  Package,
  RefreshCw,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { ChatBubble } from "@/components/chat/chat-bubble";
import { ChatComposer, type OutgoingMessage } from "@/components/chat/chat-composer";
import { useChatSocket } from "@/components/chat/use-chat-socket";
import type { ChatMessage, ConversationSummary } from "@/lib/chat-types";
import { cn, formatBRL, formatDate, initials } from "@/lib/utils";
import { StatusPill } from "@/components/ui/status-pill";

type PendingCustomer = { id: string; name: string; email: string } | null;

type ProductResult = {
  id: string;
  name: string;
  slug: string;
  priceCents: number;
  shortDescription: string | null;
  imageUrl: string | null;
};

type CustomerOrder = {
  id: string;
  number: string;
  status: string;
  paymentStatus: string;
  totalCents: number;
  createdAt: string;
  items: Array<{ quantity: number; productName: string; kind: string }>;
};

function previewText(message: ConversationSummary["lastMessage"]) {
  if (!message) return "Sem mensagens";
  if (message.type === "PRODUCT") return "Produto enviado";
  if (message.type === "IMAGE") return "Imagem enviada";
  if (message.type === "FILE") return "Arquivo enviado";
  if (message.type === "SYSTEM") return message.body || "Atualização do atendimento";
  return message.body || "Mensagem";
}

export function AdminChatInbox({
  initialConversations,
  initialId,
  pendingCustomer,
}: {
  initialConversations: ConversationSummary[];
  initialId?: string;
  pendingCustomer?: PendingCustomer;
}) {
  const router = useRouter();
  const [conversations, setConversations] = useState(initialConversations);
  const [selectedId, setSelectedId] = useState(
    initialId && initialConversations.some((c) => c.id === initialId)
      ? initialId
      : initialConversations[0]?.id ?? null,
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [query, setQuery] = useState("");
  const [productOpen, setProductOpen] = useState(false);
  const [productQuery, setProductQuery] = useState("");
  const [products, setProducts] = useState<ProductResult[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [starting, setStarting] = useState(false);
  const messagesRef = useRef<HTMLDivElement | null>(null);
  const readRef = useRef(0);
  const knownRef = useRef(new Set(initialConversations.map((c) => c.id)));
  const { socket } = useChatSocket(true);

  const selected = conversations.find((c) => c.id === selectedId) || null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) =>
      [
        c.customer.name,
        c.customer.email,
        c.subject || "",
        previewText(c.lastMessage),
        c.lastMessage?.body || "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [conversations, query]);

  const scrollBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    requestAnimationFrame(() => {
      messagesRef.current?.scrollTo({ top: messagesRef.current.scrollHeight, behavior });
    });
  }, []);

  const refreshConversations = useCallback(async (selectId?: string) => {
    const response = await fetch("/api/admin/chat/conversations", { cache: "no-store" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      toast.error(data.error || "Não foi possível atualizar as conversas.");
      return null;
    }
    const list = (data.conversations || []) as ConversationSummary[];
    for (const conversation of list) knownRef.current.add(conversation.id);
    setConversations(list);
    if (selectId && list.some((c) => c.id === selectId)) {
      setSelectedId(selectId);
    } else {
      setSelectedId((current) => {
        if (current && list.some((c) => c.id === current)) return current;
        return list[0]?.id ?? null;
      });
    }
    return list;
  }, []);

  const selectConversation = useCallback(
    (id: string) => {
      setSelectedId(id);
      router.replace(`/admin/conversas?c=${encodeURIComponent(id)}`, { scroll: false });
    },
    [router],
  );

  const loadMessages = useCallback(
    async (conversationId: string) => {
      setLoadingMessages(true);
      try {
        const response = await fetch(`/api/chat/conversations/${conversationId}/messages`, {
          cache: "no-store",
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "Não foi possível carregar as mensagens.");
        setMessages((data.messages || []) as ChatMessage[]);
        setConversations((current) =>
          current.map((c) => (c.id === conversationId ? { ...c, adminUnreadCount: 0 } : c)),
        );
        scrollBottom("auto");
      } catch (error) {
        setMessages([]);
        toast.error(error instanceof Error ? error.message : "Erro ao carregar conversa.");
      } finally {
        setLoadingMessages(false);
      }
    },
    [scrollBottom],
  );

  const loadOrders = useCallback(async (conversationId: string) => {
    setLoadingOrders(true);
    try {
      const response = await fetch(
        `/api/admin/chat/conversations/${conversationId}/purchases`,
        { cache: "no-store" },
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Não foi possível carregar compras.");
      setOrders((data.orders || []) as CustomerOrder[]);
    } catch {
      setOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza o histórico com o servidor
    void loadMessages(selectedId);
    void loadOrders(selectedId);
  }, [selectedId, loadMessages, loadOrders]);

  useEffect(() => {
    if (!socket) return;
    socket.emit("chat:join-admins");
  }, [socket]);

  useEffect(() => {
    if (!socket || !selectedId) return;
    socket.emit("chat:join", selectedId);
    return () => {
      socket.emit("chat:leave", selectedId);
    };
  }, [socket, selectedId]);

  useEffect(() => {
    if (!socket) return;

    const onMessage = (message: ChatMessage) => {
      if (!knownRef.current.has(message.conversationId)) {
        knownRef.current.add(message.conversationId);
        void refreshConversations();
      }

      setConversations((current) => {
        let found = false;
        const updated = current.map((conversation) => {
          if (conversation.id !== message.conversationId) return conversation;
          found = true;
          const isSelected = selectedId === message.conversationId;
          return {
            ...conversation,
            lastMessageAt: message.createdAt,
            lastMessage: {
              body: message.body,
              type: message.type,
              senderRole: message.senderRole,
              createdAt: message.createdAt,
            },
            adminUnreadCount:
              isSelected || message.senderRole === "ADMIN"
                ? 0
                : conversation.adminUnreadCount + 1,
          };
        });
        if (!found) return current;
        return [...updated].sort(
          (a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt),
        );
      });

      if (message.conversationId !== selectedId) return;

      setMessages((current) => {
        if (current.some((m) => m.id === message.id)) return current;
        if (message.clientMessageId) {
          const index = current.findIndex(
            (m) => m.clientMessageId && m.clientMessageId === message.clientMessageId,
          );
          if (index >= 0) {
            const next = [...current];
            next[index] = message;
            return next;
          }
        }
        return [...current, message];
      });

      if (message.senderRole === "CUSTOMER") {
        const now = Date.now();
        if (now - readRef.current > 1200) {
          readRef.current = now;
          void fetch(`/api/chat/conversations/${message.conversationId}/read`, {
            method: "POST",
          });
        }
      }
      scrollBottom();
    };

    const onStatus = (payload: { conversationId: string; status: "OPEN" | "CLOSED" }) => {
      setConversations((current) =>
        current.map((c) =>
          c.id === payload.conversationId ? { ...c, status: payload.status } : c,
        ),
      );
    };

    socket.on("chat:message", onMessage);
    socket.on("chat:status", onStatus);
    return () => {
      socket.off("chat:message", onMessage);
      socket.off("chat:status", onStatus);
    };
  }, [socket, selectedId, scrollBottom, refreshConversations]);

  useEffect(() => {
    if (!productOpen) return;
    const timer = setTimeout(async () => {
      setLoadingProducts(true);
      try {
        const response = await fetch(
          `/api/admin/products/search?q=${encodeURIComponent(productQuery)}`,
          { cache: "no-store" },
        );
        const data = await response.json().catch(() => ({}));
        if (response.ok) setProducts((data.products || []) as ProductResult[]);
      } catch {
        setProducts([]);
      } finally {
        setLoadingProducts(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [productOpen, productQuery]);

  const send = useCallback(
    async (outgoing: OutgoingMessage): Promise<boolean> => {
      if (!selectedId) return false;
      const clientMessageId = crypto.randomUUID();
      const optimistic: ChatMessage = {
        id: `temp-${clientMessageId}`,
        conversationId: selectedId,
        senderRole: "ADMIN",
        senderId: null,
        type: outgoing.type,
        body: outgoing.body || null,
        clientMessageId,
        createdAt: new Date().toISOString(),
        sender: null,
        product: null,
        attachment: null,
      };
      setMessages((current) => [...current, optimistic]);
      scrollBottom();

      try {
        const response = await fetch(`/api/chat/conversations/${selectedId}/messages`, {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: outgoing.type,
            body: outgoing.body,
            attachmentId: outgoing.attachmentId,
            productId: outgoing.productId,
            clientMessageId,
          }),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data?.message) {
          setMessages((current) => current.filter((m) => m.clientMessageId !== clientMessageId));
          toast.error(data.error || "Não foi possível enviar a mensagem.");
          return false;
        }
        const message = data.message as ChatMessage;
        setMessages((current) => {
          const withoutTemp = current.filter((m) => m.clientMessageId !== clientMessageId);
          return withoutTemp.some((m) => m.id === message.id)
            ? withoutTemp
            : [...withoutTemp, message];
        });
        return true;
      } catch {
        setMessages((current) => current.filter((m) => m.clientMessageId !== clientMessageId));
        toast.error("Falha de conexão ao enviar.");
        return false;
      }
    },
    [selectedId, scrollBottom],
  );

  const toggleStatus = useCallback(async () => {
    if (!selected) return;
    const nextStatus = selected.status === "OPEN" ? "CLOSED" : "OPEN";
    const response = await fetch(
      `/api/admin/chat/conversations/${selected.id}/status`,
      {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      },
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      toast.error(data.error || "Não foi possível atualizar a conversa.");
      return;
    }
    setConversations((current) =>
      current.map((c) => (c.id === selected.id ? { ...c, status: nextStatus } : c)),
    );
    toast.success(nextStatus === "CLOSED" ? "Conversa fechada." : "Conversa reaberta.");
    void loadMessages(selected.id);
  }, [selected, loadMessages]);

  const startConversation = useCallback(
    async (customer: PendingCustomer) => {
      if (!customer) return;
      setStarting(true);
      try {
        const response = await fetch("/api/admin/chat/conversations", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ customerId: customer.id }),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data?.conversation) {
          toast.error(data.error || "Não foi possível iniciar o atendimento.");
          return;
        }
        await refreshConversations(data.conversation.id);
        selectConversation(data.conversation.id);
        toast.success(`Atendimento aberto com ${customer.name}.`);
      } catch {
        toast.error("Falha de conexão.");
      } finally {
        setStarting(false);
      }
    },
    [refreshConversations, selectConversation],
  );

  const showStartPanel = !selected && Boolean(pendingCustomer);

  return (
    <div className="grid gap-4 xl:grid-cols-[320px_minmax(0,1fr)_300px]">
      <section className="overflow-hidden rounded-xl border border-white/10 bg-graphite/45">
        <div className="border-b border-white/10 p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium">Conversas</p>
            <button
              type="button"
              onClick={() => void refreshConversations()}
              className="btn-ghost !px-2.5 !py-2"
              aria-label="Atualizar conversas"
            >
              <RefreshCw className="size-3.5" />
            </button>
          </div>
          <label className="mt-3 flex items-center gap-2 rounded-md border border-white/10 bg-carbon/50 px-3 py-2">
            <Search className="size-4 text-smoke" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar cliente ou mensagem"
              className="w-full bg-transparent text-sm outline-none placeholder:text-smoke"
            />
          </label>
        </div>
        <div className="max-h-[65vh] overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="p-4">
              <p className="text-sm text-smoke">Nenhuma conversa encontrada.</p>
              {pendingCustomer ? (
                <button
                  type="button"
                  onClick={() => pendingCustomer && void startConversation(pendingCustomer)}
                  disabled={starting}
                  className="btn-primary mt-3 h-9 w-full text-[10px]"
                >
                  {starting ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <><MessageCircle className="size-3.5" /> Conversar com {pendingCustomer.name}</>
                  )}
                </button>
              ) : null}
            </div>
          ) : (
            filtered.map((conversation) => (
              <button
                key={conversation.id}
                type="button"
                onClick={() => selectConversation(conversation.id)}
                className={cn(
                  "w-full border-b border-white/8 p-4 text-left transition-colors hover:bg-white/[0.03]",
                  selectedId === conversation.id && "bg-white/[0.05]",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-bone">
                      {conversation.customer.name}
                    </p>
                    <p className="truncate text-[11px] text-smoke">
                      {conversation.customer.email}
                    </p>
                  </div>
                  {conversation.adminUnreadCount > 0 ? (
                    <span className="rounded-full bg-bone px-1.5 py-0.5 text-[10px] font-semibold text-ink">
                      {conversation.adminUnreadCount}
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 line-clamp-2 text-xs text-smoke">
                  {previewText(conversation.lastMessage)}
                </p>
                <div className="mt-2 flex items-center justify-between text-[10px] uppercase tracking-[0.08em] text-smoke">
                  <span>{conversation.status === "OPEN" ? "Aberta" : "Fechada"}</span>
                  <span>{formatDate(conversation.lastMessageAt)}</span>
                </div>
              </button>
            ))
          )}
        </div>
        {pendingCustomer && filtered.length > 0 ? (
          <div className="border-t border-white/10 p-3">
            <button
              type="button"
              onClick={() => pendingCustomer && void startConversation(pendingCustomer)}
              disabled={starting}
              className="btn-secondary h-9 w-full text-[10px]"
            >
              {starting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <><MessageCircle className="size-3.5" /> Novo atendimento: {pendingCustomer.name}</>
              )}
            </button>
          </div>
        ) : null}
      </section>

      <section className="flex h-[72vh] min-h-[520px] flex-col overflow-hidden rounded-xl border border-white/10 bg-graphite/45">
        {showStartPanel ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <MessageCircle className="size-8 text-smoke" strokeWidth={1.3} />
            <p className="mt-3 text-sm text-bone">
              Nenhuma conversa aberta com {pendingCustomer?.name}.
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-smoke">
              Inicie um atendimento para enviar mensagens, arquivos e produtos a este cliente.
            </p>
            <button
              type="button"
              onClick={() => pendingCustomer && void startConversation(pendingCustomer)}
              disabled={starting}
              className="btn-primary mt-5 h-10 px-4 text-[10px]"
            >
              {starting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <><MessageCircle className="size-3.5" /> Iniciar atendimento</>
              )}
            </button>
          </div>
        ) : !selected ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center text-smoke">
            <MessageSquareText className="size-8" strokeWidth={1.3} />
            <p className="mt-3">Selecione uma conversa para atender o cliente.</p>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full bg-white/8 text-xs font-semibold text-bone">
                  {initials(selected.customer.name)}
                </div>
                <div>
                  <p className="text-sm font-medium text-bone">{selected.customer.name}</p>
                  <p className="text-xs text-smoke">{selected.customer.email}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em]",
                    selected.status === "OPEN"
                      ? "bg-emerald-300/12 text-emerald-200"
                      : "bg-white/8 text-smoke",
                  )}
                >
                  {selected.status === "OPEN" ? "Aberta" : "Fechada"}
                </span>
                <button
                  type="button"
                  onClick={() => void toggleStatus()}
                  className="btn-secondary !px-3 !py-2 !text-[10px]"
                >
                  {selected.status === "OPEN" ? (
                    <><X className="size-3.5" /> Fechar</>
                  ) : (
                    <><ArchiveRestore className="size-3.5" /> Reabrir</>
                  )}
                </button>
              </div>
            </div>

            <div ref={messagesRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {loadingMessages ? (
                <div className="flex justify-center py-10 text-smoke">
                  <Loader2 className="size-5 animate-spin" />
                </div>
              ) : messages.length === 0 ? (
                <p className="py-10 text-center text-sm text-smoke">
                  Nenhuma mensagem nesta conversa ainda.
                </p>
              ) : (
                messages.map((message) => (
                  <ChatBubble
                    key={message.id}
                    message={message}
                    viewerRole="ADMIN"
                    pending={message.id.startsWith("temp-")}
                  />
                ))
              )}
            </div>

            <ChatComposer
              onSend={send}
              onSendProduct={() => setProductOpen(true)}
              disabled={selected.status !== "OPEN"}
              placeholder={
                selected.status === "OPEN"
                  ? "Responder ao cliente..."
                  : "Reabra a conversa para responder"
              }
            />
          </>
        )}
      </section>

      <aside className="rounded-xl border border-white/10 bg-graphite/45 p-4">
        <p className="text-sm font-medium text-bone">Contexto do cliente</p>
        {!selected ? (
          <p className="mt-3 text-sm text-smoke">Selecione uma conversa.</p>
        ) : (
          <>
            <div className="mt-4 rounded-md border border-white/8 bg-carbon/35 p-3">
              <p className="text-[11px] uppercase tracking-[0.08em] text-smoke">Cliente</p>
              <p className="mt-1 text-bone">{selected.customer.name}</p>
              <p className="text-xs text-smoke">{selected.customer.email}</p>
            </div>

            <div className="mt-5">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-smoke">
                <ShoppingBag className="size-3.5" /> Compras recentes
              </div>
              <div className="mt-3 max-h-[55vh] space-y-2 overflow-y-auto pr-1">
                {loadingOrders ? (
                  <div className="flex justify-center py-4 text-smoke">
                    <Loader2 className="size-4 animate-spin" />
                  </div>
                ) : orders.length === 0 ? (
                  <p className="text-sm text-smoke">Nenhum pedido encontrado.</p>
                ) : (
                  orders.map((order) => (
                    <div key={order.id} className="rounded-md border border-white/8 bg-carbon/35 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <Link
                          href={`/admin/pedidos/${order.id}`}
                          className="text-xs font-medium text-bone hover:text-white"
                        >
                          #{order.number}
                        </Link>
                        <span className="text-xs text-smoke">{formatBRL(order.totalCents)}</span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <StatusPill status={order.status} />
                        <StatusPill status={order.paymentStatus} kind="payment" />
                      </div>
                      <p className="mt-2 line-clamp-2 text-[11px] text-smoke">
                        {order.items.map((i) => `${i.quantity}x ${i.productName}`).join(", ")}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </aside>

      {productOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-2xl rounded-xl border border-white/10 bg-graphite p-4 shadow-2xl">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-bone">Enviar produto</p>
                <p className="text-xs text-smoke">
                  Selecione um produto para enviar como card no chat.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProductOpen(false)}
                className="btn-ghost !px-2.5 !py-2"
                aria-label="Fechar"
              >
                <X className="size-4" />
              </button>
            </div>
            <label className="mt-4 flex items-center gap-2 rounded-md border border-white/10 bg-carbon/50 px-3 py-2">
              <Search className="size-4 text-smoke" />
              <input
                value={productQuery}
                onChange={(event) => setProductQuery(event.target.value)}
                placeholder="Buscar produto pelo nome ou SKU"
                className="w-full bg-transparent text-sm outline-none placeholder:text-smoke"
              />
            </label>
            <div className="mt-4 max-h-[55vh] space-y-2 overflow-y-auto pr-1">
              {loadingProducts ? (
                <div className="flex justify-center py-8 text-smoke">
                  <Loader2 className="size-5 animate-spin" />
                </div>
              ) : products.length === 0 ? (
                <p className="py-8 text-center text-sm text-smoke">Nenhum produto encontrado.</p>
              ) : (
                products.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={async () => {
                      const ok = await send({ type: "PRODUCT", productId: product.id });
                      if (ok) {
                        setProductOpen(false);
                        toast.success("Produto enviado no chat.");
                      }
                    }}
                    className="flex w-full items-center gap-3 rounded-lg border border-white/8 bg-carbon/35 p-3 text-left transition-colors hover:bg-white/[0.04]"
                  >
                    <div className="flex size-14 items-center justify-center overflow-hidden rounded-md bg-white/5">
                      {product.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={product.imageUrl} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <Package className="size-5 text-smoke" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-bone">{product.name}</p>
                      <p className="line-clamp-1 text-xs text-smoke">
                        {product.shortDescription || "Sem descrição curta"}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm text-bone">
                      {formatBRL(product.priceCents)}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
