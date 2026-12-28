import { createHash } from "node:crypto";
import { FieldValue, Timestamp, getFirestore, type DocumentSnapshot } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";
import { locales } from "../routes";
import {
  MAX_REPLY_TITLE,
  MAX_SAVED_REPLIES,
  MAX_TEXT,
  type Conversation,
  type Delivery,
  type Message,
  type SavedReply,
} from "../support-types";
import { firebase } from "./firebase";
import { Refused } from "./http";

/**
 * Support conversations.
 *
 * The app has no accounts, so each installation makes up a long random key and
 * sends it with every request. Whoever holds the key can read that one
 * conversation. Only a hash of it is stored, as the conversation's id, so
 * neither the database nor the admin page can reveal a key.
 */

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 10;
/** Keeps a flood from using up Firestore's free daily quota. */
const MAX_PER_DAY = 1000;
const HISTORY = 200;

const replyTitle: Record<string, string> = {
  en: "Reply from Alarmiq support",
  ar: "رد من دعم Alarmiq",
  fr: "Réponse de l’assistance Alarmiq",
};

const db = () => getFirestore(firebase());
const conversations = () => db().collection("conversations");

function byKey(key: string) {
  if (!/^[0-9a-f]{64}$/.test(key)) throw new Refused(401, "bad-key");
  return conversations().doc(createHash("sha256").update(key).digest("hex"));
}

function byId(id: string) {
  if (!/^[0-9a-f]{64}$/.test(id)) throw new Refused(404, "not-found");
  return conversations().doc(id);
}

export function cleanText(value: unknown): string {
  const text = typeof value === "string" ? value.trim() : "";
  if (!text) throw new Refused(400, "empty");
  if (text.length > MAX_TEXT) throw new Refused(400, "too-long");
  return text;
}

/** The sender picks the id, so a retry after a lost answer is not a second message. */
function cleanMessageId(value: unknown): string {
  if (typeof value !== "string" || !/^[0-9a-f]{32}$/.test(value)) throw new Refused(400, "bad-id");
  return value;
}

const short = (value: unknown, max: number) => (typeof value === "string" ? value.slice(0, max) : "");

function toMessage(doc: DocumentSnapshot): Message {
  return { id: doc.id, from: doc.get("from"), text: doc.get("text"), at: (doc.get("at") as Timestamp).toMillis() };
}

async function history(ref: FirebaseFirestore.DocumentReference): Promise<Message[]> {
  const found = await ref.collection("messages").orderBy("at").limitToLast(HISTORY).get();
  return found.docs.map(toMessage);
}

// The person's side, from the app

export async function readOwn(key: string): Promise<Message[]> {
  return history(byKey(key));
}

export async function sendFromUser(key: string, body: Record<string, unknown>): Promise<Message> {
  const ref = byKey(key);
  const messageRef = ref.collection("messages").doc(cleanMessageId(body.id));
  const text = cleanText(body.text);
  const locale = locales.find((l) => l === body.locale) ?? "en";
  const platform = body.platform === "ios" ? "ios" : "android";

  return db().runTransaction(async (tx) => {
    const now = Timestamp.now();
    const dayRef = db().collection("limits").doc(now.toDate().toISOString().slice(0, 10));
    const [existing, conversation, day] = await tx.getAll(messageRef, ref, dayRef);
    if (existing.exists) return toMessage(existing);

    const windowStart = (conversation.get("windowStart") as Timestamp | undefined)?.toMillis() ?? 0;
    const sameWindow = now.toMillis() - windowStart < WINDOW_MS;
    const sent = sameWindow ? (conversation.get("windowCount") as number) : 0;
    const today = (day.get("count") as number | undefined) ?? 0;
    if (sent >= MAX_PER_WINDOW) throw new Refused(429, "slow-down");
    // Not this person's doing, so not the "you sent too many" answer.
    if (today >= MAX_PER_DAY) throw new Refused(503, "full-today");

    const message = { from: "user" as const, text, at: now };
    tx.create(messageRef, message);
    tx.set(dayRef, { count: today + 1 });
    tx.set(
      ref,
      {
        lastText: text.slice(0, 140),
        lastFrom: "user",
        unread: true,
        closed: false,
        updatedAt: now,
        locale,
        platform,
        version: short(body.version, 20),
        windowStart: sameWindow ? conversation.get("windowStart") : now,
        windowCount: sent + 1,
        // Without permission to notify there is no token; keep an earlier one.
        ...(short(body.pushToken, 4096) && { pushToken: short(body.pushToken, 4096) }),
      },
      { merge: true },
    );
    return { id: messageRef.id, from: message.from, text, at: now.toMillis() };
  });
}

/** Phones are given a new notification address now and then. */
export async function updatePushToken(key: string, body: Record<string, unknown>): Promise<void> {
  const pushToken = short(body.pushToken, 4096);
  if (!pushToken) throw new Refused(400, "bad-request");
  const ref = byKey(key);
  if ((await ref.get()).exists) await ref.update({ pushToken });
}

