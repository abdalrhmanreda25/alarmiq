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

export type AppControl = {
  updates: Record<AppPlatform, UpdateRule>;
  banner: Banner | null;
  assistant: boolean;
  /** The version each store offers now; null when it could not be read. */
  stores: Record<AppPlatform, string | null>;
};
