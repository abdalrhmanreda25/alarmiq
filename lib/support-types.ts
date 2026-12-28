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
  locale: string;
  platform: string;
  version: string;
  updatedAt: number;
};

/** Whether the person was notified of a reply. They can always read it in the app. */
export type Delivery = "sent" | "no-token" | "failed";

export const MAX_TEXT = 2000;