export async function deleteOwn(key: string): Promise<void> {
  await db().recursiveDelete(byKey(key));
}

// The admin page's side

export async function listConversations(since: number): Promise<Conversation[]> {
  let query = conversations().orderBy("updatedAt", "desc").limit(100);
  // Asking only for what changed keeps an open admin page almost free.
  if (since > 0) query = query.where("updatedAt", ">", Timestamp.fromMillis(since + 1));
  const found = await query.get();
  return found.docs.map((doc) => ({
    id: doc.id,
    lastText: doc.get("lastText"),
    lastFrom: doc.get("lastFrom"),
    unread: doc.get("unread"),
    closed: doc.get("closed") === true,
    locale: doc.get("locale"),
    platform: doc.get("platform"),
    version: doc.get("version"),
    updatedAt: (doc.get("updatedAt") as Timestamp).toMillis(),
  }));
}

export async function openConversation(id: string): Promise<Message[]> {
  const ref = byId(id);
  const conversation = await ref.get();
  if (!conversation.exists) throw new Refused(404, "not-found");
  const messages = await history(ref);
  if (conversation.get("unread")) await ref.update({ unread: false });
  return messages;
}

export async function reply(id: string, body: Record<string, unknown>): Promise<{ message: Message; delivery: Delivery }> {
  const ref = byId(id);
  const text = cleanText(body.text);
  const messageRef = ref.collection("messages").doc(cleanMessageId(body.id));

  const { message, conversation } = await db().runTransaction(async (tx) => {
    const [existing, conversation] = await tx.getAll(messageRef, ref);
    // The person may have deleted the conversation while the reply was written.
    if (!conversation.exists) throw new Refused(404, "not-found");
    if (existing.exists) return { message: toMessage(existing), conversation };
    const at = Timestamp.now();
    tx.create(messageRef, { from: "support", text, at });
    tx.update(ref, { lastText: text.slice(0, 140), lastFrom: "support", unread: false, updatedAt: at });
    return { message: { id: messageRef.id, from: "support" as const, text, at: at.toMillis() }, conversation };
  });

  return { message, delivery: await notify(ref, conversation, text) };
}

export async function setClosed(id: string, body: Record<string, unknown>): Promise<void> {
  if (typeof body.closed !== "boolean") throw new Refused(400, "bad-request");
  const ref = byId(id);
  if (!(await ref.get()).exists) throw new Refused(404, "not-found");
  await ref.update({ closed: body.closed, unread: false });
}

/** How many messages people sent on each of the last [days] days, oldest first. */
export async function messagesPerDay(days: number): Promise<{ day: string; count: number }[]> {
  const names = Array.from({ length: days }, (_, i) => new Date(Date.now() - (days - 1 - i) * 86_400_000).toISOString().slice(0, 10));
  const found = await db().getAll(...names.map((name) => db().collection("limits").doc(name)));
  return found.map((doc) => ({ day: doc.id, count: (doc.get("count") as number | undefined) ?? 0 }));
}

const savedReplies = () => db().collection("settings").doc("replies");

export async function readSavedReplies(): Promise<SavedReply[]> {
  return ((await savedReplies().get()).get("items") as SavedReply[] | undefined) ?? [];
}

export async function saveSavedReplies(body: Record<string, unknown>): Promise<SavedReply[]> {
  if (!Array.isArray(body.items) || body.items.length > MAX_SAVED_REPLIES) throw new Refused(400, "bad-request");
  const items = body.items.map((item: Record<string, unknown>) => {
    const title = short(item?.title, MAX_REPLY_TITLE).trim();
    if (!title) throw new Refused(400, "no-title");
    return { id: cleanMessageId(item.id), title, text: cleanText(item.text) };
  });
  await savedReplies().set({ items });
  return items;
}

export async function deleteConversation(id: string): Promise<void> {
  await db().recursiveDelete(byId(id));
}

async function notify(
  ref: FirebaseFirestore.DocumentReference,
  conversation: DocumentSnapshot,
  text: string,
): Promise<Delivery> {
  const token = conversation.get("pushToken") as string | undefined;
  if (!token) return "no-token";
  try {
    await getMessaging(firebase()).send({
      token,
      notification: {
        title: replyTitle[conversation.get("locale")] ?? replyTitle.en,
        body: text.length > 180 ? `${text.slice(0, 180)}…` : text,
      },
      // Read by the app's FcmNotificationService, which opens this screen.
      data: { type: "internal", screen: "support" },
      android: { priority: "high", notification: { channelId: "alarmiq_fcm_channel", tag: "support" } },
      apns: { payload: { aps: { sound: "default" } } },
    });
    return "sent";
  } catch (error) {
    const code = (error as { code?: string }).code ?? "unknown";
    console.error("Reply notification failed:", code);
    // The app was removed or got a new address, so this one is finished.
    if (code === "messaging/registration-token-not-registered") {
      await ref.update({ pushToken: FieldValue.delete() }).catch(() => {});
      return "no-token";
    }
    return "failed";
  }
}
