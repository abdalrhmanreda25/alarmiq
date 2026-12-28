import type { Locale } from "../lib/routes";
import { ar } from "./ar";
import { en } from "./en";
import { fr } from "./fr";
import type { Content } from "./types";

export const content: Record<Locale, Content> = { en, ar, fr };
