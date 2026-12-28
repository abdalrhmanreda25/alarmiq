import type { AppPlatform, BannerLanguage, BannerText } from "./app-control-types";

export const MAX_PUSH_TITLE = 50;
export const MAX_PUSH_TEXT = 150;

export const pushActions = ["none", "support", "link"] as const;
export type PushAction = (typeof pushActions)[number];

/** A notification sent to everyone who allowed notifications. */
export type Broadcast = {
  id: string;
  title: BannerText;
  text: BannerText;
  action: PushAction;
  url: string;
  platform: "all" | AppPlatform;
  at: number;
  /** "partly" when Google accepted it for some platforms or languages only. */
  result: "sending" | "sent" | "partly" | "failed";
};

/** The app follows exactly one of these: its own platform and language. */
export const newsTopic = (platform: AppPlatform, language: BannerLanguage) => `news-${platform}-${language}`;
