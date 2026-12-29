import { randomBytes } from "node:crypto";
import { getRemoteConfig, type RemoteConfigParameter, type RemoteConfigTemplate } from "firebase-admin/remote-config";
import {
  MAX_BANNER_TEXT,
  MAX_BANNER_TITLE,
  MAX_SUHOOR_DAYS,
  appPlatforms,
  bannerActions,
  bannerLanguages,
  bannerStyles,
  featureNames,
  suhoorCards,
  usualFeatures,
  usualSuhoor,
  type AppControl,
  type AppPlatform,
  type Banner,
  type Edition,
  type Features,
  type Store,
  type SuhoorControl,
  type BannerText,
  type UpdateRule,
} from "../app-control-types";
import { daysBetween, ramadanStart, toDay } from "../ramadan";
import { site } from "../site";
import { compareVersions, isVersion } from "../versions";
import { remoteConfigApp } from "./firebase";
import { Refused } from "./http";

/**
 * The app's remote switches. They live in Firebase Remote Config, which the
 * app already reads, so versions that are out there today obey them too. The
 * names must match RemoteConfigService in the app.
 */
const latestKey = (p: AppPlatform) => `${p}_version`;
const minimumKey = (p: AppPlatform) => `${p}_min_version`;
const UPDATES_ON = "force_update_enabled";
const ASSISTANT = "ai_enabled";
const BANNER = "home_banner";
const SUHOOR = "suhoor";
const FEATURES = "app_features";

const config = () => getRemoteConfig(remoteConfigApp());

/** Where [key] lives: the console lets people file parameters into groups. */
function shelf(template: RemoteConfigTemplate, key: string): Record<string, RemoteConfigParameter> {
  const groups = Object.values(template.parameterGroups ?? {}).map((group) => group.parameters);
  return groups.find((parameters) => parameters && key in parameters) ?? template.parameters;
}

function read(template: RemoteConfigTemplate, key: string): string {
  const value = shelf(template, key)[key]?.defaultValue;
  return value && "value" in value ? value.value.trim() : "";
}

function readUpdate(template: RemoteConfigTemplate, platform: AppPlatform): UpdateRule {
  if (read(template, UPDATES_ON) === "false") return { offered: "", required: "" };
  return { offered: read(template, latestKey(platform)), required: read(template, minimumKey(platform)) };
}

function readBanner(template: RemoteConfigTemplate): Banner | null {
  try {
    return JSON.parse(read(template, BANNER)) as Banner;
  } catch {
    return null;
  }
}

function readSuhoor(template: RemoteConfigTemplate): SuhoorControl {
  try {
    const { card, days, start } = JSON.parse(read(template, SUHOOR)) as Partial<SuhoorControl>;
    // As the app does, a part that makes no sense is read as the usual one.
    return {
      card: suhoorCards.find((c) => c === card) ?? usualSuhoor.card,
      days: Number.isInteger(days) && days! > 0 ? days! : usualSuhoor.days,
      start: start && inSeason(start) ? start : "",
    };
  } catch {
    return usualSuhoor;
  }
}

/** As the app does, a switch that is missing or makes no sense is the usual one. */
function readFeatures(template: RemoteConfigTemplate): Features {
  const features = { ...usualFeatures };
  try {
    const published = JSON.parse(read(template, FEATURES)) as Partial<Record<string, unknown>> | null;
    for (const name of featureNames) {
      const on = published?.[name];
      if (typeof on === "boolean") features[name] = on;
    }
  } catch {}
  return features;
}

/** Whether [start] is a day around the coming Ramadan, not one from last year. */
const inSeason = (start: string) => Math.abs(daysBetween(ramadanStart(toDay(Date.now())), start)) <= 1;

export async function readAppControl(): Promise<AppControl> {
  const [template, android, ios] = await Promise.all([config().getTemplate(), readStore("android"), readStore("ios")]);
  return { ...settingsIn(template), stores: { android, ios } };
}

const settingsIn = (template: RemoteConfigTemplate) => ({
  updates: { android: readUpdate(template, "android"), ios: readUpdate(template, "ios") },
  banner: readBanner(template),
  assistant: read(template, ASSISTANT) === "true",
  features: readFeatures(template),
  suhoor: readSuhoor(template),
});

