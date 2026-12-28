import { randomBytes } from "node:crypto";
import { getRemoteConfig, type RemoteConfigParameter, type RemoteConfigTemplate } from "firebase-admin/remote-config";
import {
  MAX_BANNER_TEXT,
  MAX_BANNER_TITLE,
  appPlatforms,
  bannerActions,
  bannerLanguages,
  bannerStyles,
  type AppControl,
  type AppPlatform,
  type Banner,
  type BannerText,
  type UpdateRule,
} from "../app-control-types";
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

export async function readAppControl(): Promise<AppControl> {
  const [template, android, ios] = await Promise.all([config().getTemplate(), storeVersion("android"), storeVersion("ios")]);
  return {
    updates: { android: readUpdate(template, "android"), ios: readUpdate(template, "ios") },
    banner: readBanner(template),
    assistant: read(template, ASSISTANT) === "true",
    stores: { android, ios },
  };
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

  if (offered) {
    // Asking for a version nobody can install would lock people out of their
    // alarms, so it is refused here and not only on the page.
    const live = await storeVersion(platform);
    if (!live && body.storeUnknownOk !== true) throw new Refused(409, "store-unknown");
    if (live && compareVersions(offered, live) > 0) throw new Refused(409, "not-on-store");
  }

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

function cleanVersion(value: unknown): string {
  const version = typeof value === "string" ? value.trim() : null;
  if (version === null || (version && !isVersion(version))) throw new Refused(400, "bad-version");
  return version;
}

export async function saveAssistant(body: Record<string, unknown>): Promise<void> {
  if (typeof body.on !== "boolean") throw new Refused(400, "bad-request");
  await write({ [ASSISTANT]: body.on });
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

function cleanTexts(value: unknown, max: number): BannerText {
  const texts = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const clean: BannerText = {};
  for (const language of bannerLanguages) {
    const text = typeof texts[language] === "string" ? texts[language].trim() : "";
    if (text.length > max) throw new Refused(400, "too-long");
    if (text) clean[language] = text;
  }
  return clean;
}

function cleanUrl(value: unknown): string {
  try {
    const url = new URL(String(value));
    if (url.protocol === "https:") return url.href;
  } catch {}
  throw new Refused(400, "bad-link");
}

async function storeVersion(platform: AppPlatform): Promise<string | null> {
  try {
    const signal = AbortSignal.timeout(6000);
    if (platform === "ios") {
      const id = site.appStoreUrl.match(/id(\d+)/)?.[1];
      const response = await fetch(`https://itunes.apple.com/lookup?id=${id}&country=eg`, { signal, cache: "no-store" });
      const found = (await response.json()) as { results?: { version?: string }[] };
      return checked(found.results?.[0]?.version);
    }
    // Google has no public lookup, so this reads the store page. If the page
    // changes, the admin is asked to confirm the version themselves.
    const response = await fetch(`${site.playUrl}&hl=en`, { signal, cache: "no-store" });
    return checked((await response.text()).match(/\[\[\["(\d+(?:\.\d+)+)"\]\]/)?.[1]);
  } catch {
    return null;
  }
}

const checked = (version: string | undefined) => (version && isVersion(version) ? version : null);
