export type ChatProduct = {
  id: string;
  name: string;
  slug: string;
  priceCents: number;
  shortDescription: string | null;
  imageUrl: string | null;
};

export type ChatAttachment = {
  id: string;
  fileName: string;
  mimeType: string;
  size: number;
  url: string;
};

export type ChatMessage = {
  id: string;
  conversationId: string;
  senderId: string | null;
  senderRole: string;
  type: string;
  body: string | null;
  clientMessageId: string | null;
  createdAt: string;
  sender: { id: string; name: string } | null;
  product: ChatProduct | null;
  attachment: ChatAttachment | null;
};

export type ConversationSummary = {
  id: string;
  status: string;
  subject: string | null;
  lastMessageAt: string;
  adminUnreadCount: number;
  customerUnreadCount: number;
  customer: { id: string; name: string; email: string };
  lastMessage: {
    body: string | null;
    type: string;
    senderRole: string;
    createdAt: string;
  } | null;
};

export type ChatPresence = { online: boolean };
