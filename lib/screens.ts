import type { StaticImageData } from "next/image";
import type { Locale } from "./routes";
import enArrival from "../images/en/arrival.webp";
import enBedtime from "../images/en/bedtime.webp";
import enClock from "../images/en/clock.webp";
import enGame from "../images/en/game.webp";
import enInsights from "../images/en/insights.webp";
import enMap from "../images/en/map.webp";
import enMath from "../images/en/math.webp";
import enMemory from "../images/en/memory.webp";
import enShake from "../images/en/shake.webp";
import enStopwatch from "../images/en/stopwatch.webp";
import enSunrise from "../images/en/sunrise.webp";
import enVoice from "../images/en/voice.webp";
import arArrival from "../images/ar/arrival.webp";
import arBedtime from "../images/ar/bedtime.webp";
import arClock from "../images/ar/clock.webp";
import arGame from "../images/ar/game.webp";
import arInsights from "../images/ar/insights.webp";
import arMap from "../images/ar/map.webp";
import arMath from "../images/ar/math.webp";
import arMemory from "../images/ar/memory.webp";
import arShake from "../images/ar/shake.webp";
import arStopwatch from "../images/ar/stopwatch.webp";
import arSunrise from "../images/ar/sunrise.webp";
import arVoice from "../images/ar/voice.webp";

const en = {
  arrival: enArrival, bedtime: enBedtime, clock: enClock, game: enGame,
  insights: enInsights, map: enMap, math: enMath, memory: enMemory,
  shake: enShake, stopwatch: enStopwatch, sunrise: enSunrise, voice: enVoice,
};

export type Screen = keyof typeof en;

const ar: Record<Screen, StaticImageData> = {
  arrival: arArrival, bedtime: arBedtime, clock: arClock, game: arGame,
  insights: arInsights, map: arMap, math: arMath, memory: arMemory,
  shake: arShake, stopwatch: arStopwatch, sunrise: arSunrise, voice: arVoice,
};

/** There are no French screenshots yet, so French shows the English ones. */
export const screens: Record<Locale, Record<Screen, StaticImageData>> = {
  en,
  ar,
  fr: en,
};