/** The latest editions of the settings, newest first. */
export async function readHistory(): Promise<Edition[]> {
  const { versions } = await config().listVersions({ pageSize: 20 });
  return Promise.all(
    versions.map(async ({ versionNumber, updateTime, updateOrigin }) => ({
      version: String(versionNumber),
      at: Date.parse(updateTime ?? ""),
      fromPanel: updateOrigin === "ADMIN_SDK_NODE",
      settings: await config().getTemplateAtVersion(versionNumber!).then(settingsIn).catch(() => null),
    })),
  );
}

/**
 * Puts the panel's own settings back to an earlier edition. Not Firebase's
 * rollback: that would also undo unrelated changes made in the console, and
 * skip the check that people can install what they are asked to.
 */
export async function restore(body: Record<string, unknown>): Promise<void> {
  if (typeof body.version !== "string" || !/^\d{1,12}$/.test(body.version)) throw new Refused(400, "bad-request");
  const then = await config().getTemplateAtVersion(body.version).then(settingsIn, () => {
    throw new Refused(404, "not-found");
  });
  const values: Values = { [UPDATES_ON]: true, [ASSISTANT]: then.assistant };
  for (const platform of appPlatforms) {
    const rule = then.updates[platform];
    await checkOnStore(platform, rule.offered, body.storeUnknownOk === true);
    await checkOnStore(platform, rule.required, body.storeUnknownOk === true);
    Object.assign(values, { [latestKey(platform)]: rule.offered, [minimumKey(platform)]: rule.required });
  }
  const over = then.banner?.until && then.banner.until <= Date.now();
  values[BANNER] = then.banner && !over ? JSON.stringify(then.banner) : "";
  values[SUHOOR] = JSON.stringify(then.suhoor);
  values[FEATURES] = JSON.stringify(then.features);
  await write(values);
}

type Values = Record<string, string | boolean>;

/** Changes only the values [change] returns; the rest of Remote Config stays as it is. */
async function write(change: Values | ((template: RemoteConfigTemplate) => Values)): Promise<void> {
  const template = await config().getTemplate();
  for (const [key, value] of Object.entries(typeof change === "function" ? change(template) : change)) {
    const parameters = shelf(template, key);
    const description = parameters[key]?.description;
    // Drops any per-condition values: they would quietly win over what the
    // admin page says is live.
    parameters[key] = {
      ...(description && { description }),
      defaultValue: { value: String(value) },
      valueType: (typeof value === "boolean" ? "BOOLEAN" : "STRING") as RemoteConfigParameter["valueType"],
    };
  }
  try {
    await config().publishTemplate(template);
  } catch (error) {
    // Someone published from the Firebase console in the same moment.
    if (/failed-precondition|aborted/.test(String((error as { code?: string }).code))) {
      throw new Refused(409, "changed-meanwhile");
    }
    throw error;
  }
}

export async function saveUpdate(body: Record<string, unknown>): Promise<UpdateRule> {
  const platform = appPlatforms.find((p) => p === body.platform);
  if (!platform) throw new Refused(400, "bad-request");
  const required = cleanVersion(body.required);
  let offered = cleanVersion(body.offered);
  if (required && (!offered || compareVersions(offered, required) < 0)) offered = required;

  await checkOnStore(platform, offered, body.storeUnknownOk === true);

  await write((template) => {
    const values: Values = { [UPDATES_ON]: true, [latestKey(platform)]: offered, [minimumKey(platform)]: required };
    // The app's one switch covers both platforms. If it was off, turning it on
    // for this one must not bring back old settings for the other.
    if (read(template, UPDATES_ON) === "false") {
      for (const other of appPlatforms) {
        if (other !== platform) Object.assign(values, { [latestKey(other)]: "", [minimumKey(other)]: "" });
      }
    }
    return values;
  });
  return { offered, required };
}

/**
 * Asking for a version nobody can install would lock people out of their
 * alarms, so it is refused here and not only on the page.
 */
async function checkOnStore(platform: AppPlatform, version: string, unknownOk: boolean): Promise<void> {
  if (!version) return;
  const live = (await readStore(platform)).version;
  if (!live && !unknownOk) throw new Refused(409, "store-unknown");
  if (live && compareVersions(version, live) > 0) throw new Refused(409, "not-on-store");
}

function cleanVersion(value: unknown): string {
  const version = typeof value === "string" ? value.trim() : null;
  if (version === null || (version && !isVersion(version))) throw new Refused(400, "bad-version");
  return version;
}

export async function saveAssistant(body: Record<string, unknown>): Promise<void> {
  if (typeof body.on !== "boolean") throw new Refused(400, "bad-request");
  await write({ [ASSISTANT]: body.on });
}

