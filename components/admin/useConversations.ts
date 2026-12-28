import type { User } from "firebase/auth";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Conversation } from "../../lib/support-types";
import { ApiError, api } from "./client";

const POLL_MS = 20_000;

export type ConversationState = "new" | "waiting" | "answered" | "closed";
export const stateOf = (c: Conversation): ConversationState =>
  c.unread ? "new" : c.closed ? "closed" : c.lastFrom === "user" ? "waiting" : "answered";
export const needsReply = (c: Conversation) => stateOf(c) === "new" || stateOf(c) === "waiting";

/** The latest support conversations, kept up to date while the page is in view. */
export function useConversations(user: User, onRefused: () => void) {
  const [list, setList] = useState<Conversation[] | null>(null);
  const [offline, setOffline] = useState(false);
  const newest = useRef(0);

  const refresh = useCallback(async () => {
    try {
      const { conversations } = await api<{ conversations: Conversation[] }>(user, `conversations/?since=${newest.current}`);
      newest.current = Math.max(newest.current, ...conversations.map((c) => c.updatedAt));
      setList((old) => {
        const changed = new Set(conversations.map((c) => c.id));
        return [...conversations, ...(old ?? []).filter((c) => !changed.has(c.id))].sort((a, b) => b.updatedAt - a.updatedAt);
      });
      setOffline(false);
    } catch (error) {
      if (error instanceof ApiError && error.status === 403) onRefused();
      else setOffline(true);
    }
  }, [user, onRefused]);

  useEffect(() => {
    const check = () => {
      if (!document.hidden) void refresh();
    };
    check();
    const timer = setInterval(check, POLL_MS);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [refresh]);

  const patch = useCallback((id: string, change: Partial<Conversation>) => {
    setList((old) => old && old.map((c) => (c.id === id ? { ...c, ...change } : c)));
  }, []);
  const remove = useCallback((id: string) => setList((old) => old && old.filter((c) => c.id !== id)), []);
  return { list, offline, refresh, patch, remove };
}
