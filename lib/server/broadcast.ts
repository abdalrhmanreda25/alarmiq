import { Timestamp, getFirestore } from "firebase-admin/firestore";
import { getMessaging, type TopicMessage } from "firebase-admin/messaging";
import { appPlatforms, bannerLanguages } from "../app-control-types";
import { MAX_PUSH_TEXT, MAX_PUSH_TITLE, newsTopic, pushActions, type Broadcast } from "../broadcast-types";
import { cleanTexts, cleanUrl } from "./app-control";
import { broadcastApp, firebase } from "./firebase";
import { Refused } from "./http";

const broadcasts = () => getFirestore(firebase()).collection("broadcasts");

export async function listBroadcasts(): Promise<Broadcast[]> {
  const found = await broadcasts().orderBy("at", "desc").limit(50).get();
  return found.docs.map((doc) => ({ ...(doc.data() as Broadcast), id: doc.id, at: (doc.get("at") as Timestamp).toMillis() }));
}

/** One message for each platform and language, in that language if it was written. */
export function messagesFor({ title, text, action, url, platform }: Omit<Broadcast, "id" | "at" | "result">): TopicMessage[] {
  const platforms = appPlatforms.filter((p) => platform === "all" || platform === p);
  return platforms.flatMap((p) =>
    bannerLanguages.map((language) => {
      const pick = (texts: Broadcast["title"]) => texts[language] ?? texts.en ?? texts.ar ?? texts.fr;
      const body = pick(text);
      return {
        topic: newsTopic(p, language),
        notification: { title: pick(title), ...(body && { body }) },
        // Read by the app's FcmNotificationService when the notification is opened.
        ...(action === "support" && { data: { type: "internal", screen: "support" } }),
        ...(action === "link" && { data: { type: "link", link: url } }),
        android: { priority: "normal" as const, notification: { channelId: "alarmiq_fcm_channel" } },
        // No sound on iPhones: news from an alarm clock should not wake anyone.
        // On Android the app's notification channel decides.
        apns: { payload: { aps: { "interruption-level": "passive" } } },
      };
    }),
  );
}

export async function sendBroadcast(body: Record<string, unknown>): Promise<Broadcast> {
  const action = pushActions.find((a) => a === body.action);
  const platform = (["all", ...appPlatforms] as const).find((p) => p === body.platform);
  if (!action || !platform || typeof body.id !== "string" || !/^[0-9a-f]{32}$/.test(body.id)) throw new Refused(400, "bad-request");
  const title = cleanTexts(body.title, MAX_PUSH_TITLE);
  if (!Object.keys(title).length) throw new Refused(400, "no-title");
  const content = {
    title,
    text: cleanTexts(body.text, MAX_PUSH_TEXT),
    action,
    url: action === "link" ? cleanUrl(body.url) : "",
    platform,
  };

  // The page picks the id and it can be used once, so a retry after a lost
  // answer never notifies everyone twice.
  const ref = broadcasts().doc(body.id);
  const at = Timestamp.now();
  try {
    await ref.create({ ...content, at, result: "sending" });
  } catch (error) {
    if ((error as { code?: number }).code === 6) throw new Refused(409, "already-sent");
    throw error;
  }

  const result = await getMessaging(broadcastApp())
    .sendEach(messagesFor(content))
    .then(
      ({ successCount, failureCount }) => (failureCount === 0 ? "sent" : successCount ? "partly" : "failed"),
      () => "failed" as const,
    );
  if (result !== "sent") console.error("Broadcast result:", result);
  await ref.update({ result });
  return { ...content, id: ref.id, at: at.toMillis(), result };
}