/** Flips one switch and leaves the others as they are live, not as the page last saw them. */
export async function saveFeature(body: Record<string, unknown>): Promise<Features> {
  const name = featureNames.find((n) => n === body.feature);
  const on = body.on;
  if (!name || typeof on !== "boolean") throw new Refused(400, "bad-request");
  let features = usualFeatures as Features;
  await write((template) => {
    features = { ...readFeatures(template), [name]: on };
    return { [FEATURES]: JSON.stringify(features) };
  });
  return features;
}

export async function saveSuhoor(body: Record<string, unknown>): Promise<SuhoorControl> {
  const card = suhoorCards.find((c) => c === body.card);
  const days = body.days;
  const start = body.start;
  if (!card || typeof days !== "number" || !Number.isInteger(days) || days < 1 || days > MAX_SUHOOR_DAYS || typeof start !== "string") {
    throw new Refused(400, "bad-request");
  }
  // The alarms of everyone who uses it follow this day.
  if (start && !(/^\d{4}-\d\d-\d\d$/.test(start) && inSeason(start))) throw new Refused(400, "bad-day");
  const suhoor = { card, days, start };
  await write({ [SUHOOR]: JSON.stringify(suhoor) });
  return suhoor;
}

export async function removeBanner(): Promise<void> {
  await write({ [BANNER]: "" });
}

export async function publishBanner(body: Record<string, unknown>): Promise<Banner> {
  const style = bannerStyles.find((s) => s === body.style);
  const action = bannerActions.find((a) => a === body.action);
  const platform = (["all", ...appPlatforms] as const).find((p) => p === body.platform);
  const until = Number(body.until);
  if (!style || !action || !platform || !Number.isSafeInteger(until) || until < 0) throw new Refused(400, "bad-request");
  if (until && until <= Date.now()) throw new Refused(400, "already-over");

  const title = cleanTexts(body.title, MAX_BANNER_TITLE);
  if (!Object.keys(title).length) throw new Refused(400, "no-title");

  const banner: Banner = {
    id: randomBytes(6).toString("hex"),
    style,
    title,
    text: cleanTexts(body.text, MAX_BANNER_TEXT),
    action,
    url: action === "link" ? cleanUrl(body.url) : "",
    platform,
    until,
  };
  await write({ [BANNER]: JSON.stringify(banner) });
  return banner;
}

export function cleanTexts(value: unknown, max: number): BannerText {
  const texts = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const clean: BannerText = {};
  for (const language of bannerLanguages) {
    const text = typeof texts[language] === "string" ? texts[language].trim() : "";
    if (text.length > max) throw new Refused(400, "too-long");
    if (text) clean[language] = text;
  }
  return clean;
}

export function cleanUrl(value: unknown): string {
  try {
    const url = new URL(String(value));
    if (url.protocol === "https:") return url.href;
  } catch {}
  throw new Refused(400, "bad-link");
}

async function readStore(platform: AppPlatform): Promise<Store> {
  try {
    const signal = AbortSignal.timeout(6000);
    if (platform === "ios") {
      const id = site.appStoreUrl.match(/id(\d+)/)?.[1];
      const response = await fetch(`https://itunes.apple.com/lookup?id=${id}&country=eg`, { signal, cache: "no-store" });
      const { results } = (await response.json()) as { results?: Record<string, unknown>[] };
      const app = results?.[0] ?? {};
      const count = Number(app.userRatingCount) || 0;
      return {
        version: checked(app.version),
        updatedAt: Date.parse(String(app.currentVersionReleaseDate)) || null,
        downloads: null,
        rating: count ? { average: Number(app.averageUserRating), count } : null,
      };
    }
    // Google has no public lookup, so this reads the store page. If the page
    // changes, the admin is asked to confirm the version themselves.
    const response = await fetch(`${site.playUrl}&hl=en`, { signal, cache: "no-store" });
    const page = await response.text();
    return {
      version: checked(page.match(/\[\[\["(\d+(?:\.\d+)+)"\]\]/)?.[1]),
      updatedAt: Date.parse(page.match(/Updated on<\/div><div[^>]*>([^<]{6,20})</)?.[1] ?? "") || null,
      downloads: page.match(/>([\d.,]+[KMB]?\+)<\/div><div[^>]*>Downloads</)?.[1] ?? null,
      rating: null,
    };
  } catch {
    return { version: null, updatedAt: null, downloads: null, rating: null };
  }
}

const checked = (version: unknown) => (typeof version === "string" && isVersion(version) ? version : null);
