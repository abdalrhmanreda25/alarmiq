import Link from "next/link";
import type { Content } from "../content/types";
import { href, type Locale } from "../lib/routes";
import { screens } from "../lib/screens";
import { Header } from "./Chrome";
import { Morning } from "./Morning";
import { Phone } from "./Phone";
import { StoreLinks } from "./StoreLinks";

const rest = ["insights", "voice", "bedtime", "clock", "stopwatch", "game"] as const;

export function Home({ t, locale }: { t: Content; locale: Locale }) {
  const h = t.home;
  const shot = screens[locale];

  return (
    <>
      <Morning t={h.demo} header={<Header t={t} locale={locale} page="" />}>
        <div className="pitch">
          <h1>{h.title}</h1>
          <p>{h.lead}</p>
          <StoreLinks t={t} />
        </div>
      </Morning>

      <main id="features">
        <section className="split">
          <div className="copy">
            <h2>{h.wake.title}</h2>
            <p>{h.wake.body}</p>
          </div>
          <div className="trio">
            <Phone src={shot.memory} alt={h.wake.shots.memory} />
            <Phone src={shot.math} alt={h.wake.shots.math} />
            <Phone src={shot.shake} alt={h.wake.shots.shake} />
          </div>
        </section>

        <section className="split split-flip">
          <div className="copy">
            <h2>{h.trip.title}</h2>
            <p>{h.trip.body}</p>
          </div>
          <div className="pair">
            <Phone src={shot.map} alt={h.trip.map} />
            <Phone src={shot.arrival} alt={h.trip.arrival} />
          </div>
        </section>

        <section className="dawn">
          <div className="dawn-inner">
            <Phone src={shot.sunrise} alt={h.dawn.shot} />
            <div>
              <h2>{h.dawn.title}</h2>
              <p>{h.dawn.body}</p>
              <h3>{h.dawn.sunriseTitle}</h3>
              <p>{h.dawn.sunriseBody}</p>
            </div>
          </div>
        </section>

        <section className="rest">
          <h2 id="rest">{h.rest.title}</h2>
          <ul className="reel" tabIndex={0} aria-labelledby="rest">
            {rest.map((key) => (
              <li key={key}>
                <Phone src={shot[key]} alt="" />
                <h3>{h.rest.items[key].title}</h3>
                <p>{h.rest.items[key].body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="plain">
          <h2>{h.privacy.title}</h2>
          <div>
            <p>{h.privacy.body}</p>
            <p><Link href={href(locale, "privacy")}>{h.privacy.link}</Link></p>
          </div>
        </section>
      </main>

      <section className="get" id="get">
        <h2>{h.get.title}</h2>
        <p>{h.get.body}</p>
        <StoreLinks t={t} />
      </section>
    </>
  );
}
