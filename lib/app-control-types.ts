export const appPlatforms = ["android", "ios"] as const;
export type AppPlatform = (typeof appPlatforms)[number];

/** Versions are like "1.0.4"; an empty one switches that kind off. */
export type UpdateRule = {
  /** Anyone older is offered the update and can put it off. */
  offered: string;
  /** Anyone older cannot use the app until they update. */
  required: string;
};

export const bannerStyles = ["info", "success", "warning", "urgent"] as const;
export type BannerStyle = (typeof bannerStyles)[number];

export const bannerActions = ["none", "link", "store", "support"] as const;
export type BannerAction = (typeof bannerActions)[number];

export const bannerLanguages = ["ar", "en", "fr"] as const;
export type BannerLanguage = (typeof bannerLanguages)[number];
export type BannerText = Partial<Record<BannerLanguage, string>>;

export const MAX_BANNER_TITLE = 60;
export const MAX_BANNER_TEXT = 160;

/** Stored as JSON in Remote Config and read by the app's HomeBanner model. */
export type Banner = {
  /** New on every publish, so people who closed the last banner see this one. */
  id: string;
  style: BannerStyle;
  title: BannerText;
  text: BannerText;
  action: BannerAction;
  url: string;
  platform: "all" | AppPlatform;
  /** Milliseconds since 1970; 0 keeps it up until it is taken down. */
  until: number;
};

export const suhoorCards = ["auto", "on", "off"] as const;
export type SuhoorCard = (typeof suhoorCards)[number];

/** Stored as JSON in Remote Config and read by the app's SuhoorControl model. */
export type SuhoorControl = {
  /** "auto" shows the card from [days] before Ramadan until it ends. */
  card: SuhoorCard;
  days: number;
  /** The announced first day of Ramadan; empty goes by the calendar. */
  start: string;
};
/** What the app does until something is published. */
export const usualSuhoor: SuhoorControl = { card: "auto", days: 14, start: "" };
export const MAX_SUHOOR_DAYS = 90;

/**
 * Parts of the app that can be switched off, with what the app does until
 * something is published. Stored as JSON in Remote Config and read by the
 * app's AppFeatures model, which has the same names and defaults.
 */
export const usualFeatures = {
  metaSharing: false,
  fajr: true,
  trip: true,
  barcode: true,
  shake: true,
  recordVoice: true,
  wakeCheck: true,
  worldClock: true,
  gameTimer: true,
  sleepInsights: true,
};
export type Feature = keyof typeof usualFeatures;
export type Features = Record<Feature, boolean>;
export const featureNames = Object.keys(usualFeatures) as Feature[];

export type AppControl = {
  updates: Record<AppPlatform, UpdateRule>;
  banner: Banner | null;
  assistant: boolean;
  features: Features;
  suhoor: SuhoorControl;
  stores: Record<AppPlatform, Store>;
};

/** What the store shows about the app; null for whatever could not be read. */
export type Store = {
  version: string | null;
  /** Milliseconds since 1970. */
  updatedAt: number | null;
  /** As the store words it, like "100+". Apple does not publish it. */
  downloads: string | null;
  rating: { average: number; count: number } | null;
};

/** One published edition of the settings. */
export type Edition = {
  version: string;
  at: number;
  /** Published from this panel, not the Firebase console. */
  fromPanel: boolean;
  /** Null when Firebase no longer keeps what it held. */
  settings: Omit<AppControl, "stores"> | null;
};
