export type Message = {
  id: string;
  from: "user" | "support";
  text: string;
  /** Milliseconds since 1970. */
  at: number;
};

export type Conversation = {
  id: string;
  lastText: string;
  lastFrom: Message["from"];
  unread: boolean;
  /** Marked as dealt with; a new message opens it again. */
  closed: boolean;
  locale: string;
  platform: string;
  version: string;
  updatedAt: number;
};

/** Whether the person was notified of a reply. They can always read it in the app. */
export type Delivery = "sent" | "no-token" | "failed";

export const MAX_TEXT = 2000;

/** An answer the admin saved to use again. */
export type SavedReply = { id: string; title: string; text: string };
export const MAX_SAVED_REPLIES = 50;
export const MAX_REPLY_TITLE = 60;
