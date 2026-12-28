import type { Content } from "../content/types";
import { site } from "../lib/site";

export function StoreLinks({ t }: { t: Content }) {
  return (
    <div className="stores">
      <a className="button button-solid" href={site.playUrl}>{t.home.play}</a>
      <a className="button button-line" href={site.appStoreUrl}>{t.home.appStore}</a>
    </div>
  );
}
